/*
 * Field names of the two forms, shared by the forms (browser) and the route
 * handler (server). The names are what the receiving side (the e-mails,
 * FORM_WEBHOOK_URL) sees as labels, so they are written in plain Japanese.
 */

export const FORM_IDS = ["contact", "download"] as const;
export type FormId = (typeof FORM_IDS)[number];

export const FIELD = {
  company: "会社名・屋号",
  name: "お名前",
  email: "メールアドレス",
  phone: "電話番号",
  url: "現在のホームページURL",
  topic: "お問い合わせ内容",
  details: "お問い合わせ内容詳細",
  consent: "プライバシーポリシーへの同意",
} as const;

/** Fields that must have a value, per form (checked again on the server). */
export const REQUIRED_FIELDS: Record<FormId, readonly string[]> = {
  contact: [FIELD.name, FIELD.email, FIELD.topic],
  download: [FIELD.name, FIELD.email, FIELD.consent],
};

/**
 * Honeypot: a field hidden from people. Bots that fill in every field give
 * themselves away; such submissions are accepted and silently dropped.
 */
export const HONEYPOT_FIELD = "website";

/** Set after a successful brochure request; the thank-you page shows the PDF link. */
export const BROCHURE_SESSION_KEY = "komikomi:brochure-requested";

/** Where the brochure PDF is served from (public/documents). */
export const BROCHURE_PDF_PATH = "/documents/komikomi-service-guide.pdf";

/** The longest text one field may hold (checked on the server), and how visitors are told. */
export const MAX_VALUE_LENGTH = 10_000;
export const MAX_VALUE_LENGTH_TEXT = "10,000文字";

/**
 * A practical check of an e-mail address's shape. Before the @: the characters
 * browsers accept, with dots anywhere (some Japanese mobile addresses have two
 * in a row, or one right before the @). After it: a domain with at least one
 * dot, which may be in Japanese. Also the `pattern` of the input: browsers
 * compile that with the `v` flag, hence the escapes inside the brackets.
 */
export const EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+\/=?^_`\{\|\}~\-]+@[\p{L}\p{N}\-]+(?:\.[\p{L}\p{N}\-]+)+$/u;
