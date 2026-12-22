import { hero } from "@/content/home";
import { CTA } from "@/content/site";
import { CtaButton } from "@/components/ui/CtaButton";
import { Rich } from "@/components/ui/Rich";
import { HeroCarousel } from "./HeroCarousel";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <div id="top" className={`box ${styles.hero}`}>
      <div className={`box ${styles.inner}`}>
        <div className={`box ${styles.row}`}>
          <div className={`box ${styles.copy}`}>
            <p className={`text ${styles.eyebrow}`}>{hero.eyebrow}</p>
            <h1 className={styles.title}>
              {hero.title.map((phrases) => (
                <span key={phrases.join("")} className={styles.titleLine}>
                  {phrases.map((phrase) => (
                    <span key={phrase} className={styles.phrase}>
                      {phrase}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p className={styles.lead}>{hero.lead}</p>
            <ul className={`box ${styles.points}`}>
              {hero.points.map((point) => (
                <li key={point} className={`box ${styles.point}`}>
                  <span className={`icon material-symbols-rounded ${styles.pointIcon}`} aria-hidden="true">
                    done
                  </span>
                  <span className={`text ${styles.pointText}`}>{point}</span>
                </li>
              ))}
            </ul>
            <dl className={`box ${styles.prices}`}>
              {hero.prices.map((price) => (
                <div key={price.label} className={`box ${styles.price}`}>
                  <dt className={`text ${styles.priceLabel}`}>{price.label}</dt>
                  <dd className={`text ${styles.priceValue}`}>{price.value}</dd>
                </div>
              ))}
            </dl>
            <div className={`box ${styles.actions}`}>
              <CtaButton href="/download" label={CTA.download} tone="yellow" cta="hero-download" />
              <CtaButton href="/contact" label={CTA.contact} tone="teal" cta="hero-contact" />
            </div>
            <div className={`box ${styles.notes}`}>
              {hero.notes.map((note) => (
                <p key={note} className={styles.note}>
                  <Rich text={note} />
                </p>
              ))}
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
