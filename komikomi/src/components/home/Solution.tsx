import { type CSSProperties, Fragment, useId } from "react";
import leaves from "@/assets/images/solution-leaves.webp";
import man from "@/assets/images/solution-man.webp";
import office from "@/assets/images/solution-office.webp";
import { Appear } from "@/components/ui/Appear";
import { Img } from "@/components/ui/Img";
import { Phrases } from "@/components/ui/Phrases";
import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { solution } from "@/content/home";
import styles from "./Solution.module.css";

/*
 * 「そのお悩み、KOMIKOMIにお任せください！」: the copy on a light panel and,
 * across a light blue diagonal, a man on the phone at his laptop in a dark office
 * (redesign, December 2026). Sizes follow the 1920px-wide design and scale
 * with the section's width; below 1200px the picture stands under the copy
 * (see the CSS module). The pictures are built by
 * scripts/build-solution-scene.mjs.
 */
export function Solution() {
  const { heading, closing } = solution;
  return (
    <section className={frame.section} aria-labelledby="solution-heading">
      <SectionTitle id="solution-heading" title={[heading.lead, `${heading.brand}${heading.particle}`, heading.accent]} />
      <Appear className={`${styles.panel} m-rise`}>
        <div className={styles.inner}>
          <div className={styles.copy}>
            <p className={styles.body}>
              {solution.bodyLines.map((line, index) => (
                <span key={line} className={`${styles.bodyLine} m-rise`} style={{ "--i": index } as CSSProperties}>
                  {line.split("・").map((part, i) => (
                    <Fragment key={i}>
                      {i > 0 && <span className={styles.halfWidth}>・</span>}
                      {part}
                    </Fragment>
                  ))}
                </span>
              ))}
            </p>
            <div className={`${styles.card} m-rise`}>
              <SolutionIcon />
              <span className={styles.divider} aria-hidden="true" />
              <p className={styles.closing}>
                <span className={styles.closingLine}>
                  <Phrases text={closing.reason} />
                </span>
                <span className={styles.closingLine}>
                  {closing.name.before}
                  <span className={styles.closingBrand}>{closing.name.brand}</span>
                  {closing.name.after}
                </span>
              </p>
            </div>
          </div>
        </div>
        <div className={`${styles.scene} m-side`} aria-hidden="true">
          <div className={styles.office}>
            <Img
              src={office}
              alt=""
              sizes="(max-width: 880px) 124vw, (max-width: 1199px) 1088px, min(1360px, 71vw)"
              className={styles.officeImage}
            />
          </div>
          <svg className={`${styles.line} m-draw`} viewBox="0 0 1920 819" preserveAspectRatio="none" focusable="false">
            <defs>
              <linearGradient id="solution-line" x1="0" y1="0" x2="0" y2="819" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#6cbff0" />
                <stop offset="0.3" stopColor="#87ccf4" />
                <stop offset="0.55" stopColor="#4fb0ea" />
                <stop offset="0.85" stopColor="#a3d8f7" />
                <stop offset="1" stopColor="#c5e7fb" />
              </linearGradient>
            </defs>
            {/* The light panel's edge: straight, bending left at the bottom (see lineX in the build script). */}
            <path d="M1204.2 -4 L870.44 770 Q859.87 794.5 821.31 819 L804 830" stroke="url(#solution-line)" pathLength="1" />
          </svg>
          <div className={styles.man}>
            <Img src={man} alt="" sizes="(max-width: 880px) 100vw, (max-width: 1199px) 873px, min(1091px, 57vw)" className={styles.manImage} />
          </div>
          <Img src={leaves} alt="" sizes="(max-width: 880px) 24vw, (max-width: 1199px) 208px, min(260px, 14vw)" className={styles.leaves} />
        </div>
      </Appear>
    </section>
  );
}

/** A monitor with light blue sync arrows. */
function SolutionIcon() {
  const mask = useId();
  return (
    <svg className={styles.icon} viewBox="0 0 92 76" fill="none" aria-hidden="true" focusable="false">
      <mask id={mask}>
        <rect width="92" height="76" fill="#fff" />
        <circle cx="74" cy="29.5" r="21.5" fill="#000" />
      </mask>
      <g className={styles.iconNavy}>
        <rect x="2.75" y="2.75" width="86.5" height="53" rx="5" strokeWidth="5.5" stroke="currentColor" mask={`url(#${mask})`} />
        <path d="M39.5 56h13v12h-13z" fill="currentColor" />
        <rect x="21.5" y="67.5" width="49" height="8" rx="2.5" fill="currentColor" />
      </g>
      <g className={styles.iconSync} stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M59.9 24.4A15 15 0 0 1 87.6 23.2M88.6 17.3l-1 5.9-5.2-3" />
        <path d="M59.9 24.4A15 15 0 0 1 87.6 23.2M88.6 17.3l-1 5.9-5.2-3" transform="rotate(180 74 29.5)" />
      </g>
    </svg>
  );
}
