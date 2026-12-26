import type { CSSProperties } from "react";
import cover from "@/assets/images/guide-cover.webp";
import feature from "@/assets/images/guide-feature.webp";
import price from "@/assets/images/guide-price.webp";
import { Appear } from "@/components/ui/Appear";
import { Button } from "@/components/ui/Button";
import { Img } from "@/components/ui/Img";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { cta } from "@/content/home";
import { CTA } from "@/content/site";
import styles from "./CtaBand.module.css";

/** Pages of the real brochure (scripts/build-assets.mjs --only guide), the last one on top. */
const GUIDE = [
  { image: price, className: styles.price },
  { image: feature, className: styles.feature },
  { image: cover, className: styles.cover },
];

/**
 * The closing call to action: a light blue band from side to side with curved
 * edges, the title and both buttons on it, and the brochure's pages fanned out
 * beside them.
 */
export function CtaBand() {
  return (
    <section id="cta-band" className={styles.section} aria-labelledby="cta-band-title">
      <div className={styles.ground} aria-hidden="true">
        <Edge className={styles.upperEdge} />
        <Edge className={styles.lowerEdge} />
      </div>
      <div className={styles.inner}>
        <SectionTitle id="cta-band-title" title={cta.title} lead={cta.subtitle} className={styles.head} />
        <Appear className={styles.guide} aria-hidden="true">
          <div className={`${styles.pages} m-rise`}>
            {GUIDE.map(({ image, className }) => (
              <Img key={image.src} src={image} alt="" sizes="(max-width: 1159px) 196px, 272px" className={`${styles.page} ${className}`} />
            ))}
          </div>
        </Appear>
        <Appear className={styles.actions}>
          <div className={`${styles.action} m-rise`}>
            <Button href="/download" label={CTA.download} className={styles.button} cta="band-download" />
            <p className={styles.note}>{cta.downloadNote}</p>
          </div>
          <div className={`${styles.action} m-rise`} style={{ "--i": 1 } as CSSProperties}>
            <Button href="/contact" label={CTA.contact} tone="line" className={styles.button} cta="band-contact" />
            <p className={styles.note}>{cta.contactNote}</p>
          </div>
        </Appear>
      </div>
    </section>
  );
}

/** The light along the band's edge, and a thin line inside it. The curve is the one of --edge in the CSS. */
function Edge({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 1440 120" preserveAspectRatio="none" focusable="false">
      <path className={styles.rim} d="M0 84C260 128 520 116 780 68S1230 -14 1440 22" />
      <path className={styles.line} d="M0 108C260 150 520 138 780 92S1230 14 1440 52" />
    </svg>
  );
}
