/*
 * Sends the forms' e-mails over SMTP. Server only.
 *
 *  - Contact: the notification to the operator, then the automatic reply to
 *    the visitor.
 *  - Brochure request: the notification to the operator.
 *
 * Settings (environment variables; see README.md → Forms):
 *   CONTACT_MAIL_TO  where enquiries and brochure requests arrive
 *   SMTP_USER        the account that sends, also the address the e-mails come from
 *   SMTP_PASSWORD    its password (Gmail: a 16-letter app password)
 *   SMTP_HOST, SMTP_PORT, MAIL_FROM  optional; the defaults are Gmail's
 *
 * The words are in src/content/mail.ts.
 */
import { createTransport } from "nodemailer";
import { autoReplyMail, brochureMail, mailSignature, notificationMail, operatorRows } from "@/content/mail";
import { FIELD } from "@/lib/form-schema";
import type { FormEntry } from "@/lib/forms";

const GMAIL_HOST = "smtp.gmail.com";
/** The visitor is waiting: each e-mail has this long, the connection included. */
const DEADLINE_MS = 20_000;

type MailSettings = { to: string; from: string; host: string; port: number; user: string; password: string };

/** The settings, or the names of those that are missing. */
export function mailSettings(): MailSettings | { missing: string[] } {
  const read = (name: string) => process.env[name]?.trim() ?? "";
  const missing = ["CONTACT_MAIL_TO", "SMTP_USER", "SMTP_PASSWORD"].filter((name) => read(name) === "");
  if (missing.length > 0) return { missing };
  const host = read("SMTP_HOST") || GMAIL_HOST;
  const password = read("SMTP_PASSWORD");
  return {
    to: read("CONTACT_MAIL_TO"),
    from: read("MAIL_FROM") || read("SMTP_USER"),
    host,
    port: Number(read("SMTP_PORT")) || 465,
    user: read("SMTP_USER"),
    // Google shows an app password in four groups; the spaces are not part of it.
    password: host === GMAIL_HOST ? password.replace(/\s+/g, "") : password,
  };
}

/* ---- What the e-mails say ---- */

type Row = { label: string; value: string; href?: string };

/** In the order of the forms. Only these are quoted: other names in a submission are not the form's. */
const PERSON = [FIELD.company, FIELD.name, FIELD.email, FIELD.phone];
const CONTACT_FIELDS = [...PERSON, FIELD.url, FIELD.topic, FIELD.details];
const BROCHURE_FIELDS = [...PERSON, FIELD.consent];

/** One line without control characters, shortened: for subjects, salutations and one-line fields. */
function oneLine(value: string, max = 300) {
  const line = value.replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, " ").trim();
  const characters = [...line];
  return characters.length > max ? `${characters.slice(0, max).join("")}…` : line;
}

/** Keeps line breaks and tabs, without other control characters (they come along from Office programs). */
function severalLines(value: string) {
  return value
    .replace(/\r\n?|[\v\f\u2028\u2029]/g, "\n")
    .replace(/[^\P{Cc}\n\t]/gu, "")
    .trim();
}

function readRows(data: FormEntry[], fields: readonly string[]): Row[] {
  const values = new Map(data.map(([name, value]) => [name, value]));
  return fields.map((label) => {
    const value = values.get(label) ?? "";
    return { label, value: label === FIELD.details ? severalLines(value) : oneLine(value) };
  });
}

const valueOf = (rows: Row[], label: string) => rows.find((row) => row.label === label)?.value ?? "";

const visitorOf = (rows: Row[]) => ({ name: oneLine(valueOf(rows, FIELD.name), 60), address: valueOf(rows, FIELD.email) });

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`).replace(/\n/g, "<br>");

const RULE = "────────────────────";

type Letter = {
  heading: string;
  /** 「会社名」「お名前 様」 above the text. */
  salutation?: string[];
  intro: readonly string[];
  entriesHeading?: string;
  rows: Row[];
  notes?: readonly string[];
  signature?: typeof mailSignature;
};

function toText({ salutation = [], intro, entriesHeading, rows, notes = [], signature }: Letter) {
  return [
    ...(salutation.length > 0 ? [...salutation, ""] : []),
    ...intro,
    "",
    RULE,
    ...(entriesHeading ? [entriesHeading, ""] : []),
    rows.map(({ label, value }) => `■ ${label}\n${value}`).join("\n\n"),
    RULE,
    ...(notes.length > 0 ? ["", ...notes.map((note) => `※ ${note}`)] : []),
    ...(signature ? ["", signature.name, signature.line, signature.url] : []),
    "",
  ].join("\n");
}

/* Tables and inline styles: mail programs ignore most other CSS. */
const FONT = "font-family:'Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic',Meiryo,sans-serif;";
const BODY_TEXT = `${FONT}font-size:15px;line-height:1.9;color:#33475b;`;

function toHtml({ heading, salutation = [], intro, entriesHeading, rows, notes = [], signature }: Letter) {
  const line = (text: string) => `<p style="margin:0;${BODY_TEXT}">${escapeHtml(text)}</p>`;
  const content = ({ value, href }: Row) =>
    href ? `<a href="${escapeHtml(href)}" style="color:#0b74b5;">${escapeHtml(value)}</a>` : escapeHtml(value);
  const row = (entry: Row) => `
              <tr><td style="padding:14px 0;border-top:1px solid #d9eaf6;">
                <p style="margin:0 0 4px;${FONT}font-size:12px;line-height:1.6;font-weight:bold;color:#0b74b5;">${escapeHtml(entry.label)}</p>
                <p style="margin:0;${FONT}font-size:15px;line-height:1.8;color:#0b2a4a;word-break:break-word;overflow-wrap:anywhere;">${content(entry)}</p>
              </td></tr>`;
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background:#eef7fd;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#eef7fd;">
  <tr><td align="center" style="padding:32px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background:#ffffff;border-top:4px solid #0b74b5;border-radius:12px;">
      <tr><td style="padding:32px 28px 0;">
        <p style="margin:0 0 20px;${FONT}font-size:14px;line-height:1.4;font-weight:bold;letter-spacing:2px;color:#0b74b5;">${escapeHtml(mailSignature.name)}</p>
        <h1 style="margin:0;${FONT}font-size:20px;line-height:1.6;font-weight:bold;color:#0b2a4a;">${escapeHtml(heading)}</h1>
      </td></tr>
      <tr><td style="padding:20px 28px 0;">
        ${salutation.length > 0 ? `${salutation.map(line).join("\n        ")}\n        <p style="margin:0;line-height:14px;">&nbsp;</p>` : ""}
        ${intro.map(line).join("\n        ")}
      </td></tr>
      <tr><td style="padding:26px 28px 0;">
        ${entriesHeading ? `<h2 style="margin:0 0 12px;${FONT}font-size:15px;line-height:1.6;font-weight:bold;color:#0b2a4a;">${escapeHtml(entriesHeading)}</h2>` : ""}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-bottom:1px solid #d9eaf6;">${rows.map(row).join("")}
        </table>
      </td></tr>
      <tr><td style="padding:22px 28px 32px;">
        ${notes.map((note) => `<p style="margin:0;${FONT}font-size:12px;line-height:1.8;color:#5b6b7b;">※ ${escapeHtml(note)}</p>`).join("\n        ")}
        ${
          signature
            ? `<p style="margin:22px 0 0;${FONT}font-size:13px;line-height:1.8;color:#33475b;"><b style="color:#0b2a4a;">${escapeHtml(signature.name)}</b><br>${escapeHtml(signature.line)}<br><a href="${escapeHtml(signature.url)}" style="color:#0b74b5;">${escapeHtml(signature.url)}</a></p>`
            : ""
        }
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

const JAPAN_TIME = new Intl.DateTimeFormat("ja-JP", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Tokyo" });

type OperatorWords = { heading: string; intro: readonly string[]; answerSubject: string };

function operatorLetter({ heading, intro, answerSubject }: OperatorWords, rows: Row[], submittedAt: Date): Letter {
  const [local = "", domain = ""] = valueOf(rows, FIELD.email).split("@").map(encodeURIComponent);
  const answer = `mailto:${local}@${domain}?subject=${encodeURIComponent(answerSubject)}`;
  return {
    heading,
    intro,
    rows: [
      ...rows.map(({ label, value }) => ({
        label,
        value: value || operatorRows.emptyValue,
        href: label === FIELD.email ? answer : undefined,
      })),
      { label: operatorRows.sentAtLabel, value: JAPAN_TIME.format(submittedAt) },
    ],
  };
}

function autoReplyLetter(rows: Row[], company: string, name: string): Letter {
  return {
    heading: autoReplyMail.heading,
    salutation: [company, `${name} ${autoReplyMail.honorific}`].filter((line) => line !== ""),
    intro: autoReplyMail.intro,
    entriesHeading: autoReplyMail.entriesHeading,
    rows: rows.filter(({ value }) => value !== ""),
    notes: autoReplyMail.notes,
    signature: mailSignature,
  };
}

/* ---- Sending ---- */

/**
 * What went wrong, on one line for the server log. Not the whole error: the
 * mail server's answer can quote the visitor's address.
 */
export function describeMailError(error: unknown) {
  const { name, code, command, responseCode } = (error ?? {}) as Record<string, unknown>;
  const facts = [code ?? name, command, responseCode].filter(Boolean).join(" ");
  return code === "EAUTH" ? `${facts} (check SMTP_USER and SMTP_PASSWORD)` : facts || "unknown error";
}

/** One connection for all e-mails of a submission; `pool` keeps it open in between. Close it afterwards. */
function openTransport(settings: MailSettings) {
  return createTransport({
    pool: true,
    maxConnections: 1,
    maxRequeues: 0,
    host: settings.host,
    port: settings.port,
    secure: settings.port === 465,
    requireTLS: true,
    auth: { user: settings.user, pass: settings.password },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
    // The visitor's words are only ever text.
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}

/** The e-mail to the operator. Not every mail program follows its Reply-To (see content/mail.ts). */
function operatorMail(settings: MailSettings, rows: Row[], senderName: string, subject: string, letter: Letter) {
  return {
    from: { name: senderName, address: settings.from },
    to: settings.to,
    replyTo: visitorOf(rows),
    subject,
    text: toText(letter),
    html: toHtml(letter),
    headers: { "Auto-Submitted": "auto-generated" },
    signal: AbortSignal.timeout(DEADLINE_MS),
  };
}

/**
 * Throws when the enquiry could not be delivered to the operator: then nothing
 * is sent to the visitor. The automatic reply may fail alone (an address with
 * a slip in it): the enquiry has arrived, so that is reported, not thrown.
 */
export async function sendContactMails(settings: MailSettings, data: FormEntry[], submittedAt: Date) {
  const rows = readRows(data, CONTACT_FIELDS);
  const visitor = visitorOf(rows);
  const transport = openTransport(settings);

  try {
    const subject = notificationMail.subject(visitor.name, valueOf(rows, FIELD.topic));
    const notification = operatorLetter(notificationMail, rows, submittedAt);
    await transport.sendMail(operatorMail(settings, rows, notificationMail.senderName, subject, notification));

    try {
      const reply = autoReplyLetter(rows, oneLine(valueOf(rows, FIELD.company), 60), visitor.name);
      await transport.sendMail({
        from: { name: autoReplyMail.senderName, address: settings.from },
        to: visitor,
        replyTo: settings.to,
        subject: autoReplyMail.subject,
        text: toText(reply),
        html: toHtml(reply),
        // Out-of-office replies must not answer it.
        headers: { "Auto-Submitted": "auto-replied", "X-Auto-Response-Suppress": "All" },
        signal: AbortSignal.timeout(DEADLINE_MS),
      });
      return { autoReply: true };
    } catch (error) {
      console.error("[forms] enquiry delivered, but the automatic reply failed:", describeMailError(error));
      return { autoReply: false };
    }
  } finally {
    transport.close();
  }
}

/** Throws when the brochure request could not be delivered to the operator. */
export async function sendBrochureMail(settings: MailSettings, data: FormEntry[], submittedAt: Date) {
  const rows = readRows(data, BROCHURE_FIELDS);
  const transport = openTransport(settings);
  try {
    const subject = brochureMail.subject(visitorOf(rows).name);
    const letter = operatorLetter(brochureMail, rows, submittedAt);
    await transport.sendMail(operatorMail(settings, rows, brochureMail.senderName, subject, letter));
  } finally {
    transport.close();
  }
}
