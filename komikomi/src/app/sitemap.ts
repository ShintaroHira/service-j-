import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";

/* Pages for search engines. Thank-you pages and the brochure are noindex and left out. */
const PATHS = ["/", "/contact", "/download", "/company", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
}
