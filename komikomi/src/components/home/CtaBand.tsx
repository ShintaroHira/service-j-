import type { CSSProperties } from "react";
import { Appear } from "@/components/ui/Appear";
import { Button } from "@/components/ui/Button";
import { Ribbons } from "@/components/ui/Ribbons";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { cta } from "@/content/home";
import { CTA } from "@/content/site";
import styles from "./CtaBand.module.css";

export function CtaBand() {
  return (
    <section id="cta-band" className={styles.section} aria-labelledby="cta-band-title">
      <Ribbons className={styles.ribbons} />
      <SectionTitle id="cta-band-title" title={cta.title} lead={cta.subtitle} className={styles.head} />
      <Appear className={styles.actions}>
        <div className={`${styles.action} m-rise`}>
          <Button href="/download" label={CTA.download} className={styles.button} cta="band-download" />
        </div>
        <div className={`${styles.action} m-rise`} style={{ "--i": 1 } as CSSProperties}>
          <Button href="/contact" label={CTA.contact} tone="line" className={styles.button} cta="band-contact" />
        </div>
      </Appear>
    </section>
  );
}
