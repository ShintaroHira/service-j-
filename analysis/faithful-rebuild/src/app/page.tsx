import { CtaBand } from "@/components/home/CtaBand";
import { Faq } from "@/components/home/Faq";
import { Features } from "@/components/home/Features";
import { Flow } from "@/components/home/Flow";
import { Hero } from "@/components/home/Hero";
import { Pricing } from "@/components/home/Pricing";
import { Problem } from "@/components/home/Problem";
import { Solution } from "@/components/home/Solution";
import { Support } from "@/components/home/Support";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Img } from "@/components/ui/Img";
import dotGrid from "@/assets/images/bg-dot-grid.png";
import { SITE_TITLE, SITE_URL } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const metadata = pageMetadata("/");

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_TITLE,
  url: `${SITE_URL}/`,
};

export default function HomePage() {
  return (
    <>
      {/* Home only, as on the original: it sits between the header and <main>. */}
      <Img src={dotGrid} alt="" aria-hidden="true" sizes="100vw" className={`img ${styles.dotGrid}`} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <main className={`box ${styles.main}`}>
        <Hero />
        <Problem />
        <Solution />
        <Support />
        <Features />
        <Pricing />
        <Flow />
        <CtaBand />
        <Faq />
      </main>
      <SiteFooter variant="home" />
    </>
  );
}
