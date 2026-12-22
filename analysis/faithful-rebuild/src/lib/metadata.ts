import type { Metadata } from "next";
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from "@/content/site";

/*
 * Every page of the original shares one title and description; only the
 * canonical URL and og:url change. (Its og:image / twitter:image tags are
 * empty, so they are left out here.)
 */
const openGraph = {
  siteName: SITE_TITLE,
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  type: "website",
} satisfies Metadata["openGraph"];

export const sharedMetadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  robots: "all",
  openGraph,
  twitter: { card: "summary_large_image" },
  // Written out as on the original (Next's helpers would add or reorder tags).
  other: {
    "apple-mobile-web-app-title": SITE_TITLE,
    "format-detection": "telephone=no,email=no,address=no",
    chrome: "nointentdetection",
  },
};

/** Canonical URL and og:url for a page, e.g. `pageMetadata("/contact")`. */
export function pageMetadata(path: string): Metadata {
  // Absolute, so the home page keeps its trailing slash ("https://…/").
  const url = `${SITE_URL}${path}`;
  return {
    alternates: { canonical: url },
    openGraph: { ...openGraph, url },
  };
}
