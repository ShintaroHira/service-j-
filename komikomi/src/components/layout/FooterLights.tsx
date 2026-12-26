"use client";

import { useEffect, useRef } from "react";
import logo from "@/assets/images/logo-white.webp";
import { startFooterLights } from "@/lib/footer-lights";
import styles from "./SiteFooter.module.css";

/** The lights behind the footer, and the box in it that KOMIKOMI fills in the logo's brush letters (src/lib/footer-lights.ts). */
export function FooterLights() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const footer = canvas.current?.closest("footer");
    if (!canvas.current || !stage.current || !footer) return;
    return startFooterLights(canvas.current, footer, stage.current, logo.src);
  }, []);

  return (
    <>
      <canvas ref={canvas} className={styles.lights} aria-hidden="true" />
      <div ref={stage} className={styles.stage} aria-hidden="true" />
    </>
  );
}
