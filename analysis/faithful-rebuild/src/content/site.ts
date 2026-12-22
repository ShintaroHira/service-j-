/* Site-wide copy and settings, verbatim from the original site. */

export const SITE_URL = "https://komikomi-service.com";

export const SITE_TAGLINE = "制作も、更新も、管理も。ぜんぶ「KOMIKOMI」で月額9,800円";

export const SITE_TITLE = `KOMIKOMI｜${SITE_TAGLINE}`;

export const SITE_DESCRIPTION =
  "初期費用を抑えて、プロのホームページ制作から、日々の修正・保守管理まで一気通貫でサポート。Webのことはすべてお任せください。";

/** Section links shared by the header, the menu and the footer. */
export const SECTION_LINKS = [
  { label: "内容", href: "/#support" },
  { label: "特徴", href: "/#feature" },
  { label: "料金", href: "/#price" },
  { label: "支援の流れ", href: "/#flow" },
  { label: "FAQ", href: "/#faq" },
] as const;

/*
 * The footer differs between the home page and the other pages on the
 * original (the inner pages still carry another brand's wording), and its
 * FAQ link is a bare "#faq" — kept as is, see README.md.
 */
export const FOOTER_VARIANTS = {
  home: {
    tagline: SITE_TAGLINE,
    copyright: "©︎ 2026 KOMIKOMI",
  },
  inner: {
    tagline: "日々の業務を、もっと効率的に",
    copyright: "©︎ 2026 TOTONOU",
  },
} as const;

export const FOOTER_LINKS = SECTION_LINKS.map((link) =>
  link.href === "/#faq" ? { ...link, href: "#faq" } : link,
);
