import type { ReactNode } from "react";
import { SiteChrome } from "@/components/layout/SiteChrome";

/* Every page except the print-only brochure (/brochure) gets the site's header. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
