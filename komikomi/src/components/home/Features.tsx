import { useId, type CSSProperties, type ReactNode } from "react";
import { Appear } from "@/components/ui/Appear";
import { Img } from "@/components/ui/Img";
import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { features, featuresHeading, type FeatureGlyph } from "@/content/home";
import styles from "./Features.module.css";

/*
 * FEATURE (サービスの特徴): the three strengths of the service (redesign,
 * December 2026). White cards on the page, each with its photo behind a
 * slanted edge and a thin aqua band; the photo alternates sides, the slant
 * keeps one direction. Sizes follow the 1199px-wide design and scale with
 * the section's width; tablets get fixed sizes and phones one column, the
 * photo on top (see the CSS module).
 */

/** Where each photo is anchored in its frame (object-position). */
const PHOTO_FOCUS: Record<string, string> = {
  "01": "42% 38%",
  "02": "50% 50%",
  "03": "55% 40%",
};

export function Features() {
  return (
    <section id="feature" className={`${frame.section} ${styles.section}`} aria-labelledby="feature-heading">
      <div className={styles.inner}>
        <SectionTitle id="feature-heading" title={featuresHeading} lead={features.lead} />

        {/* role="list": Safari drops the list's semantics when its markers are hidden. */}
        <ol className={styles.list} role="list">
          {features.items.map((item, index) => (
            <li key={item.number} className={styles.item}>
              <Appear
                className={`${styles.card} ${index % 2 === 1 ? styles.cardFlip : ""} m-rise`}
                style={{ "--side": index % 2 === 1 ? "-90px" : "90px" } as CSSProperties}
              >
                <div className={`${styles.media} m-side`} aria-hidden="true">
                  <div className={styles.photoBox}>
                    <Img
                      src={item.image}
                      alt=""
                      sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 720px, 600px"
                      className={`${styles.photo} m-settle`}
                      style={{ objectPosition: PHOTO_FOCUS[item.number] } as CSSProperties}
                    />
                  </div>
                </div>
                <span className={styles.wash} aria-hidden="true" />

                <div className={styles.content}>
                  {/* 「01 | POINT」: the list already numbers the items for assistive technology. */}
                  <p className={`${styles.point} m-rise`} aria-hidden="true">
                    <span className={styles.number}>{item.number}</span>
                    <span className={styles.pointRule} />
                    <span className={styles.pointWord}>POINT</span>
                  </p>
                  <span className={`${styles.disc} m-pop`} aria-hidden="true">
                    <FeatureIcon glyph={item.glyph} className={styles.icon} />
                  </span>
                  <h3 className={`${styles.cardTitle} m-rise`}>
                    {item.title.map((line) => (
                      <span key={line} className={styles.titleLine}>
                        {line}
                      </span>
                    ))}
                  </h3>
                  {/* The design's lines on wide screens; the text flows on smaller ones. */}
                  <p className={`${styles.text} m-rise`}>
                    {item.lines.map((line) => (
                      <span key={line} className={styles.textLine}>
                        {line}
                      </span>
                    ))}
                  </p>
                </div>
              </Appear>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/*
 * The section's line icons, drawn for this design on a 48-unit grid (one
 * unit is one design px) with a 3.3-unit line. Overlapping parts are filled with the disc's colour, so the
 * part in front hides the one behind it.
 */
function FeatureIcon({ glyph, className }: { glyph: FeatureGlyph; className: string }) {
  const id = useId();
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      stroke={`url(#${id})`}
      strokeWidth="3.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {/* Blue, a little darker towards the bottom. */}
      <linearGradient id={id} x1="0" y1="6" x2="0" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#1c93d8" />
        <stop offset="1" stopColor="#0b74b5" />
      </linearGradient>
      {GLYPHS[glyph]}
    </svg>
  );
}

/** Fills the parts that hide what is behind them, in the disc's colour. */
const HIDE = { fill: "var(--disc)" } as const;

/** A stack of coins: its top face at (cx, top), `count` coins of the given thickness. */
function coinStack(cx: number, top: number, rx: number, ry: number, count: number, thickness: number) {
  const bottom = top + (count - 1) * thickness;
  const rims = Array.from({ length: count - 1 }, (_, i) => top + (i + 1) * thickness);
  return (
    <g>
      {/* The stack's silhouette, in the disc's colour. */}
      <path d={`M${cx - rx} ${top}V${bottom}A${rx} ${ry} 0 0 0 ${cx + rx} ${bottom}V${top}Z`} style={HIDE} stroke="none" />
      <path d={`M${cx - rx} ${top}V${bottom}M${cx + rx} ${top}V${bottom}`} />
      {rims.map((y) => (
        <path key={y} d={`M${cx - rx} ${y}A${rx} ${ry} 0 0 0 ${cx + rx} ${y}`} />
      ))}
      <ellipse cx={cx} cy={top} rx={rx} ry={ry} style={HIDE} />
    </g>
  );
}

const GLYPHS: Record<FeatureGlyph, ReactNode> = {
  // 初期費用を抑えた定額制: two stacks of coins, the shorter one in front.
  coins: (
    <>
      {coinStack(30.5, 10, 12.3, 4.3, 4, 5.8)}
      {coinStack(15.5, 22.5, 12.3, 4.3, 3, 6.5)}
    </>
  ),
  // 更新＆保守サポート: a screwdriver under a wrench.
  tools: (
    <>
      <g transform="rotate(45 25 24)">
        <rect x="-2" y="21.2" width="11" height="5.6" rx="2.8" />
        <path d="M9 24H31" />
        <rect x="31.5" y="20.4" width="18.5" height="7.2" rx="1.8" />
      </g>
      <g transform="rotate(-45 25 24)">
        <path
          d="M33.1 21.15H1A2.85 2.85 0 0 0 1 26.85H33.1A8 8 0 0 0 48 27H42A3 3 0 0 1 42 21H48A8 8 0 0 0 33.1 21.15Z"
          style={HIDE}
        />
        <circle cx="4.5" cy="24" r="1.2" stroke="none" fill="#0b74b5" />
      </g>
    </>
  ),
  // 専任担当者の代わり: two people, one in front of the other.
  people: (
    <>
      <path d="M31.4 10.95A5.25 5.25 0 1 1 32.85 17.7" />
      <path d="M31.5 22.3H33A11.75 8.7 0 0 1 44.75 31V35.25H39.5" />
      <circle cx="18.5" cy="13.8" r="8" style={HIDE} />
      <path d="M3 38.75V33.5A15.5 9.7 0 0 1 34 33.5V38.75Z" style={HIDE} />
    </>
  ),
};
