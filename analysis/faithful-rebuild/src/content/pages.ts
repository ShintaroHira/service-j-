/*
 * Copy of the inner pages, verbatim from the original (December 2026),
 * typos and the other brand's leftovers included — see README.md.
 */
import heroContact from "@/assets/images/page-hero-contact.webp";
import heroDownload from "@/assets/images/page-hero-download.webp";
import downloadDocument from "@/assets/images/download-document.webp";
import thanksContact from "@/assets/images/thanks-contact.webp";
import thanksDownload from "@/assets/images/thanks-download.webp";

export const contactHero = { label: "CONTACT", title: "お問い合わせ", image: heroContact };
export const downloadHero = { label: "DOWNLOAD", title: "資料ダウンロード", image: heroDownload };
/** The thanks page's label ends with a no-break space on the original ("DOWNLOAD&nbsp;"). */
export const downloadThanksHero = { ...downloadHero, label: "DOWNLOAD\u00a0" };

/** The original's back buttons start with a no-break space ("&nbsp;TOPページへ戻る"). */
const BACK_LABEL = "\u00a0TOPページへ戻る";

/** Shared by both forms: [label, field name, placeholder, input type, label ends with <br>] */
export const companyFields = [
  { label: "会社・組織名", name: "会社・組織名", placeholder: "サンプル株式会社", type: "text", trailingBreak: true },
  { label: "名前", name: "名前", placeholder: "山田太郎", type: "text", trailingBreak: true },
  { label: "メールアドレス", name: "メールアドレス", placeholder: "totonou@example.jp", type: "email", trailingBreak: false },
  { label: "電話番号", name: "電話番号", placeholder: "000-123-4567", type: "text", trailingBreak: true },
] as const;

export const contactPage = {
  intro: [
    "サービスにご興味をもっていただきありがとうございます。",
    "ご質問・ご相談は、お気軽にお問い合わせください。",
    "土日祝を除く３営業日内に担当者よりご連絡を差し上げます。",
  ],
  formName: "お問い合わせフォーム",
  topic: {
    label: "お問い合わせ内容",
    name: "お問い合わせ内容",
    options: ["サービスについて", "導入について", "お見積もりについて", "その他"],
  },
  details: {
    label: "お問い合わせ内容詳細",
    name: "お問い合わせ内容詳細",
    placeholder: "テキストをご入力ください",
  },
  submitLabel: "入力内容を送信する",
  successPath: "/contact/thanks",
};

export const downloadPage = {
  intro: "サービス内容や対応業務をまとめた資料を無料でダウンロードいただけます。",
  document: { image: downloadDocument, alt: "TOTONOUのサービス内容の資料" },
  contentsTitle: "この資料でわかること",
  contents: ["KOMIKOMIについて", "対応できる業務", "サービス導入までの流れ", "料金プラン", "ご利用事例"],
  formName: "資料ダウンロードフォーム",
  consent: {
    // The original field name starts with a space.
    name: " 個人情報の取得について同意します",
    linkLabel: "プライバシーポリシー",
    linkHref: "/privacy",
    after: "に同意します",
  },
  submitLabel: "入力内容を送信する",
  successPath: "/download/thanks",
};

export const contactThanksPage = {
  image: thanksContact,
  imageAlt: "紙飛行機",
  heading: "お問い合わせありがとうございます",
  body: [
    "お問い合わせただき、ありがとうございます。",
    "3営業日以内に折り返しご連絡させていただきます。",
    "経過後も弊社からの連絡が届かない場合は、再度お問合せをお願いいたします。",
  ],
  backLabel: BACK_LABEL,
};

export const downloadThanksPage = {
  image: thanksDownload,
  imageAlt: "紙飛行機",
  heading: "ご回答ありがとうございます。",
  body: "以下のボタンより、PDFをダウンロードしてご利用ください",
  downloadLabel: "資料ダウンロード",
  backLabel: BACK_LABEL,
};

export const notFoundPage = {
  code: "404",
  subtitle: "not found",
  body: [
    "お探しのページは見当たりませんでした。",
    "この場所に存在したページは、移動、もしくは削除された可能性があります。",
    "お手数ですが、トップページからご覧になりたい情報をお探しください。",
  ],
  backLabel: BACK_LABEL,
};
