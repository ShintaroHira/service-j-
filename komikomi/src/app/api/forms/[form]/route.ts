import { domainToASCII } from "node:url";
import { describeMailError, mailSettings, sendBrochureMail, sendContactMails } from "@/lib/contact-mail";
import {
  EMAIL_PATTERN,
  FIELD,
  FORM_IDS,
  HONEYPOT_FIELD,
  MAX_VALUE_LENGTH,
  REQUIRED_FIELDS,
  type FormId,
} from "@/lib/form-schema";
import type { FormEntry } from "@/lib/forms";

/*
 * Receives the contact and download forms.
 *
 * Contact: the enquiry is e-mailed to the operator, and the visitor gets an
 * automatic reply (src/lib/contact-mail.ts). It only counts as sent when the
 * operator's e-mail has been accepted; without the mail settings it fails.
 *
 * Download: the brochure request is e-mailed to the operator, with the same
 * settings. When FORM_WEBHOOK_URL is set (e.g. a Zapier or Make webhook, or a
 * CRM), it is forwarded there as JSON as well. It counts as sent when one of
 * the two has accepted it.
 *
 * Spam protection: a honeypot field (filled in → accepted and dropped) and a
 * limit on submissions per client address and, for the automatic reply, per
 * e-mail address: the form must not serve to fill someone else's inbox. The
 * limit is kept in memory, so on serverless hosting it applies per instance:
 * a brake, not a guarantee.
 */

const MAX_BODY_BYTES = 256 * 1024;
const MAX_ENTRIES = 50;
const MAX_NAME_LENGTH = 200;
const FIELD_TYPES = new Set(["TEXT", "EMAIL", "TEL", "RADIO", "CHECKBOX", "TEXTAREA", "SELECT"]);

const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const recent = new Map<string, number[]>();

/** Addresses remembered at most; beyond this the least recently used are forgotten. */
const MAX_TRACKED = 5000;

/** True when this address has already sent RATE_LIMIT submissions in the window. */
function isRateLimited(key: string, now: number) {
  const times = (recent.get(key) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
  const limited = times.length >= RATE_LIMIT;
  if (!limited) times.push(now);
  // Re-insert, so that the map is ordered from least to most recently used.
  recent.delete(key);
  recent.set(key, times);
  if (recent.size > MAX_TRACKED) {
    // Forget addresses with no recent submissions …
    for (const [address, list] of recent) {
      if (list.every((time) => now - time >= RATE_WINDOW_MS)) recent.delete(address);
    }
    // … and if that is not enough (e.g. forged addresses), the least recently used.
    for (const address of recent.keys()) {
      if (recent.size <= MAX_TRACKED * 0.9) break;
      recent.delete(address);
    }
  }
  return limited;
}

/** Gives back the slots of a submission that could not be delivered. */
function releaseSlots(keys: string[], time: number) {
  for (const key of keys) {
    const times = recent.get(key);
    const index = times?.lastIndexOf(time) ?? -1;
    if (times && index !== -1) times.splice(index, 1);
  }
}

/** Takes one slot for each key; when one of them has none left, takes none. */
function takeSlots(keys: string[], now: number) {
  const full = keys.findIndex((key) => isRateLimited(key, now));
  if (full === -1) return true;
  releaseSlots(keys.slice(0, full), now);
  return false;
}

/*
 * The client's address as reported by the host or proxy. A client can forge
 * these headers unless the host overwrites them, so the limit slows spam down
 * but cannot guarantee it (see README.md → Before going live).
 */
function clientAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

/** The same for every spelling of one address: the domain as mail servers see it, no "+tag". */
function mailboxKey(email: string) {
  const [local = "", domain = ""] = email.trim().toLowerCase().split("@");
  return `${local.replace(/(?<=.)\+.*$/, "")}@${domainToASCII(domain) || domain}`;
}

/**
 * Reads the body as JSON without holding more than MAX_BODY_BYTES in memory
 * (a real submission is a few kilobytes).
 */
async function readJson(request: Request): Promise<{ value: unknown } | { status: 400 | 413 }> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return { status: 413 };
  const reader = request.body?.getReader();
  if (!reader) return { status: 400 };
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return { status: 413 };
    }
    text += decoder.decode(value, { stream: true });
  }
  text += decoder.decode();
  try {
    return { value: JSON.parse(text) };
  } catch {
    return { status: 400 };
  }
}

function isFormId(value: string): value is FormId {
  return (FORM_IDS as readonly string[]).includes(value);
}

function isEntry(value: unknown): value is FormEntry {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    typeof value[0] === "string" &&
    value[0].length <= MAX_NAME_LENGTH &&
    typeof value[1] === "string" &&
    typeof value[2] === "string" &&
    FIELD_TYPES.has(value[2])
  );
}

/** The first problem with the submitted fields, if any. */
function findProblem(form: FormId, data: FormEntry[]): string | null {
  const values = new Map<string, string>();
  for (const [name, value] of data) {
    if (value.trim() !== "") values.set(name, value.trim());
  }
  const missing = REQUIRED_FIELDS[form].find((name) => !values.has(name));
  if (missing) return `Missing field: ${missing}`;
  const email = values.get(FIELD.email);
  if (email !== undefined && (email.length > 254 || !EMAIL_PATTERN.test(email))) return "Invalid e-mail address";
  return null;
}

export async function POST(request: Request, ctx: RouteContext<"/api/forms/[form]">) {
  const { form } = await ctx.params;
  if (!isFormId(form)) return Response.json({ error: "Unknown form" }, { status: 404 });

  const body = await readJson(request);
  if ("status" in body) {
    const error = body.status === 413 ? "Submission too large" : "Invalid JSON";
    return Response.json({ error }, { status: body.status });
  }

  const { formName, data } = (body.value ?? {}) as { formName?: unknown; data?: unknown };
  if (
    typeof formName !== "string" ||
    formName.length > MAX_NAME_LENGTH ||
    !Array.isArray(data) ||
    data.length === 0 ||
    data.length > MAX_ENTRIES ||
    !data.every(isEntry)
  ) {
    return Response.json({ error: "Invalid submission" }, { status: 400 });
  }
  if (data.some(([, value]) => value.length > MAX_VALUE_LENGTH)) {
    return Response.json({ error: "Text too long" }, { status: 413 });
  }

  // Honeypot filled in: a bot. Answer as if it worked, deliver nothing.
  if (data.some(([name, value]) => name === HONEYPOT_FIELD && value !== "")) {
    console.info("[forms] honeypot filled in; submission dropped");
    return Response.json(form === "contact" ? { ok: true, autoReply: true } : { ok: true });
  }
  const fields = data.filter(([name]) => name !== HONEYPOT_FIELD);

  const problem = findProblem(form, fields);
  if (problem) return Response.json({ error: problem }, { status: 400 });

  const now = Date.now();
  const slots = [`${form}:${clientAddress(request)}`];
  if (form === "contact") {
    const email = fields.find(([name]) => name === FIELD.email)?.[1] ?? "";
    slots.push(`${form}:to:${mailboxKey(email)}`);
  }
  if (!takeSlots(slots, now)) {
    return Response.json({ error: "Too many submissions" }, { status: 429, headers: { "Retry-After": "600" } });
  }

  const result = form === "contact" ? await deliverByMail(fields, now) : await deliverBrochureRequest(formName, fields, now);
  // Not delivered: the visitor's retries must not run into the limit.
  if (!result.ok) {
    releaseSlots(slots, now);
    return Response.json({ error: "Delivery failed" }, { status: 502 });
  }
  return Response.json(result);
}

/** `autoReply`: whether the visitor's receipt went out as well (contact form). */
type Delivery = { ok: boolean; autoReply?: boolean };

/** The mail settings; null, with a line in the log, when some are missing. */
function readyMailSettings(what: string) {
  const settings = mailSettings();
  if (!("missing" in settings)) return settings;
  console.error(`[forms] ${what} not sent: set ${settings.missing.join(", ")} (see README.md → Forms)`);
  return null;
}

async function deliverByMail(fields: FormEntry[], now: number): Promise<Delivery> {
  const settings = readyMailSettings("enquiry");
  if (!settings) return { ok: false };
  try {
    const { autoReply } = await sendContactMails(settings, fields, new Date(now));
    return { ok: true, autoReply };
  } catch (error) {
    console.error("[forms] enquiry not sent:", describeMailError(error));
    return { ok: false };
  }
}

async function deliverBrochureRequest(formName: string, data: FormEntry[], now: number): Promise<Delivery> {
  const webhook = process.env.FORM_WEBHOOK_URL;
  const arrived = await Promise.all([
    mailBrochureRequest(data, now),
    webhook ? forwardToWebhook(webhook, { form: "download", formName, data, submittedAt: new Date(now).toISOString() }) : false,
  ]);
  return { ok: arrived.includes(true) };
}

async function mailBrochureRequest(data: FormEntry[], now: number) {
  const settings = readyMailSettings("brochure request");
  if (!settings) return false;
  try {
    await sendBrochureMail(settings, data, new Date(now));
    return true;
  } catch (error) {
    console.error("[forms] brochure request not sent:", describeMailError(error));
    return false;
  }
}

async function forwardToWebhook(webhook: string, submission: object) {
  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submission),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Webhook responded ${response.status}`);
    return true;
  } catch (error) {
    console.error("[forms] forwarding to FORM_WEBHOOK_URL failed:", error);
    return false;
  }
}
