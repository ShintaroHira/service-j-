import type { Metadata } from "next";
import { HOME_TITLE, SERVICE_CATEGORY, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/content/site";

/** The share image (public/og-image.png, 1200×630; regenerate with scripts/build-assets.mjs). */
const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}｜${SERVICE_CATEGORY}`,
};

/* Shared by every page; each page replaces the whole openGraph object (see pageMetadata). */
const openGraphBase = {
  siteName: SITE_NAME,
  type: "website",
  locale: "ja_JP",
  images: [OG_IMAGE],
} satisfies Metadata["openGraph"];

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s｜${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { ...openGraphBase, title: HOME_TITLE, description: SITE_DESCRIPTION },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false, email: false, address: false },
  /* The home-screen name only: `capable: false`, so a saved page opens in the browser, with its address bar. */
  appleWebApp: { title: SITE_NAME, capable: false },
};

type PageMetadataOptions = {
  /** Path of the page, e.g. "/contact". */
  path: string;
  /** Page title without the site name; omit for the home page. */
  title?: string;
  description?: string;
  /** Keep the page out of search results (thank-you pages, the brochure). */
  noindex?: boolean;
};

/** Title, description, canonical URL and share tags of a page. */
export function pageMetadata({ path, title, description = SITE_DESCRIPTION, noindex = false }: PageMetadataOptions): Metadata {
  const fullTitle = title ? `${title}｜${SITE_NAME}` : HOME_TITLE;
  if (noindex) {
    return {
      title: { absolute: fullTitle },
      description,
      robots: { index: false, follow: true },
      // Its own share tags, so that a shared link does not preview as the home page.
      openGraph: { ...openGraphBase, title: fullTitle, description },
    };
  }
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: { ...openGraphBase, url: path, title: fullTitle, description },
  };
}
