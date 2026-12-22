import Image from "next/image";
import heroImage from "@/assets/images/hero-slide-man-pc.webp";
import { hero } from "@/content/home";
import { SERVICE_CATEGORY, SITE_NAME } from "@/content/site";
import { pageMetadata } from "@/lib/metadata";
import styles from "./share-card.module.css";

/*
 * Source of the share image (public/og-image.png, 1200×630) and the logo mark
 * (public/logo.png, src/app/icon.png, src/app/apple-icon.png).
 * scripts/build-assets.mjs takes screenshots of #card and #mark.
 */

export const metadata = pageMetadata({ path: "/share-card", title: "シェア画像", noindex: true });

export default function ShareCardPage() {
  return (
    <main className={styles.page}>
      <div id="card" className={styles.card}>
        <div className={styles.copy}>
          <p className={styles.wordmark}>{SITE_NAME}</p>
          <p className={styles.category}>{SERVICE_CATEGORY}</p>
          <p className={styles.title}>
            {hero.title.map((phrases) => (
              <span key={phrases.join("")}>{phrases.join("")}</span>
            ))}
          </p>
          <dl className={styles.prices}>
            {hero.prices.map((price) => (
              <div key={price.label}>
                <dt>{price.label}</dt>
                <dd>{price.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={styles.visual}>
          <div className={styles.tiltBack} />
          <div className={styles.tiltFront} />
          <Image src={heroImage} alt="" className={styles.image} sizes="460px" loading="eager" />
        </div>
      </div>
      <div id="mark" className={styles.mark}>
        <span>K</span>
      </div>
    </main>
  );
}
