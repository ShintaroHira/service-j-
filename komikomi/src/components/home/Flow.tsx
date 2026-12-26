import type { CSSProperties, ReactNode } from "react";
import { Appear } from "@/components/ui/Appear";
import { Rich } from "@/components/ui/Rich";
import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { flow, type FlowGlyph } from "@/content/home";
import { plain } from "@/content/markers";
import styles from "./Flow.module.css";

/** The disc's centre over each step, in px from the top of its leg: on the wave of <Stream>. */
const HEIGHTS = [
  [134, 87, 116],
  [100, 129, 82],
];

/**
 * FLOW (ご利用の流れ): the six steps ride on a stream that crosses the whole
 * window, three up to the contract and three after it. On phones they stand
 * along a line instead (see the CSS module).
 */
export function Flow() {
  return (
    <section id="flow" className={`${frame.section} ${styles.section}`} aria-labelledby="flow-heading">
      <SectionTitle id="flow-heading" title={flow.heading.lead + flow.heading.accent} lead={flow.lead.join("")} />
      <div className={styles.legs}>
        {flow.legs.map((leg, index) => {
          const from = index * 3;
          const labelId = `flow-leg-${index + 1}`;
          return (
            <div key={leg} className={styles.leg}>
              <Stream turned={index === 1} />
              <Appear>
                <p id={labelId} className={`${styles.label} m-rise`}>
                  {leg}
                </p>
              </Appear>
              {/* role="list": Safari drops the list's semantics when its markers are hidden. */}
              <ol className={styles.steps} role="list" start={from + 1} aria-labelledby={labelId}>
                {flow.steps.slice(from, from + 3).map((step, place) => (
                  <Appear
                    as="li"
                    key={step.number}
                    className={styles.step}
                    style={{ "--i": place, "--y": `${HEIGHTS[index][place]}px` } as CSSProperties}
                  >
                    <span className={`${styles.disc} m-pop`}>
                      <StepIcon glyph={step.glyph} />
                    </span>
                    <div className={`${styles.text} m-rise`}>
                      <p className={styles.number}>{step.number}</p>
                      <h3 className={styles.stepTitle}>{step.title}</h3>
                      <p className={styles.body}>
                        {step.lines.map((line) => (
                          <Rich key={plain(line)} text={hold(line)} />
                        ))}
                      </p>
                    </div>
                  </Appear>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** 「約2ヶ月」 and 「月額9,800円」 stay in one piece (a word joiner before the number). */
function hold(text: string) {
  return text.replace(/(約|月額)(?=\d)/g, "$1\u2060");
}

/** A wave from left to right (or back): a crest or a trough every `half`, `count` of them. */
function swell(start: number, half: number, count: number, [a, b]: readonly [number, number], back = false) {
  const points = Array.from({ length: count }, (_, k) => [start + k * half, k % 2 ? b : a]);
  if (back) points.reverse();
  const [first, ...rest] = points;
  const bend = (back ? -half : half) / 2;
  let [x, y] = first;
  return (
    `${back ? "L" : "M"}${x} ${y}` +
    rest
      .map(([toX, toY]) => {
        const curve = `C${x + bend} ${y} ${toX - bend} ${toY} ${toX} ${toY}`;
        [x, y] = [toX, toY];
        return curve;
      })
      .join("")
  );
}

/** Two ribbons that cross (one with a light along its edge), and the line the steps ride on. Drawn far beyond the column, for wide windows. */
const RIM = swell(-1900, 460, 11, [158, 62]);
const RIBBON_A = `${RIM}${swell(-1810, 520, 10, [96, 186], true)}Z`;
const RIBBON_B = `${swell(-2040, 540, 10, [84, 148])}${swell(-1830, 470, 11, [170, 104], true)}Z`;
const LINE = swell(-1940, 500, 10, [134, 82]);

/** `turned`: the second leg's stream, moved on along its wave and deeper in colour. */
function Stream({ turned }: { turned: boolean }) {
  const id = turned ? "flow-stream-2" : "flow-stream-1";
  return (
    <Appear className={`${styles.stream} m-wipe`} aria-hidden="true">
      <svg viewBox="0 0 1160 230" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="-140" y1="0" x2="1300" y2="0">
            <stop offset="0" stopColor={turned ? "#7cc8f3" : "#a9dbf8"} />
            <stop offset="1" stopColor={turned ? "#0b74b5" : "#3ba3e2"} />
          </linearGradient>
        </defs>
        <g transform={turned ? "translate(420 0)" : undefined}>
          <path fill="url(#scenery-veil)" d={RIBBON_B} />
          <path fill="url(#scenery-wave)" d={RIBBON_A} />
          <path className={styles.rim} d={RIM} />
        </g>
        <path className={styles.line} stroke={`url(#${id})`} d={LINE} transform={turned ? "translate(300 0)" : undefined} />
      </svg>
    </Appear>
  );
}

/* The steps' line icons, drawn on a 72-unit grid. */
function StepIcon({ glyph }: { glyph: FlowGlyph }) {
  return (
    <svg
      className="m-draw"
      viewBox="0 0 72 72"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {STEP_GLYPHS[glyph]}
    </svg>
  );
}

/** The light blue inside the icons. */
const TINT = "#cfeafc";

const STEP_GLYPHS: Record<FlowGlyph, ReactNode> = {
  mail: (
    <>
      <rect pathLength="1" x="6" y="15.5" width="60" height="41" rx="4" fill={TINT} />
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
      <path d="M28 41H44V57.8H28Z" fill={TINT} stroke="none" />
      <path pathLength="1" d="M28 41H44M31.6 41V57.8M40.4 41V57.8" />
    </>
  ),
  checklist: (
    <>
      <path pathLength="1" d="M26 7H13.4A4 4 0 0 0 9.4 11V64A4 4 0 0 0 13.4 68H58.6A4 4 0 0 0 62.6 64V11A4 4 0 0 0 58.6 7H46" fill={TINT} />
      <rect pathLength="1" x="25.6" y="4.6" width="20.8" height="7" rx="2" fill="currentColor" />
      <path pathLength="1" d="M23.6 30.8L27.2 34.2L33.4 27.6M39 30.8H49.4M23.6 47.4L27.2 50.8L33.4 44.2M39 47.4H49.4" strokeWidth="3.2" />
    </>
  ),
  laptop: (
    <>
      <rect pathLength="1" x="8.6" y="11" width="54.8" height="35.8" rx="3.6" fill={TINT} />
      <path pathLength="1" d="M9.8 50.4H62.2L68.6 59.2H3.4Z" />
      <path pathLength="1" d="M28 57.4L28.6 55.2M44.8 57.4L43.8 55.2" strokeWidth="1.6" />
    </>
  ),
  launch: (
    <>
      <path d="M6 23.2H66V40.4L48 38L50.8 58.4H10A4 4 0 0 1 6 54.4Z" fill={TINT} stroke="none" />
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
