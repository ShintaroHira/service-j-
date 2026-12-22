/* Site-wide copy and settings. */
import { BRAND_READING, PRICES } from "./facts";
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

/** Section links shared by the header, the menu and the footer. */
export const SECTION_LINKS = [
  { label: "サービス内容", href: "/#support" },
  /** Left out of the header bar on narrower screens (still in the menu and footer). */
  { label: "特徴", href: "/#feature", optionalInHeader: true },
  { label: "料金", href: "/#price" },
  { label: "ご利用の流れ", href: "/#flow" },
  { label: "よくある質問", href: "/#faq" },
] as const;

/** Second column of footer links. */
export const COMPANY_LINKS = [
  { label: "会社概要", href: "/company" },
  { label: "プライバシーポリシー", href: "/privacy" },
] as const;

/** Labels of the two calls to action, everywhere on the site. */
export const CTA = {
  download: "無料で資料をダウンロード",
  downloadShort: "資料ダウンロード",
  contact: plain(`${ASSUMED("無料で")}相談する`),
  contactShort: "お問い合わせ",
} as const;

export const COPYRIGHT = `© ${SITE_NAME}`;
