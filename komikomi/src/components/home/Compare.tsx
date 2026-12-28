import { type CSSProperties, type ReactNode, useId } from "react";
import { Appear } from "@/components/ui/Appear";
import { Logo } from "@/components/ui/Logo";
import { Phrases } from "@/components/ui/Phrases";
import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { compare, compareHeading, type CompareGlyph } from "@/content/home";
import { plain } from "@/content/markers";
import styles from "./Compare.module.css";

/*
 * COMPARE (ほかの方法との比較): KOMIKOMI next to the usual alternatives
 * (redesign, December 2026). A light blue table: the criteria on a pale blue
 * card at the left, the alternatives in white cells, and KOMIKOMI's column
 * as a blue-framed card that stands a little taller than the table.
 * Sizes follow the 1536px-wide design and scale with the section's width;
 * smaller screens get a compact table; on phones each criterion lies as a
 * strip over its row (see the CSS module). It stays a real <table> throughout.
 */
export function Compare() {
  const ours = compare.columns.length - 1;

  return (
    <section id="compare" className={`${frame.section} ${styles.section}`} aria-labelledby="compare-heading">
      <div className={styles.inner}>
        <SectionTitle id="compare-heading" title={compareHeading} lead={compare.leadLines} />

        <Appear className={`${styles.tableWrap} m-rise`}>
          {/* KOMIKOMI's card: its pale ground under the table, its blue frame and shadow over it. */}
          <span className={styles.oursBack} aria-hidden="true" />
          <table className={styles.table} aria-labelledby="compare-heading">
            <colgroup>
              <col className={styles.colCriteria} />
              <col className={styles.colOther} />
              <col className={styles.colOther2} />
              <col className={styles.colOurs} />
            </colgroup>
            <thead>
              <tr>
                <td className={styles.corner} />
                {compare.columns.map((column, index) =>
                  index === ours ? (
                    <th key={column.name} scope="col" className={styles.oursHead}>
                      <Logo className={styles.brand} alt={column.name} sizes="240px" />
                    </th>
                  ) : (
                    <th key={column.name} scope="col" className={styles.otherHead}>
                      <span className={styles.colHeadInner}>
                        {column.glyph && <CompareIcon glyph={column.glyph} className={styles.colIcon} />}
                        <span className={styles.colName}>
                          <Phrases text={column.name} />
                        </span>
                      </span>
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {compare.rows.map((row, rowIndex) => (
                <tr key={row.label} style={{ "--i": rowIndex } as CSSProperties}>
                  <th scope="row" className={styles.rowHead}>
                    <span className={styles.rowHeadInner}>
                      <CompareIcon glyph={row.glyph} className={styles.rowIcon} />
                      {/*
                        A long criterion is set smaller, as in the design, to stay on one
                        line. Where it has to wrap (tablets), it wraps after 「・」 only.
                      */}
                      <span className={row.label.length > 8 ? `${styles.rowLabel} ${styles.rowLabelLong}` : styles.rowLabel}>
                        {row.label.split(/(?<=・)/).map((phrase) => (
                          <span key={phrase} className={styles.phrase}>
                            {phrase}
                          </span>
                        ))}
                      </span>
                    </span>
                  </th>
                  {row.lines.map((lines, index) =>
                    index === ours ? (
                      <td key={compare.columns[index].name} className={styles.oursCell}>
                        <span className={styles.oursInner}>
                          <CheckMark />
                          <span className={`${styles.value} m-rise`}>
                            <OursValue text={lines.join("")} />
                          </span>
                        </span>
                      </td>
                    ) : (
                      <td key={compare.columns[index].name} className={styles.otherCell}>
                        <span className={styles.cellText}>
                          {lines.map((line) => (
                            <span key={line} className={styles.cellLine}>
                              <Phrases text={line} />
                            </span>
                          ))}
                        </span>
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <span className={`${styles.oursFrame} m-fade`} aria-hidden="true" />
        </Appear>

        <div className={styles.notes}>
          {compare.notes.map((note) => (
            <p key={note} className={styles.note}>
              <Phrases text={plain(note)} />
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/** KOMIKOMI's value; a trailing ※ (it refers to the first note) is set small and raised. */
function OursValue({ text }: { text: string }) {
  if (!text.endsWith("※")) return <Phrases text={text} />;
  return (
    <>
      <Phrases text={text.slice(0, -1)} />
      <span className={styles.noteMark}>※</span>
    </>
  );
}

/** A blue disc with a white tick, before each of KOMIKOMI's values. */
function CheckMark() {
  const id = useId();
  return (
    <svg className={`${styles.check} m-pop`} viewBox="0 0 38 38" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="6" y1="3" x2="32" y2="35" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#55b1e8" />
          <stop offset="1" stopColor="#1c93d8" />
        </linearGradient>
      </defs>
      <circle cx="19" cy="19" r="19" fill={`url(#${id})`} />
      <path
        d="m11.4 19.6 5.1 5 10.3-10.6"
        fill="none"
        stroke="#fff"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type Glyph = { viewBox: string; draw: (paint: string) => ReactNode };

/**
 * The table's blue line icons: the two alternatives at the head of their
 * columns (56 × 52 and 52 × 44 grids) and the criteria (56 × 48 grid).
 */
const GLYPHS: Record<CompareGlyph, Glyph> = {
  // An office building with a low wing on its left.
  company: {
    viewBox: "0 0 56 52",
    draw: (paint) => (
      <>
        <path d="M3.1 48.4h49.8" />
        <path d="M16.5 48.4V6.6a3 3 0 0 1 3-3H38a3 3 0 0 1 3 3v41.8" />
        <path d="M16.5 21.2h-5a2.2 2.2 0 0 0-2.2 2.2v25" />
        <path d="M25.4 48.4v-8.6h6.8v8.6" strokeWidth="2.8" />
        <g fill={paint} stroke="none">
          {[10, 18, 26].map((y) => (
            <g key={y}>
              <rect x="23.4" y={y} width="4.8" height="4" rx="0.6" />
              <rect x="30.4" y={y} width="4.8" height="4" rx="0.6" />
            </g>
          ))}
        </g>
      </>
    ),
  },
  // Three people: one in front, two behind.
  staff: {
    viewBox: "0 0 52 44",
    draw: () => (
      <>
        <circle cx="26" cy="11.5" r="7.9" />
        <path d="M13 40.4V37a13 11.5 0 0 1 26 0v3.4Z" />
        <path d="M16.3 19.4a5.8 5.8 0 1 1 .7-8.2" />
        <path d="M35.7 19.4a5.8 5.8 0 1 0-.7-8.2" />
        <path d="M10.6 25.3C6.4 26.6 3.6 30.4 3.6 35v5.4H10" />
        <path d="M41.4 25.3c4.2 1.3 7 5.1 7 9.7v5.4H42" />
      </>
    ),
  },
  // A stack of coins.
  coins: {
    viewBox: "0 0 56 48",
    draw: () => (
      <>
        <ellipse cx="28" cy="11.6" rx="19.9" ry="6" />
        <path d="M8.1 11.6v24.8a19.9 6 0 0 0 39.8 0V11.6" />
        <path d="M8.1 19.9a19.9 6 0 0 0 39.8 0M8.1 28.1a19.9 6 0 0 0 39.8 0" />
      </>
    ),
  },
  // A calendar page.
  calendar: {
    viewBox: "0 0 56 48",
    draw: (paint) => (
      <>
        <rect x="7.6" y="8" width="40.8" height="35.9" rx="5.2" />
        <path d="M17.4 4.1v7.4M38.6 4.1v7.4M7.6 16.6h40.8" />
        <g fill={paint} stroke="none">
          {[23, 31].map((y) =>
            [16, 25.4, 34.8].map((x) => <rect key={`${x}-${y}`} x={x} y={y} width="5.2" height="4.2" rx="0.6" />),
          )}
        </g>
      </>
    ),
  },
  // A screwdriver and a wrench, crossed.
  tools: {
    viewBox: "0 0 56 48",
    draw: (paint) => (
      <>
        <g transform="rotate(-45 28 24)">
          <rect x="25" y="-2.6" width="6" height="22.6" rx="3" />
          <rect x="23.3" y="25.2" width="9.4" height="25" rx="4.7" fill={paint} stroke="none" />
        </g>
        <g transform="rotate(45 28 24)">
          <path d="M32 0.6A6 6 0 1 1 24 0.6" strokeWidth="4.2" />
          <path d="M28 11.6v27.2" strokeWidth="5.2" />
          <circle cx="28" cy="44.6" r="4.2" />
        </g>
      </>
    ),
  },
  // A rack of three servers.
  server: {
    viewBox: "0 0 56 48",
    draw: (paint) => (
      <g stroke="none">
        {[5, 18.4, 31.8].map((y) => (
          <g key={y}>
            <rect x="5.5" y={y} width="45" height="11.2" rx="4.4" fill={paint} />
            <circle cx="12.4" cy={y + 5.6} r="1.9" fill="#fff" />
            <circle cx="18.2" cy={y + 5.6} r="1.9" fill="#fff" />
            <rect x="34.6" y={y + 3.9} width="10.6" height="3.4" rx="1.7" fill="#fff" />
          </g>
        ))}
      </g>
    ),
  },
  // A graduation cap.
  graduate: {
    viewBox: "0 0 56 48",
    draw: (paint) => (
      <>
        <path d="M28 6.6 52.9 16 28 25.4 3.1 16Z" />
        <path d="M14 20.8v11.6c0 3.9 6.3 7 14 7s14-3.1 14-7V20.8" />
        <path d="M49.2 17.4v12" strokeWidth="2.6" />
        <ellipse cx="49.2" cy="31.6" rx="2.3" ry="3.4" fill={paint} stroke="none" />
      </>
    ),
  },
};

function CompareIcon({ glyph, className }: { glyph: CompareGlyph; className: string }) {
  const id = useId();
  const paint = `url(#${id})`;
  const { viewBox, draw } = GLYPHS[glyph];
  const height = Number(viewBox.split(" ")[3]);
  return (
    <svg className={className} viewBox={viewBox} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2={height} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2a9fe0" />
          <stop offset="1" stopColor="#0b74b5" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={paint} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        {draw(paint)}
      </g>
    </svg>
  );
}
