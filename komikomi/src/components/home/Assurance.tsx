import { useId, type CSSProperties, type ReactNode } from "react";
import { Appear } from "@/components/ui/Appear";
import { Phrases } from "@/components/ui/Phrases";
import { Rich } from "@/components/ui/Rich";
import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { assurance, type AssuranceGlyph } from "@/content/home";
import styles from "./Assurance.module.css";

/*
 * ASSURANCE (ご契約前に知っておきたいこと): the contract terms buyers of a
 * monthly website service ask about first (redesign, December 2026). Six white
 * cards on a pale sky: what is asked, the answer in a few words, the details.
 * Sizes scale with the page's column (see the CSS module).
 */

/** Width of each card's details on wide screens (design px), so that they break where the design does. */
const MEASURE: Record<AssuranceGlyph, number> = {
  calendar: 361,
  globe: 353,
  handover: 438,
  notice: 438,
  contract: 304,
  update: 440,
};

export function Assurance() {
  const { more } = assurance;

  return (
    <section id="assurance" className={`${frame.section} ${styles.section}`} aria-labelledby="assurance-heading">
      <div className={styles.inner}>
        <SectionTitle id="assurance-heading" title={[assurance.heading.lead, assurance.heading.accent]} lead={assurance.lead.map((phrases) => phrases.join(""))} />

        {/* role="list": Safari drops the list's semantics when its markers are hidden. */}
        <ul className={styles.cards} role="list">
          {assurance.items.map((item, index) => (
            <Appear
              as="li"
              key={item.title}
              className={`${styles.card} m-rise`}
              style={{ "--measure": MEASURE[item.glyph], "--i": index % 2 } as CSSProperties}
            >
              <CardWave />
              <span className={styles.tile}>
                <TermIcon glyph={item.glyph} />
              </span>
              <h3 className={styles.name}>
                <Phrases text={item.title} />
              </h3>
              <p className={styles.point}>
                <Rich text={item.point} />
              </p>
              <p className={styles.body}>
                <Rich text={item.body} />
              </p>
            </Appear>
          ))}
        </ul>

        <p className={styles.more}>
          <svg className={styles.info} viewBox="0 0 26 26" aria-hidden="true" focusable="false">
            <circle cx="13" cy="13" r="11.8" />
            <path d="M13 11.8V18.6M13 7.6V7.7" />
          </svg>
          <span>
            {more.before}
            <span className="phrase">
              <a href={more.href} className={styles.moreLink}>
                {more.link}
                <svg viewBox="0 0 10 16" aria-hidden="true" focusable="false">
                  <path d="M1.8 1.8L8 8L1.8 14.2" />
                </svg>
              </a>
              {more.after}
            </span>
          </span>
        </p>
      </div>
    </section>
  );
}

/* The terms' line icons, drawn on a 42-unit grid (one unit is one design px). */
function TermIcon({ glyph }: { glyph: AssuranceGlyph }) {
  return (
    <svg
      className="m-draw"
      viewBox="0 0 42 42"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {TERM_GLYPHS[glyph]}
    </svg>
  );
}

const TERM_GLYPHS: Record<AssuranceGlyph, ReactNode> = {
  // 最低契約期間と解約: a calendar.
  calendar: (
    <>
      <rect pathLength="1" x="3" y="7" width="36" height="32" rx="4" />
      <path pathLength="1" d="M3 16.6H39M12 2.6V10.4M30 2.6V10.4" />
      <path pathLength="1" d="M11.6 24.2H14M20 24.2H22.4M28.4 24.2H30.6M11.6 31.2H14M20 31.2H22.4" />
    </>
  ),
  // ドメインの名義: a globe.
  globe: (
    <>
      <circle pathLength="1" cx="21" cy="21" r="18.6" />
      <path pathLength="1" d="M2.4 21H39.6" />
      <ellipse pathLength="1" cx="21" cy="21" rx="8.6" ry="18.6" />
    </>
  ),
  // 解約後のホームページ: a folder.
  handover: <path pathLength="1" d="M2.6 9.4A4 4 0 0 1 6.6 5.4H14.6L20.2 11.2H35.4A4 4 0 0 1 39.4 15.2V32.6A4 4 0 0 1 35.4 36.6H6.6A4 4 0 0 1 2.6 32.6Z" />,
  // 料金の改定: a bell (advance notice).
  notice: (
    <>
      <path pathLength="1" d="M21 1.8V4.6" />
      <path pathLength="1" d="M21 4.6C13.6 4.6 9 10 9 17V25.6L4.4 32.6H37.6L33 25.6V17C33 10 28.4 4.6 21 4.6Z" />
      <path pathLength="1" d="M15.6 37.4C16.8 39.4 18.6 40.4 21 40.4C23.4 40.4 25.2 39.4 26.4 37.4" />
    </>
  ),
  // ご契約の形態: a contract and a pen.
  contract: (
    <>
      <path pathLength="1" d="M31.4 13.6V7.4A3.6 3.6 0 0 0 27.8 3.8H6.2A3.6 3.6 0 0 0 2.6 7.4V34.6A3.6 3.6 0 0 0 6.2 38.2H20" />
      <path pathLength="1" d="M10 13.4H23.6M10 20.2H22M10 27H16" strokeWidth="3" />
      <path pathLength="1" d="M25.6 38.6L26.8 31.4L36.2 20.6A3.1 3.1 0 0 1 40.8 24.6L31.8 35.6Z" strokeWidth="3" />
    </>
  ),
  // 月額料金で対応する範囲: arrows going round (updates).
  update: (
    <>
      <path pathLength="1" d="M2.8 19.6A18.4 18.4 0 0 1 35.6 10" />
      <path pathLength="1" d="M37.8 3V12.4H28.2" />
      <path pathLength="1" d="M39.2 22.4A18.4 18.4 0 0 1 6.4 32" />
      <path pathLength="1" d="M4.2 39V29.6H13.8" />
    </>
  ),
};

/** The pale blue curve in each card's lower right corner. */
function CardWave() {
  const id = useId();
  return (
    <svg className={styles.wave} viewBox="0 0 132 74" aria-hidden="true" focusable="false">
      <linearGradient id={id} x1="126" y1="0" x2="84" y2="74" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#c6e3f9" />
        <stop offset="1" stopColor="#edf6fd" stopOpacity="0.4" />
      </linearGradient>
      <path fill={`url(#${id})`} d="M0 74C46 52 78 18 132 0V74Z" />
    </svg>
  );
}
