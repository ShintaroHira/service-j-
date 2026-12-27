"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CTA } from "@/content/site";
import styles from "./StickyCta.module.css";

/**
 * Phones and tablets (≤900px): both calls to action stay at the bottom of the
 * screen once the hero (id="top") has scrolled away. Hidden while the hero or
 * the closing call-to-action band is on screen, where the same buttons show.
 */
export function StickyCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("top");
    const band = document.getElementById("cta-band");
    if (!hero) return;
    const onScreen = new Map<Element, boolean>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) onScreen.set(entry.target, entry.isIntersecting);
      setVisible(![...onScreen.values()].some(Boolean));
    });
    observer.observe(hero);
    if (band) observer.observe(band);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* data-visible: the page-top button makes room for the bar (PageTop.module.css). */}
      <div
        className={`box ${styles.bar} ${visible ? styles.visible : ""}`}
        data-visible={visible || undefined}
        inert={!visible}
        aria-hidden={!visible}
      >
        <Button href="/download" label={CTA.downloadShort} tone="line" size="sm" icon="none" className={styles.button} cta="sticky-download" />
        <Button href="/contact" label={CTA.contact} size="sm" icon="none" className={styles.button} cta="sticky-contact" />
      </div>
      {/* Room at the end of the page, so the bar never covers the footer. */}
      <div className={styles.spacer} aria-hidden="true" />
    </>
  );
}
