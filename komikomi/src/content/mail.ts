/*
 * The two e-mails of the contact form (sent by src/lib/contact-mail.ts):
 *
 *  - `notification`  to the operator, with everything the visitor entered;
 *  - `autoReply`     to the visitor, as a receipt.
 */
import { REPLY_TIME } from "./facts";
import { SERVICE_CATEGORY, SITE_NAME, SITE_URL } from "./site";

export const notificationMail = {
  /** The sender's name in the operator's inbox. */
  senderName: `${SITE_NAME} お問い合わせフォーム`,
  subject: (name: string, topic: string) => `【${SITE_NAME}】お問い合わせ：${name} 様（${topic}）`,
  heading: "新しいお問い合わせがありました",
  intro: [
    "ホームページのお問い合わせフォームから、次の内容が送信されました。",
    "このメールに返信すると、お客様のメールアドレス宛に届きます。",
  ],
  emptyValue: "（未入力）",
  sentAtLabel: "送信日時",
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
