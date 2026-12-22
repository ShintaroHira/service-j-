import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { sharedMetadata } from "@/lib/metadata";
import { fontVariables } from "./fonts";
import styles from "./layout.module.css";
import "./globals.css";

/*
 * No metadataBase on purpose: every URL in the metadata is absolute, and with a
 * base set Next rewrites "https://komikomi-service.com/" to the bare origin,
 * while the original's canonical and og:url keep the trailing slash.
 */
export const metadata: Metadata = sharedMetadata;

/* Without JavaScript, show the scroll-in elements in their resting state. */
const NO_SCRIPT_STYLE = "<style>.appear{opacity:1!important;translate:none!important}</style>";

/*
 * The original's inline head script, verbatim: when a page is opened with a
 * #hash (e.g. /#feature from another page), jump to the section instead of
 * gliding down from the top. Smooth scrolling returns on the first click or
 * key press, or when the page has loaded.
 */
const HASH_JUMP_SCRIPT =
  '(function(d){if(!location.hash)return;d.style.scrollBehavior="auto";function r(){d.style.scrollBehavior="";removeEventListener("click",r,true);removeEventListener("keydown",r,true);removeEventListener("load",r)}addEventListener("click",r,true);addEventListener("keydown",r,true);addEventListener("load",r)})(document.documentElement)';

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the head script may set a style on <html> before hydration.
    <html lang="ja" data-scroll-behavior="smooth" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HASH_JUMP_SCRIPT }} />
        <noscript dangerouslySetInnerHTML={{ __html: NO_SCRIPT_STYLE }} />
      </head>
      <body>
        <div className={`box ${styles.root}`}>
          <SiteHeader />
          {children}
        </div>
      </body>
    </html>
  );
}
