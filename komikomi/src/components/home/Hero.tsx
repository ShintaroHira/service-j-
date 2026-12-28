import type { CSSProperties } from "react";
import { hero } from "@/content/home";
import { plain } from "@/content/markers";
import { CTA } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { Phrases } from "@/components/ui/Phrases";
import { HeaderOverHero } from "./HeaderOverHero";
import { HeroVideo } from "./HeroVideo";
import styles from "./Hero.module.css";

/*
 * The main visual: the client's video fills the hero behind the copy, from
 * the top of the window (the header is transparent over it). Wide screens:
 * the message and the calls to action at the bottom left, the prices on a
 * glass card at the bottom right, the faces clear above them. Narrow screens:
 * the video is a window at the top that fades into the copy. Phones held
 * upright: title, prices and buttons over the film, the rest on a white sheet
 * below; Hero.module.css moves the parts there.
 */
export function Hero() {
  return (
    <div id="top" className={styles.hero}>
      <HeaderOverHero className={styles.headerMarker} />
      <div className={styles.stage}>
        <HeroVideo films={hero.films} />
        <div className={styles.inner}>
          <div className={styles.copy}>
            <p className={`${styles.eyebrow} m-rise`}>{hero.eyebrow}</p>
            <h1 className={styles.title}>
              {hero.title.map((phrases, index) => (
                <span key={phrases.join("")} className={`${styles.titleLine} m-soft`} style={{ "--i": index } as CSSProperties}>
                  {phrases.map((phrase) => (
                    <span key={phrase} className={styles.phrase}>
                      {phrase}
                    </span>
                  ))}
                </span>
              ))}
            </h1>
            <p className={`${styles.lead} m-rise`}>
              <span>{hero.lead}</span>
              <span className={styles.leadClose}>
                {hero.leadClose.map((phrase) =>
                  typeof phrase === "string" ? (
                    <span key={phrase} className={styles.leadPhrase}>
                      {phrase}
                    </span>
                  ) : (
                    <span key={phrase.em} className={`${styles.leadPhrase} ${styles.leadAccent}`}>
                      {phrase.em}
                    </span>
                  ),
                )}
              </span>
            </p>
            <div className={`${styles.actions} m-rise`}>
              <Button href="/download" label={CTA.download} tone="light" cta="hero-download" />
              <Button href="/contact" label={CTA.contact} tone="glass" cta="hero-contact" />
            </div>
          </div>
          <div className={`${styles.offer} m-rise`}>
            <dl className={styles.prices}>
              {hero.prices.map((price) => (
                <div key={price.label} className={styles.price}>
                  <dt className={styles.priceLabel}>{price.label}</dt>
                  <dd className={styles.priceValue}>
                    <Price value={price.value} />
                  </dd>
                </div>
              ))}
            </dl>
            <ul className={styles.points}>
              {hero.points.map((point) => (
                <li key={point} className={styles.point}>
                  <svg className={styles.pointIcon} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                    <path d="M5.6 10.4L8.7 13.4L14.4 7.1" />
                  </svg>
                  {point}
                </li>
              ))}
            </ul>
            <div className={styles.notes}>
              {hero.notes.map((note) => (
                <p key={note} className={styles.note}>
                  <Phrases text={plain(note)} />
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** 「月額9,800円〜」 in three parts: on phones the figure stands out. */
function Price({ value }: { value: string }) {
  const [, before, figure, after] = /^(\D*)([\d,]+)(\D*)$/.exec(value)!;
  return (
    <>
      {before && <span className={styles.priceBefore}>{before}</span>}
      <span className={styles.priceFigure}>{figure}</span>
      {after}
    </>
  );
}
