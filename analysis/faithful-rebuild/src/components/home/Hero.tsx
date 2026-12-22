import Link from "next/link";
import { hero } from "@/content/home";
import { Lines } from "@/components/ui/Lines";
import { HeroCarousel } from "./HeroCarousel";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <div className={`box ${styles.hero}`}>
      <div className={`box ${styles.inner}`}>
        <div className={`box ${styles.row}`}>
          <div className={`box ${styles.copy}`}>
            <div className={`box ${styles.text}`}>
              <div className={`box ${styles.titleGroup}`}>
                <p className={`text t-subheading ${styles.tagline}`}>
                  {hero.tagline}
                  <br />
                </p>
                <h1 className={`text ${styles.title}`}>{hero.title}</h1>
              </div>
              <p className={`text ${styles.lead}`}>
                <Lines lines={hero.lead} />
              </p>
            </div>
            <div className={`box ${styles.actions}`}>
              <Link href="/download" className={`box ${styles.button} ${styles.download}`}>
                <p className={`text t-button ${styles.buttonLabel}`}>資料ダウンロード</p>
                <div className={`box ${styles.arrow}`}>
                  <span className="icon material-symbols-rounded">navigate_next</span>
                </div>
              </Link>
              <Link href="/contact" className={`box ${styles.button} ${styles.contact}`}>
                <div className={`box ${styles.arrow}`}>
                  <span className="icon material-symbols-rounded">navigate_next</span>
                </div>
                <p className={`text t-button ${styles.buttonLabel}`}>お問い合わせ</p>
              </Link>
            </div>
          </div>
          <div className={`box ${styles.visual}`}>
            <HeroCarousel slides={hero.slides} />
            <div className={`box ${styles.tiltBack}`} />
            <div className={`box ${styles.tiltFront}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
