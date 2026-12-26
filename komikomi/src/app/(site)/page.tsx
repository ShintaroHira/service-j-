import { Assurance } from "@/components/home/Assurance";
import { Compare } from "@/components/home/Compare";
import { CtaBand } from "@/components/home/CtaBand";
import { Faq } from "@/components/home/Faq";
import { Features } from "@/components/home/Features";
import { Flow } from "@/components/home/Flow";
import { Hero } from "@/components/home/Hero";
import { Opening } from "@/components/home/Opening";
import { Pricing } from "@/components/home/Pricing";
import { Problem } from "@/components/home/Problem";
import { Solution } from "@/components/home/Solution";
import { StickyCta } from "@/components/home/StickyCta";
import { Support } from "@/components/home/Support";
import { Works } from "@/components/home/Works";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Scene, Scenery } from "@/components/ui/Scenery";
import { BRAND_READING } from "@/content/facts";
import { opening } from "@/content/home";
import { plain } from "@/content/markers";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import styles from "./page.module.css";

export const metadata = pageMetadata({ path: "/" });

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: plain(BRAND_READING),
      url: `${SITE_URL}/`,
      inLanguage: "ja",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/logo.png`,
      description: SITE_DESCRIPTION,
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Opening {...opening} />
      <main className={`box ${styles.main}`}>
        <Hero />
        <Problem />
        <Scenery opening>
          <Scene look="solution">
            <Solution />
          </Scene>
          <Scene look="support">
            <Support />
          </Scene>
          <Scene look="feature">
            <Features />
          </Scene>
          <Scene look="compare">
            <Compare />
          </Scene>
          <Scene look="works">
            <Works />
          </Scene>
          <Scene look="price">
            <Pricing />
          </Scene>
          <Scene look="assurance">
            <Assurance />
          </Scene>
          <Flow />
          <CtaBand />
          <Scene look="faq">
            <Faq />
          </Scene>
        </Scenery>
      </main>
      <SiteFooter stickyCta />
      <StickyCta />
    </>
  );
}
