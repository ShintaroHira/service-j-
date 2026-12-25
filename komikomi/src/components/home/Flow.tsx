import type { ReactNode } from "react";
import building from "@/assets/images/flow-building.webp";
import { Appear } from "@/components/ui/Appear";
import { Img } from "@/components/ui/Img";
import { Rich } from "@/components/ui/Rich";
import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { flow, type FlowGlyph } from "@/content/home";
import { plain } from "@/content/markers";
import styles from "./Flow.module.css";

/*
 * FLOW (ご利用の流れ): a photograph at the left and the six steps along a line
 * at the right (redesign, December 2026). Below 1200px the steps stand alone
 * (see the CSS module).
 */
export function Flow() {
  return (
    <section id="flow" className={`${frame.sheet} ${frame.flip} ${styles.section}`} aria-labelledby="flow-heading">
      <div className={styles.inner}>
        <Appear className={`${styles.art} m-wipe`} aria-hidden="true">
          <span className={styles.shade} />
          <div className={styles.photoBox}>
            <Img src={building} alt="" sizes="(min-width: 1200px) 360px, 1px" className={`${styles.photo} m-settle`} />
          </div>
        </Appear>

        <SectionTitle id="flow-heading" title={flow.heading.lead + flow.heading.accent} lead={flow.lead.join("")} />

        {/* role="list": Safari drops the list's semantics when its markers are hidden. */}
        <ol className={styles.steps} role="list">
          {flow.steps.map((step) => (
            <Appear as="li" key={step.number} className={styles.step}>
              <span className={`${styles.dot} m-pop`} aria-hidden="true" />
              <p className={`${styles.number} m-rise`}>
                <span className={styles.stepWord}>STEP</span> <span className={styles.digits}>{step.number}</span>
              </p>
              <span className={`${styles.tile} m-rise`}>
                <StepIcon glyph={step.glyph} />
              </span>
              <div className={`${styles.text} m-rise`}>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.body}>
                  {step.lines.map((line) => (
                    <span key={plain(line)} className={styles.bodyLine}>
                      <Rich text={line} />
                    </span>
                  ))}
                </p>
              </div>
            </Appear>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* The steps' line icons, drawn on a 72-unit grid (one unit is one design px). */
function StepIcon({ glyph }: { glyph: FlowGlyph }) {
  return (
    <svg
      className="m-draw"
      viewBox="0 0 72 72"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {STEP_GLYPHS[glyph]}
    </svg>
  );
}

const STEP_GLYPHS: Record<FlowGlyph, ReactNode> = {
  mail: (
    <>
      <rect pathLength="1" x="6" y="15.5" width="60" height="41" rx="4" />
      <path pathLength="1" d="M8 18L36 40L64 18" />
    </>
  ),
  meeting: (
    <>
      <circle pathLength="1" cx="13" cy="17" r="5.6" fill="currentColor" fillOpacity="0.6" />
      <circle pathLength="1" cx="59" cy="17" r="5.6" fill="currentColor" fillOpacity="0.6" />
      <path pathLength="1" d="M17.6 44.8V36.4C17.6 33 15.6 30.6 12 30.6C7.4 30.6 4.6 33.4 4.6 38V46.6C4.6 50.4 6.8 52.6 10.6 52.6H21V57.8" />
      <path pathLength="1" d="M17.6 44.4H23" />
      <path pathLength="1" d="M54.4 44.8V36.4C54.4 33 56.4 30.6 60 30.6C64.6 30.6 67.4 33.4 67.4 38V46.6C67.4 50.4 65.2 52.6 61.4 52.6H51V57.8" />
      <path pathLength="1" d="M54.4 44.4H49" />
      <path pathLength="1" d="M28 41H44M31.6 41V57.8M40.4 41V57.8" />
    </>
  ),
  checklist: (
    <>
      <path pathLength="1" d="M26 7H13.4A4 4 0 0 0 9.4 11V64A4 4 0 0 0 13.4 68H58.6A4 4 0 0 0 62.6 64V11A4 4 0 0 0 58.6 7H46" />
      <rect pathLength="1" x="25.6" y="4.6" width="20.8" height="7" rx="2" fill="currentColor" />
      <path pathLength="1" d="M23.6 30.8L27.2 34.2L33.4 27.6M39 30.8H49.4M23.6 47.4L27.2 50.8L33.4 44.2M39 47.4H49.4" strokeWidth="3.2" />
    </>
  ),
  laptop: (
    <>
      <rect pathLength="1" x="8.6" y="11" width="54.8" height="35.8" rx="3.6" />
      <path pathLength="1" d="M9.8 50.4H62.2L68.6 59.2H3.4Z" />
      <path pathLength="1" d="M28 57.4L28.6 55.2M44.8 57.4L43.8 55.2" strokeWidth="1.6" />
    </>
  ),
  launch: (
    <>
      <path pathLength="1" d="M44 58.4H10A4 4 0 0 1 6 54.4V15.2A4 4 0 0 1 10 11.2H62A4 4 0 0 1 66 15.2V40.4" />
      <path pathLength="1" d="M6 23.2H66" strokeWidth="3" />
      <path pathLength="1" d="M13.4 17.2H13.5M19.4 17.2H19.5M25.4 17.2H25.5" />
      <path pathLength="1" d="M48 38L52.6 62.4L57.6 55.8L62.8 63L68.6 58.6L63.4 51.8L71 48.4Z" fill="currentColor" strokeWidth="1" />
    </>
  ),
  headset: (
    <>
      <path pathLength="1" d="M9.4 33.6V31.4C9.4 16.6 21 6 36 6C51 6 62.6 16.6 62.6 31.4V33.6" />
      <rect pathLength="1" x="4" y="33.6" width="10.6" height="15.4" rx="3.6" fill="currentColor" />
      <rect pathLength="1" x="57.4" y="33.6" width="10.6" height="15.4" rx="3.6" fill="currentColor" />
      <path pathLength="1" d="M9.8 37.2V45.6M64.6 37.2V45.6" stroke="#b4e0fa" strokeWidth="1.8" />
      <path pathLength="1" d="M61.4 50C61.4 57.6 56 62.4 48 62.4H44" />
      <rect pathLength="1" x="33.4" y="59.4" width="10.8" height="6" rx="3" fill="currentColor" />
    </>
  ),
};
