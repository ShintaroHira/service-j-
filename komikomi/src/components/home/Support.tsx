import { type CSSProperties, Fragment, type ReactNode, useId } from "react";
import { Appear } from "@/components/ui/Appear";
import { Img } from "@/components/ui/Img";
import { Ribbons } from "@/components/ui/Ribbons";
import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { support, supportHeading, type SupportGlyph } from "@/content/home";
import styles from "./Support.module.css";

/*
 * SUPPORT (サポート内容): six service cards on pale blue ribbons (redesign,
 * December 2026). Each card has a blue number tab, a line icon in a pale
 * circle, the title with a light blue rule, the text, and a picture on its right.
 * Sizes follow the design and scale with the page's column;
 * below 1280px the cards stand in two columns, then one (see the CSS module).
 * The pictures are built by scripts/build-support-art.mjs.
 */
export function Support() {
  return (
    <section id="support" className={`${frame.sheet} ${styles.section}`} aria-labelledby="support-heading">
      <div className={styles.backdrop} aria-hidden="true">
        <Ribbons className={styles.ribbonsTop} />
        <Ribbons className={styles.ribbonsBottom} />
      </div>
      <div className={styles.inner}>
        <SectionTitle id="support-heading" title={supportHeading} lead={support.intro} />
        {/* role="list": Safari drops the list's semantics when its markers are hidden. */}
        <ul className={styles.list} role="list">
          {support.items.map((item, index) => (
            <Appear as="li" key={item.number} className={`${styles.card} m-rise`} style={{ "--i": index % 3 } as CSSProperties}>
              <div className={styles.media} aria-hidden="true">
                <Img
                  src={item.art}
                  alt=""
                  sizes="(max-width: 539px) 300px, (max-width: 1279px) 330px, 260px"
                  className={`${styles.art} m-side`}
                />
              </div>
              <span className={styles.tab} aria-hidden="true">
                <span className={styles.number}>{item.number}</span>
              </span>
              <span className={`${styles.iconCircle} m-pop`} aria-hidden="true">
                <SupportIcon glyph={item.glyph} />
              </span>
              <div className={styles.cardHead}>
                <h3 className={styles.cardTitle}>
                  {item.title.map((line) => (
                    <span key={line} className={styles.cardTitleLine}>
                      {line.split("・").map((part, i) => (
                        <Fragment key={i}>
                          {i > 0 && (
                            <>
                              <span className={styles.halfWidth}>・</span>
                              <wbr />
                            </>
                          )}
                          {part}
                        </Fragment>
                      ))}
                    </span>
                  ))}
                </h3>
              </div>
              <p className={styles.cardBody}>
                {item.bodyLines.map((line) => (
                  <span key={line} className={styles.bodyLine}>
                    {line}
                  </span>
                ))}
              </p>
            </Appear>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The cards' line icons, drawn on a 48 × 48 grid. `paint` is the icon's blue. */
const GLYPHS: Record<SupportGlyph, (paint: string) => ReactNode> = {
  // A monitor.
  website: (paint) => (
    <>
      <rect x="6.1" y="8.2" width="35.8" height="23.8" rx="3.4" fill="#eef6fd" />
      <path d="M21 33.6h6v4.2h-6z" fill={paint} stroke="none" />
      <rect x="13.5" y="37.7" width="21" height="3.8" rx="1.9" fill={paint} stroke="none" />
    </>
  ),
  // A pencil over the corner of a page.
  update: (paint) => (
    <>
      <g transform="translate(5.5 39.5) rotate(-45)">
        <path d="M0 0 9.5-4.75H39a3 3 0 0 1 3 3v3.5a3 3 0 0 1-3 3H9.5Z" />
        <path d="M9.5-4.75v9.5M34-4.75v9.5" />
        <path d="M0 0 3.6-1.8v3.6Z" fill={paint} stroke="none" />
      </g>
      <path d="M27.5 43.5H41V30" />
    </>
  ),
  // A notepad with rings and lines of text.
  posting: () => (
    <>
      <rect x="7.35" y="12.1" width="33.3" height="28.8" rx="3.5" />
      <path d="M15.5 7.2V13M24 7.2V13M32.5 7.2V13" />
      <path d="M8 18.6h32" strokeWidth="2.6" />
      <path d="M13.8 25h20.4M13.8 30.8h13.8M13.8 36.6h7.6" strokeWidth="3.4" />
    </>
  ),
  // A rack of three servers.
  server: (paint) => (
    <g stroke="none">
      {[4, 17.9, 31.7].map((y) => (
        <g key={y}>
          <rect x="4.75" y={y} width="38.5" height="12.3" rx="3" fill={paint} />
          <circle cx="10.5" cy={y + 6.15} r="1.7" fill="#fff" />
          <circle cx="33.4" cy={y + 6.15} r="1.7" fill="#fff" />
          <circle cx="38" cy={y + 6.15} r="1.7" fill="#fff" />
        </g>
      ))}
    </g>
  ),
  // A shield with a tick.
  security: () => (
    <>
      <path d="M24 3.4 41.6 9.4v13c0 11-7.2 19-17.6 23.2C13.6 41.4 6.4 33.4 6.4 22.4v-13Z" />
      <path d="m16 24.4 6.2 6.2 11-11.2" strokeWidth="4" />
    </>
  ),
  // A speech bubble.
  chat: (paint) => (
    <>
      <path d="M12.4 6.4h23.2a9 9 0 0 1 9 9v9.4a9 9 0 0 1-9 9H35l4.2 6.4-10-6.4H12.4a9 9 0 0 1-9-9v-9.4a9 9 0 0 1 9-9Z" />
      <g fill={paint} stroke="none">
        <circle cx="15.2" cy="20.1" r="2.6" />
        <circle cx="24" cy="20.1" r="2.6" />
        <circle cx="32.8" cy="20.1" r="2.6" />
      </g>
    </>
  ),
};

function SupportIcon({ glyph }: { glyph: SupportGlyph }) {
  const id = useId();
  const paint = `url(#${id})`;
  return (
    <svg className={styles.icon} viewBox="0 0 48 48" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="4" x2="0" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#349ade" />
          <stop offset="1" stopColor="#0476ad" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={paint} strokeWidth="3.7" strokeLinecap="round" strokeLinejoin="round">
        {GLYPHS[glyph](paint)}
      </g>
    </svg>
  );
}
