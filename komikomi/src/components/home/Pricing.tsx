import Link from "next/link";
import { type CSSProperties, type ReactNode, useId } from "react";
import laptop from "@/assets/images/price-laptop.webp";
import { Appear } from "@/components/ui/Appear";
import { Img } from "@/components/ui/Img";
import { Rich } from "@/components/ui/Rich";
import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { pricing, type Plan, type PlanGlyph } from "@/content/home";
import { plain } from "@/content/markers";
import { CTA } from "@/content/site";
import styles from "./Pricing.module.css";

/*
 * PRICE (料金プラン): the three plans, the recommended one in blue; the
 * monthly fee with what it covers; a worked example; the notes and the two
 * calls to action (redesign, December 2026). Sizes follow the 1218px-wide
 * design and scale with the section's width (see the CSS module).
 */
export function Pricing() {
  const { monthly, example } = pricing;
  const plans: readonly Plan[] = pricing.plans;

  return (
    <section id="price" className={`${frame.sheet} ${styles.section}`} aria-labelledby="price-heading">
      <Backdrop />
      <div className={styles.inner}>
        <SectionTitle id="price-heading" title={pricing.heading.lead + pricing.heading.accent} lead={pricing.intro} />

        {/* role="list": Safari drops the list's semantics when its markers are hidden. */}
        <ul className={styles.plans} role="list">
          {plans.map((plan, index) => (
            <Appear
              as="li"
              key={plan.name}
              className={`${styles.plan} ${plan.recommended ? styles.planBest : ""} m-rise`}
              style={{ "--i": plan.recommended ? 2 : index / 2 } as CSSProperties}
            >
              {plan.recommended ? <HeadWave /> : <CardWave low={index === 0} />}
              <div className={styles.planHead}>
                <h3 className={styles.planName}>{plan.name}</h3>
                {plan.recommended && (
                  <p className={styles.badge}>
                    <Crown />
                    {pricing.recommendedLabel}
                  </p>
                )}
                <p className={styles.planAudience}>{plan.audience}</p>
                <span className={styles.planIcon}>
                  <PlanIcon glyph={plan.glyph} />
                </span>
              </div>
              <div className={styles.planBody}>
                {plan.priceNote && <p className={styles.priceNote}>{plan.priceNote}</p>}
                <p className={styles.price}>
                  <Amount value={plan.price} />
                </p>
                <ul className={styles.checks} role="list">
                  {plan.items.map((item) => (
                    <li key={plain(item.text)} className={`${styles.check} ${item.icon === "check" ? styles.checkKey : ""}`}>
                      <CheckMark />
                      <p className={styles.checkText}>
                        <Rich text={item.text} />
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </Appear>
          ))}
        </ul>

        <Appear className={`${styles.monthly} m-rise`}>
          <div className={styles.monthlyPhoto} aria-hidden="true">
            <Img src={laptop} alt="" sizes="(max-width: 859px) 50vw, 340px" className={`${styles.photo} m-settle`} />
          </div>
          <div className={styles.monthlyLead}>
            <p className={styles.monthlyKicker} aria-hidden="true">
              {monthly.label}
            </p>
            <h3 className={styles.monthlyTitle}>
              {monthly.titleLines.map((line) => (
                <span key={line} className={styles.line}>
                  {line}
                </span>
              ))}
            </h3>
            <p className={styles.monthlyPrice}>
              <Amount value={monthly.price} />
            </p>
          </div>
          <div className={styles.monthlyBody}>
            <p className={styles.monthlyLabel}>{monthly.includedTitle}</p>
            <ul className={styles.monthlyChecks} role="list">
              {monthly.included.map((text, index) => (
                <li key={plain(text)} className={`${styles.check} m-rise`} style={{ "--i": index } as CSSProperties}>
                  <CheckMark />
                  <p className={styles.checkText}>
                    <Rich text={text} />
                  </p>
                </li>
              ))}
            </ul>
            <div className={styles.scope}>
              <p className={styles.scopeTitle}>{monthly.scopeTitle}</p>
              <p className={styles.scopeText}>
                <Rich text={monthly.scope} />
              </p>
            </div>
          </div>
        </Appear>

        <Appear className={`${styles.example} m-rise`}>
          <p className={styles.exampleTitle}>
            {example.title.map((line) => (
              <span key={line} className={styles.line}>
                {line}
              </span>
            ))}
          </p>
          <div className={`${styles.exampleItem} m-side`} style={{ "--move": "-24px" } as CSSProperties}>
            <p className={styles.exampleLabel}>{example.initialLabel}</p>
            <p className={styles.exampleValue}>
              <Amount value={example.initial} />
            </p>
            <p className={styles.exampleDetail}>（{example.initialDetail}）</p>
          </div>
          <span className={`${styles.examplePlus} m-pop`} aria-hidden="true" />
          <div className={`${styles.exampleItem} m-side`}>
            <p className={styles.exampleLabel}>{example.monthlyLabel}</p>
            <p className={`${styles.exampleValue} ${styles.exampleMonthly}`}>
              <Amount value={example.monthly} />
            </p>
          </div>
        </Appear>

        <ul className={styles.notes} role="list">
          {pricing.notes.map((note) => (
            <li key={note} className={styles.note}>
              {note}
            </li>
          ))}
        </ul>

        <Appear className={`${styles.actions} m-rise`}>
          <Link href="/contact" className={`${styles.button} ${styles.buttonSolid}`} data-cta="price-contact">
            {CTA.contact}
            <Arrow />
          </Link>
          <Link href="/download" className={`${styles.button} ${styles.buttonLine}`} data-cta="price-download">
            <span className={styles.buttonText}>{CTA.download}</span>
            <Arrow />
          </Link>
        </Appear>
      </div>
    </section>
  );
}

/**
 * A price, with its figure set large: 「月額9,800円〜」 becomes 月額 + 9,800 + 円〜.
 * A price without a figure (「要相談」) is set as it is, on a pale plate.
 */
function Amount({ value }: { value: string }) {
  const parts = /^(\D*)(\d[\d,]*)(\D*)$/.exec(value);
  if (!parts) {
    return (
      <span className={styles.amountPlate}>
        <span className={styles.amountWords}>{value}</span>
      </span>
    );
  }
  const [, before, figure, after] = parts;
  return (
    <>
      {before && <span className={styles.amountBefore}>{before}</span>}
      <span className={styles.amountFigure}>{figure}</span>
      {after && <span className={styles.amountAfter}>{after}</span>}
    </>
  );
}

/** A tick in a small disc; the key item's disc is filled (see .checkKey). */
function CheckMark() {
  return (
    <svg className={styles.checkMark} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle className={styles.checkDisc} cx="12" cy="12" r="12" />
      <path
        className={styles.checkTick}
        d="M6.6 12.2L10.4 15.9L17.6 8.6"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Arrow() {
  return (
    <svg className={styles.arrow} viewBox="0 0 20 18" aria-hidden="true" focusable="false">
      <path d="M1.2 9H18.4M11 1.4L18.6 9L11 16.6" />
    </svg>
  );
}

function Crown() {
  return (
    <svg className={styles.crown} viewBox="0 0 24 20" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M3.4 14.2L1.9 6.2A1.5 1.5 0 1 1 3.3 5.5L7.4 8.6L11 3.1A1.6 1.6 0 1 1 13 3.1L16.6 8.6L20.7 5.5A1.5 1.5 0 1 1 22.1 6.2L20.6 14.2Z" />
      <rect x="3.5" y="16" width="17" height="3" rx="0.8" />
    </svg>
  );
}

/* The plans' line icons, drawn on a 36-unit grid (one unit is one design px). */
function PlanIcon({ glyph }: { glyph: PlanGlyph }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PLAN_GLYPHS[glyph]}
    </svg>
  );
}

const PLAN_GLYPHS: Record<PlanGlyph, ReactNode> = {
  // Starter (始めたい方向け): a sprout.
  sprout: (
    <>
      <path d="M17.6 31V20.5C17.6 13.8 22 9.3 30 8.7C30.3 15.8 25.6 20.3 17.6 20.5" />
      <path d="M17.4 23.2C10.6 23.2 6 18.8 6 11.8C12.4 11.6 16.6 15 17.4 20.4" />
      <path d="M14.4 31.2H21" />
    </>
  ),
  // Standard: layers of design and functions.
  layers: (
    <g strokeWidth="1.9">
      <path d="M18 3L34.5 11.4L18 19.8L1.5 11.4Z" />
      <path d="M6.2 15.8L1.5 18.2L18 26.6L34.5 18.2L29.8 15.8" />
      <path d="M6.2 22.6L1.5 25L18 33.4L34.5 25L29.8 22.6" />
    </g>
  ),
  // Enterprise (企業向け): an office building.
  building: (
    <>
      <path d="M5.5 31V7.4L19.5 4.6V31Z" />
      <path d="M19.5 12.6H31V31H19.5" />
      <path d="M10 12.6H10.4M14.6 12.6H15M10 18.4H15M10 24.4H15M25 18.6H25.4M25 24.6H25.4" strokeWidth="3" />
    </>
  ),
};

/** The pale blue waves in the lower right corner of a white card; lower on the first card, whose list is longer. */
function CardWave({ low }: { low: boolean }) {
  const id = useId();
  const [width, height] = low ? [142, 58] : [175, 80];
  return (
    <svg
      className={`${styles.cardWave} ${low ? styles.cardWaveLow : ""}`}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <linearGradient id={id} x1={width / 3} y1={height} x2={width} y2={height / 4} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#c2e4fc" />
        <stop offset="1" stopColor="#88cbfa" />
      </linearGradient>
      <path
        fill="#c9e7fc"
        fillOpacity="0.75"
        d={low ? "M0 58C30 47 60 35 84 29C105 23 122 13 142 0V58Z" : "M0 80C48 72 72 46 104 26C128 11 152 4 175 0V80Z"}
      />
      <path
        fill={`url(#${id})`}
        fillOpacity="0.85"
        d={low ? "M30 58C56 51 80 43 100 33C116 25 129 17 142 10V58Z" : "M28 80C66 74 92 58 116 46C140 34 158 32 175 33V80Z"}
      />
    </svg>
  );
}

/** The lighter sweep across the recommended card's blue head. */
function HeadWave() {
  return (
    <svg className={styles.headWave} viewBox="0 0 384 146" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path fill="#4fb0ea" fillOpacity="0.5" d="M190 123C215 114 245 111 275 107C312 101 346 72 384 43V146H190Z" />
      <path fill="#87ccf4" fillOpacity="0.3" d="M214 123C262 108 330 100 384 77V146H214Z" />
    </svg>
  );
}

/** The section's pale sky, with ribbons at the upper left and right and the lower right. */
function Backdrop() {
  const id = useId();
  return (
    <div className={styles.backdrop} aria-hidden="true">
      <svg className={styles.ribbonLeft} viewBox="0 -100 330 270" focusable="false">
        <linearGradient id={`${id}a`} x1="125" y1="38" x2="215" y2="138" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#a3dafd" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#c6e6fd" stopOpacity="0.8" />
          <stop offset="1" stopColor="#e6f4fe" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="110" x2="105" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#d3ebfe" stopOpacity="0.8" />
          <stop offset="0.5" stopColor="#a6dbfd" stopOpacity="0.9" />
          <stop offset="1" stopColor="#7ecbfc" stopOpacity="0.9" />
        </linearGradient>
        <path fill={`url(#${id}a)`} d="M0 93C45 93 85 70 123 42C140 29 156 13 170 0L275 -100H490C440 -62 370 -20 330 0C310 10 280 27 240 44C160 78 90 100 0 93Z" />
        <path fill={`url(#${id}b)`} d="M0 155C25 133 45 113 65 93C84 75 103 58 123 42C85 70 45 93 0 93Z" />
      </svg>
      <svg className={styles.ribbonRight} viewBox="0 0 330 190" focusable="false">
        <linearGradient id={`${id}c`} x1="165" y1="52" x2="221" y2="196" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c0e3fd" stopOpacity="0.95" />
          <stop offset="1" stopColor="#e6f3fe" stopOpacity="0" />
        </linearGradient>
        <path fill={`url(#${id}c)`} d="M0 134C90 104 160 60 236 28C272 13 305 5 330 0V190H-60Z" />
      </svg>
      <svg className={styles.ribbonBottom} viewBox="0 0 130 150" focusable="false">
        <linearGradient id={`${id}d`} x1="130" y1="0" x2="40" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c4e2fd" />
          <stop offset="1" stopColor="#e2f2fd" />
        </linearGradient>
        <path fill={`url(#${id}d)`} d="M-80 150C-50 124 -30 107 0 90C50 62 90 30 130 0V150Z" />
      </svg>
    </div>
  );
}
