/*
 * 会社概要 and プライバシーポリシー.
 *
 * The privacy policy is a standard template for a small Japanese business
 * under the Act on the Protection of Personal Information (個人情報保護法).
 * It should be checked by a professional before going live (README.md →
 * Before going live). Lines whose fact is still unknown are left out.
 */
import { BRAND_READING, COMPANY, COMPANY_PAGE_TITLE, PRICES, REPLY_TIME, TAX_STATUS } from "./facts";
import { ASSUMED, TBD } from "./markers";
import { SITE_NAME } from "./site";

export const companyPage = {
  heading: COMPANY_PAGE_TITLE,
  /** Rows whose fact is not supplied yet are left out. */
  rows: [
    { label: "会社名", value: COMPANY.name },
    { label: "サービス名", value: `${SITE_NAME}（${BRAND_READING}）` },
    { label: "代表者", value: COMPANY.representative },
    { label: "所在地", value: COMPANY.address },
    { label: "設立", value: COMPANY.founded },
    { label: "事業内容", value: COMPANY.business },
    { label: "対応エリア", value: COMPANY.area },
    { label: "初期制作費", value: `1ページ${PRICES.perPage}〜（${TAX_STATUS}）` },
    { label: "月額料金", value: `${PRICES.monthly}〜（${TAX_STATUS}）` },
  ].filter((row) => row.value !== ""),
  contact: {
    label: "お問い合わせ",
    before: "",
    link: "お問い合わせフォーム",
    href: "/contact",
    after: `より承ります。${REPLY_TIME}に、担当者よりご連絡いたします。`,
  },
};

export type PolicySection = {
  heading: string;
  paragraphs: readonly string[];
  list?: readonly string[];
  links?: readonly { label: string; href: string }[];
};

/** The policy's effective date: the day the site goes live (e.g. "2027年1月15日"). */
const POLICY_DATE = TBD("プライバシーポリシーの制定日（公開日）");

const SERVICE = `ホームページ制作・更新代行サービス「${SITE_NAME}」（以下「本サービス」といいます）`;

/*
 * The Act (Art. 32) lets the operator's name, address and representative, and
 * its safety measures, be given on request instead of being published.
 */
const ON_REQUEST = COMPANY.name && COMPANY.address && COMPANY.representative
  ? "安全管理措置の具体的な内容"
  : "当社の名称・住所・代表者の氏名、および安全管理措置の具体的な内容";

export const privacyPage = {
  intro: `${COMPANY.name ? `${COMPANY.name}（以下「当社」といいます）は、${SERVICE}` : `${SERVICE}の運営者（以下「当社」といいます）は、本サービス`}の提供にあたり、お客様の個人情報を適切に取り扱うため、以下のとおりプライバシーポリシーを定めます。`,
  sections: [
    {
      heading: "1. 個人情報の取得",
      paragraphs: [
        "当社は、お問い合わせフォーム・資料ダウンロードフォームへのご入力、メール・お電話・お打ち合わせなどを通じて、会社名・屋号、お名前、メールアドレス、電話番号、お問い合わせ内容などの個人情報を、適法かつ公正な手段により取得します。",
      ],
    },
    {
      heading: "2. 利用目的",
      paragraphs: ["当社は、取得した個人情報を次の目的で利用します。"],
      list: [
        "お問い合わせ・ご相談への回答、ご連絡のため",
        "サービス資料の送付、本サービスに関するご案内のため",
        "お見積もり、ご契約の締結・履行、ご請求のため",
        "本サービスの提供、保守・運用、サポートのため",
        "本サービスの改善、新しいサービスの検討のため",
        "上記の利用目的に付随する目的のため",
      ],
    },
    {
      heading: "3. 第三者への提供",
      paragraphs: [
        "当社は、法令に基づく場合を除き、あらかじめご本人の同意を得ることなく、個人情報を第三者に提供しません。",
      ],
    },
    {
      heading: "4. 業務の委託",
      paragraphs: [
        "当社は、利用目的の達成に必要な範囲で、個人情報の取り扱いの全部または一部を外部に委託することがあります。この場合、委託先を適切に選定し、必要かつ適切な監督を行います。",
      ],
    },
    {
      heading: "5. 安全管理措置",
      paragraphs: [
        "当社は、個人情報の漏えい、滅失または毀損を防ぐため、必要かつ適切な安全管理措置として、次の取り組みを行います。",
      ],
      list: [
        ASSUMED("個人情報の取り扱い方法と責任者を定めます。"),
        ASSUMED("個人情報を取り扱う担当者を必要な範囲に限り、適切な取り扱いを周知します。"),
        ASSUMED("個人情報を保存する機器やサービスには、パスワードなどによるアクセス制限を設けます。"),
        ASSUMED("当サイトのフォームで送信される内容は、SSL/TLSにより暗号化します。"),
        ASSUMED("利用する必要がなくなった個人情報は、速やかに消去または廃棄します。"),
      ],
    },
    {
      heading: "6. アクセス解析ツールについて",
      paragraphs: [
        "当サイトでは、利用状況を把握してサイトの改善に役立てるため、Google LLCが提供するアクセス解析ツール「Googleアナリティクス」を利用することがあります。Googleアナリティクスは、Cookieを使用して、個人を特定しない形でアクセス情報を収集します。Cookieの使用は、ブラウザの設定で無効にすることができます。詳しくは、以下をご確認ください。",
      ],
      links: [
        { label: "Googleアナリティクス利用規約", href: "https://marketingplatform.google.com/about/analytics/terms/jp/" },
        { label: "Googleのプライバシーポリシー", href: "https://policies.google.com/privacy?hl=ja" },
      ],
    },
    {
      heading: "7. 保有個人データの開示等のご請求",
      paragraphs: [
        "ご本人から、保有個人データの利用目的の通知、開示、訂正・追加・削除、利用停止・消去、第三者への提供の停止のご請求があった場合は、ご本人であることを確認のうえ、法令に従って遅滞なく対応します。ご請求の方法は、下記の窓口までお問い合わせください。",
        `${ON_REQUEST}については、ご本人のお求めに応じて、遅滞なくお答えします。`,
      ],
    },
    {
      heading: "8. お問い合わせ窓口",
      paragraphs: ["個人情報の取り扱いに関するお問い合わせ・ご相談は、以下の窓口までご連絡ください。"],
      links: [{ label: "お問い合わせフォーム", href: "/contact" }],
    },
    {
      heading: "9. プライバシーポリシーの変更",
      paragraphs: [
        "当社は、法令の改正などに応じて、本ポリシーを変更することがあります。変更後のプライバシーポリシーは、当サイトに掲載した時点から効力を生じるものとします。",
      ],
    },
  ] satisfies PolicySection[],
  footer: [
    POLICY_DATE && `制定日：${POLICY_DATE}`,
    COMPANY.name || SITE_NAME,
    COMPANY.address && `所在地：${COMPANY.address}`,
    COMPANY.representative && `代表者：${COMPANY.representative}`,
  ].filter((line) => line !== ""),
};
