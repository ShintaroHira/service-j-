/*
 * 会社概要 and プライバシーポリシー.
 *
 * The privacy policy is a standard template for a small Japanese business
 * under the Act on the Protection of Personal Information (個人情報保護法).
 * It must be completed with the operator's details and should be checked by
 * a professional before going live.
 */
import heroContact from "@/assets/images/page-hero-contact.webp";
import heroDownload from "@/assets/images/page-hero-download.webp";
import { BRAND_READING, COMPANY } from "./facts";
import { TBD } from "./markers";
import { SITE_NAME } from "./site";

export const companyHero = { label: "COMPANY", title: "会社概要", image: heroContact };
export const privacyHero = { label: "PRIVACY", title: "プライバシーポリシー", image: heroDownload };

export const companyPage = {
  heading: "会社概要",
  rows: [
    { label: "会社名", value: COMPANY.name },
    { label: "サービス名", value: `${SITE_NAME}（${BRAND_READING}）` },
    { label: "代表者", value: COMPANY.representative },
    { label: "所在地", value: COMPANY.address },
    { label: "設立", value: COMPANY.founded },
    { label: "事業内容", value: COMPANY.business },
  ],
  contact: {
    label: "お問い合わせ",
    before: "",
    link: "お問い合わせフォーム",
    href: "/contact",
    after: "より承ります。",
  },
};

export type PolicySection = {
  heading: string;
  paragraphs: readonly string[];
  list?: readonly string[];
  links?: readonly { label: string; href: string }[];
};

const OPERATOR = COMPANY.name;

export const privacyPage = {
  /** Set to "" once a professional has checked the policy (the note then disappears). */
  reviewNote: TBD("公開前に、内容を専門家（弁護士など）にご確認いただくことをおすすめします"),
  intro: `${OPERATOR}（以下「当社」といいます）は、ホームページ制作・更新代行サービス「${SITE_NAME}」（以下「本サービス」といいます）の提供にあたり、お客様の個人情報を適切に取り扱うため、以下のとおりプライバシーポリシーを定めます。`,
  sections: [
    {
      heading: "1. 個人情報の取得",
      paragraphs: [
        "当社は、お問い合わせフォーム・資料請求フォームへのご入力、メール・お電話・お打ち合わせなどを通じて、会社名・屋号、お名前、メールアドレス、電話番号、お問い合わせ内容などの個人情報を、適法かつ公正な手段により取得します。",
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
        "当社は、個人情報の漏えい、滅失または毀損を防ぐため、必要かつ適切な安全管理措置を講じます。",
        TBD("講じている安全管理措置の内容（例：取扱規程の整備、アクセス権限の管理、従業者への教育など。外国の事業者のサービスに個人情報を保存する場合は、その国の個人情報保護制度の把握＝外的環境の把握も記載）"),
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
      ],
    },
    {
      heading: "8. お問い合わせ窓口",
      paragraphs: ["個人情報の取り扱いに関するお問い合わせ・ご相談は、以下の窓口までご連絡ください。", COMPANY.privacyContact],
    },
    {
      heading: "9. プライバシーポリシーの変更",
      paragraphs: [
        "当社は、法令の改正などに応じて、本ポリシーを変更することがあります。変更後のプライバシーポリシーは、当サイトに掲載した時点から効力を生じるものとします。",
      ],
    },
  ] satisfies PolicySection[],
  footer: [
    `制定日：${TBD("制定日")}`,
    OPERATOR,
    `所在地：${COMPANY.address}`,
    `代表者：${COMPANY.representative}`,
  ],
};
