/*
 * The e-mails of the two forms (sent by src/lib/contact-mail.ts):
 *
 *  - `notificationMail`  to the operator: an enquiry, with everything the visitor entered;
 *  - `autoReplyMail`     to the visitor, as a receipt for the enquiry;
 *  - `brochureMail`      to the operator: a brochure request.
 */
import { REPLY_TIME } from "./facts";
import { SERVICE_CATEGORY, SITE_NAME, SITE_URL } from "./site";

/*
 * Not "reply to this e-mail": Gmail ignores Reply-To in an e-mail that comes
 * from one's own address, as it does while SMTP_USER and CONTACT_MAIL_TO are
 * the same account. The reply would go to the operator, not to the visitor.
 */
const REPLY_HINT = [
  "ご返信は、下のメールアドレスを押して、新しいメールでお送りください。",
  "このメールにそのまま「返信」すると、お客様に届かないことがあります。",
];

/** Rows of both e-mails to the operator. */
export const operatorRows = { emptyValue: "（未入力）", sentAtLabel: "送信日時" };

export const notificationMail = {
  /** The sender's name in the operator's inbox. */
  senderName: `${SITE_NAME} お問い合わせフォーム`,
  subject: (name: string, topic: string) => `【${SITE_NAME}】お問い合わせ：${name} 様（${topic}）`,
  heading: "新しいお問い合わせがありました",
  intro: [
    "ホームページのお問い合わせフォームから、次の内容が送信されました。",
    ...REPLY_HINT,
  ],
  /** Subject of the e-mail that a click on the visitor's address starts. */
  answerSubject: `【${SITE_NAME}】お問い合わせいただいた件について`,
};

export const brochureMail = {
  senderName: `${SITE_NAME} 資料ダウンロードフォーム`,
  subject: (name: string) => `【${SITE_NAME}】資料ダウンロード：${name} 様`,
  heading: "資料ダウンロードのお申し込みがありました",
  intro: [
    "ホームページの資料ダウンロードフォームから、次の内容が送信されました。",
    "資料（PDF）は、送信後の画面からお客様ご自身でダウンロードいただけます。",
    ...REPLY_HINT,
  ],
  answerSubject: `【${SITE_NAME}】資料をご請求いただいた件について`,
};

export const autoReplyMail = {
  /** The sender's name in the visitor's inbox. */
  senderName: SITE_NAME,
  subject: `【${SITE_NAME}】お問い合わせを受け付けました`,
  heading: "お問い合わせを受け付けました",
  honorific: "様",
  intro: [
    `このたびは、${SITE_NAME}へお問い合わせいただき、ありがとうございます。`,
    "以下の内容で、お問い合わせを受け付けました。",
    `${REPLY_TIME}に、担当者よりご連絡いたします。`,
  ],
  entriesHeading: "お問い合わせの内容",
  notes: [
    "このメールは、お問い合わせフォームの送信時に自動でお送りしています。",
    "お心当たりがない場合は、お手数ですが、このメールを破棄してください。",
  ],
};

export const mailSignature = { name: SITE_NAME, line: SERVICE_CATEGORY, url: SITE_URL };
