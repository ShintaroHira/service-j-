/* Site-wide copy and settings. */
import { BRAND_READING, COMPANY_PAGE_TITLE, PRICES } from "./facts";
import { ASSUMED, plain } from "./markers";

export const SITE_URL = "https://komikomi-service.com";

export const SITE_NAME = "KOMIKOMI";

/** Short brand line: header-free places (footer, brochure cover, share image). */
export const SITE_TAGLINE = "制作も、更新も、管理も。ホームページのことは、まるごとKOMIKOMIへ。";

/** What the service is, in one line (hero eyebrow, metadata). */
export const SERVICE_CATEGORY = "月額制のホームページ制作・更新代行サービス";

/** Title of the home page (search results, sharing). */
export const HOME_TITLE = plain(`月額制ホームページ制作・更新代行｜${SITE_NAME}（${BRAND_READING}）`);

export const SITE_DESCRIPTION = `初期制作費は1ページ${PRICES.perPage}〜、公開後の更新・管理は月額${PRICES.monthly}〜。ホームページの制作から、文章・写真の更新、サーバー・ドメインの管理までまるごとお任せいただけます。専門知識やWeb担当者は不要です。`;

/** Section links of the header and the menu. */
export const SECTION_LINKS = [
  { label: "サービス内容", href: "/#support" },
  /** Left out of the header bar on narrower screens (still in the menu). */
  { label: "特徴", href: "/#feature", optionalInHeader: true },
  { label: "料金", href: "/#price" },
  { label: "ご利用の流れ", href: "/#flow" },
  { label: "よくある質問", href: "/#faq" },
] as const;

/** Labels of the two calls to action, everywhere on the site. */
export const CTA = {
  download: "無料で資料をダウンロード",
  downloadShort: "資料ダウンロード",
  contact: plain(`${ASSUMED("無料で")}相談する`),
  contactShort: "お問い合わせ",
} as const;

/** The footer's links, in groups. */
export const FOOTER_LINKS = [
  {
    title: "サービス",
    links: [
      { label: "サービス内容", href: "/#support" },
      { label: "特徴", href: "/#feature" },
      { label: "ほかの方法との比較", href: "/#compare" },
      { label: "制作実績", href: "/#works" },
    ],
  },
  {
    title: "ご検討中の方へ",
    links: [
      { label: "料金プラン", href: "/#price" },
      { label: "ご契約について", href: "/#assurance" },
      { label: "ご利用の流れ", href: "/#flow" },
      { label: "よくある質問", href: "/#faq" },
    ],
  },
  {
    title: "ご案内",
    links: [
      { label: COMPANY_PAGE_TITLE, href: "/company" },
      { label: "プライバシーポリシー", href: "/privacy" },
    ],
  },
] as const;

/** Pages of the service brochure (src/app/brochure/page.tsx). */
export const BROCHURE_PAGES = 7;

export const COPYRIGHT = `© ${SITE_NAME}`;
