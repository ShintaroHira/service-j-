/* Copy of the inner pages (contact, download, thank-you pages, 404). */
import downloadDocument from "@/assets/images/download-document.webp";
import { FIELD, MAX_VALUE_LENGTH_TEXT } from "@/lib/form-schema";
import { REPLY_TIME } from "./facts";
import { CTA } from "./site";

export const BACK_LABEL = "TOPページへ戻る";

export type TextFieldSpec = {
  label: string;
  name: string;
  placeholder: string;
  type: "text" | "email" | "tel";
  autoComplete: string;
  required: boolean;
  inputMode?: "url";
};

/** The visitor's details, shared by both forms. */
export const personFields: readonly TextFieldSpec[] = [
  { label: "会社名・屋号", name: FIELD.company, placeholder: "サンプル株式会社", type: "text", autoComplete: "organization", required: false },
  { label: "お名前", name: FIELD.name, placeholder: "山田 太郎", type: "text", autoComplete: "name", required: true },
  { label: "メールアドレス", name: FIELD.email, placeholder: "yamada@example.com", type: "email", autoComplete: "email", required: true },
  { label: "電話番号", name: FIELD.phone, placeholder: "000-0000-0000", type: "tel", autoComplete: "tel", required: false },
];

export const privacyNote = {
  before: "ご入力いただいた内容は、",
  link: "プライバシーポリシー",
  href: "/privacy",
  after: "に沿って適切に取り扱います。",
};

export const contactPage = {
  title: "お問い合わせ",
  intro: [
    "サービスにご興味をお持ちいただき、ありがとうございます。",
    "ホームページの制作や料金のことなど、どんなことでもお気軽にご相談ください。",
    `${REPLY_TIME}に、担当者よりご連絡いたします。`,
  ],
  formName: "お問い合わせフォーム",
  url: {
    label: "現在のホームページURL",
    name: FIELD.url,
    placeholder: "https://",
    type: "text",
    autoComplete: "url",
    required: false,
    inputMode: "url",
  } satisfies TextFieldSpec,
  topic: {
    label: "お問い合わせ内容",
    name: FIELD.topic,
    options: ["サービス内容について", "料金・お見積もりについて", "ホームページ制作のご依頼・ご相談", "その他"],
  },
  details: {
    label: "お問い合わせ内容詳細",
    name: FIELD.details,
    placeholder:
      "例）飲食店のホームページを5ページほどで作りたいと考えています。月々の費用の目安を教えてください。",
  },
  submitLabel: "入力内容を送信する",
  successPath: "/contact/thanks",
  /** The notices at the window's upper right corner (src/lib/notice.ts). */
  notices: {
    sent: {
      title: "お問い合わせが正常に送信されました",
      /** When the automatic reply went out as well. */
      autoReply: "ご入力のメールアドレス宛に、自動返信メールをお送りしました。",
    },
    failed: {
      title: "お問い合わせを送信できませんでした",
      reasons: {
        /** Stopped in the browser: nothing has been sent. */
        incomplete: "未入力の必須項目、または形式の正しくない項目があります。",
        invalid: "入力内容をご確認のうえ、もう一度お試しください。",
        tooLong: `ご入力の文章が長すぎます。${MAX_VALUE_LENGTH_TEXT}以内に短くして、再度お試しください。`,
        busy: "短時間に送信が続いたため、受け付けできませんでした。しばらく時間をおいてから、もう一度お試しください。",
        network: "通信環境をご確認のうえ、もう一度お試しください。ご入力いただいた内容は、そのまま残っています。",
        server: "恐れ入りますが、時間をおいてもう一度お試しください。ご入力いただいた内容は、そのまま残っています。",
      },
    },
  },
};

export const downloadPage = {
  title: "資料ダウンロード",
  intro: [
    "サービス内容・料金・ご利用の流れをまとめた資料を、無料でダウンロードいただけます。",
    "社内でのご検討にもお役立てください。",
  ],
  document: { image: downloadDocument, alt: "サービス資料のイメージ" },
  contentsTitle: "この資料でわかること",
  /** Mirrors the brochure's page titles (src/app/brochure/page.tsx). */
  contents: [
    "KOMIKOMIについて・サポート内容",
    "サービスの特徴・ほかの方法との比較",
    "料金プランと費用の目安",
    "ご契約について・ご利用の流れ",
    "よくある質問",
  ],
  formName: "資料ダウンロードフォーム",
  consent: {
    name: FIELD.consent,
    linkLabel: "プライバシーポリシー",
    linkHref: "/privacy",
    after: "に同意します",
  },
  submitLabel: "資料をダウンロードする",
  successPath: "/download/thanks",
};

export const contactThanksPage = {
  heading: "お問い合わせありがとうございます",
  body: [
    "お問い合わせを受け付けました。",
    `${REPLY_TIME}に、担当者より折り返しご連絡いたします。`,
    "期間を過ぎてもご連絡が届かない場合は、迷惑メールフォルダをご確認のうえ、お手数ですが再度お問い合わせください。",
  ],
  next: {
    text: "ご連絡までの間に、サービス資料もぜひご覧ください。",
    label: CTA.download,
    href: "/download",
  },
  backLabel: BACK_LABEL,
};

export const downloadThanksPage = {
  heading: "資料のご請求ありがとうございます",
  body: "下のボタンから、サービス資料（PDF）をダウンロードいただけます。",
  downloadLabel: "資料をダウンロード（PDF）",
  /** Shown when the page is opened without filling in the form. */
  missing: {
    body: "資料のダウンロードには、資料ダウンロードフォームへのご入力が必要です。",
    label: "資料ダウンロードフォームへ",
    href: "/download",
  },
  next: {
    text: "料金やお見積もりのご相談も、お気軽にお問い合わせください。",
    label: CTA.contact,
    href: "/contact",
  },
  backLabel: BACK_LABEL,
};

export const notFoundPage = {
  code: "404",
  subtitle: "ページが見つかりません",
  body: [
    "お探しのページは見当たりませんでした。",
    "この場所に存在したページは、移動、もしくは削除された可能性があります。",
    "お手数ですが、トップページからご覧になりたい情報をお探しください。",
  ],
  backLabel: BACK_LABEL,
};
