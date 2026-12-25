import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Analytics } from "@/components/analytics/Analytics";
import { GA_ID } from "@/lib/analytics";
import { rootMetadata } from "@/lib/metadata";
import { fontVariables } from "./fonts";
import "./globals.css";
import "./motion.css";

export const metadata: Metadata = rootMetadata;

/*
 * When a page is opened with a #hash (e.g. /#feature from another page), jump
 * to the section instead of gliding down from the top. Smooth scrolling
 * returns on the first click or key press, or when the page has loaded.
 */
const HASH_JUMP_SCRIPT =
  '(function(d){if(!location.hash)return;d.style.scrollBehavior="auto";function r(){d.style.scrollBehavior="";removeEventListener("click",r,true);removeEventListener("keydown",r,true);removeEventListener("load",r)}addEventListener("click",r,true);addEventListener("keydown",r,true);addEventListener("load",r)})(document.documentElement)';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the head script may set a style on <html> before hydration.
    <html lang="ja" data-scroll-behavior="smooth" className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: HASH_JUMP_SCRIPT }} />
      </head>
      <body>
        {children}
        {GA_ID && <Analytics id={GA_ID} />}
      </body>
    </html>
  );
}
