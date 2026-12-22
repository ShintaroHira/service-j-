import { Img } from "@/components/ui/Img";
import Link from "next/link";
import waveBottom from "@/assets/images/cta-wave-bottom.png";
import waveTop from "@/assets/images/cta-wave-top.png";
import { Appear } from "@/components/ui/Appear";
import { cta } from "@/content/home";
import { CTA } from "@/content/site";
import styles from "./CtaBand.module.css";

export function CtaBand() {
  return (
    <section id="cta-band" className={`box ${styles.section}`} aria-labelledby="cta-band-title">
      <Img src={waveTop} alt="" sizes="100vw" className={`img ${styles.waveTop}`} />
      <div className={`box ${styles.band}`}>
        <Appear className={`box ${styles.copy}`}>
          <h2 id="cta-band-title" className={`text ${styles.title}`}>
            {cta.title}
          </h2>
          <p className={`text ${styles.subtitle}`}>{cta.subtitle}</p>
        </Appear>
        <Appear className={`box ${styles.actions}`}>
          <Link href="/download" className={`box ${styles.button} ${styles.download}`} data-cta="band-download">
            <p className={`text t-button ${styles.label}`}>{CTA.download}</p>
            <div className={`box ${styles.arrow}`}>
              <span className={`icon material-symbols-rounded ${styles.arrowIcon}`} aria-hidden="true">
                navigate_next
              </span>
            </div>
          </Link>
          <Link href="/contact" className={`box ${styles.button} ${styles.contact}`} data-cta="band-contact">
            <p className={`text t-button ${styles.label}`}>{CTA.contact}</p>
            <div className={`box ${styles.arrow} ${styles.contactArrow}`}>
              <span className={`icon material-symbols-rounded ${styles.arrowIcon}`} aria-hidden="true">
                navigate_next
              </span>
            </div>
          </Link>
        </Appear>
      </div>
      <Img src={waveBottom} alt="" sizes="100vw" className={`img ${styles.waveBottom}`} />
    </section>
  );
}
