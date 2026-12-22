import { FORM_IDS, type FormEntry, type FormId } from "@/lib/forms";

/*
 * Receives the contact and download forms.
 *
 * Submissions are validated and forwarded as JSON to FORM_WEBHOOK_URL
 * (e.g. a mail-sending service, Slack/Zapier/Make webhook or a CRM).
 * When FORM_WEBHOOK_URL is not set, the submission is written to the server
 * log instead — configure delivery before going live (see README.md).
 */

const MAX_BODY_BYTES = 256 * 1024;
const MAX_ENTRIES = 50;
const MAX_NAME_LENGTH = 200;
const MAX_VALUE_LENGTH = 10_000;
const FIELD_TYPES = new Set(["TEXT", "EMAIL", "TEL", "RADIO", "CHECKBOX", "TEXTAREA", "SELECT"]);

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
    value[1].length <= MAX_VALUE_LENGTH &&
    typeof value[2] === "string" &&
    FIELD_TYPES.has(value[2])
  );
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

  const submission = { form, formName, data, submittedAt: new Date().toISOString() };
  const webhook = process.env.FORM_WEBHOOK_URL;

  if (!webhook) {
    console.info("[forms] FORM_WEBHOOK_URL is not set; submission received:", JSON.stringify(submission));
    return Response.json({ ok: true });
  }

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submission),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Webhook responded ${response.status}`);
  } catch (error) {
    console.error("[forms] delivery failed:", error);
    return Response.json({ error: "Delivery failed" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
