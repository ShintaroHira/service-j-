import { useId, type CSSProperties, type ReactNode } from "react";
import { Appear } from "./Appear";
import styles from "./SectionTitle.module.css";

type SectionTitleProps = {
  id: string;
  /** The title. Strings in an array are phrases: a line breaks only between them. */
  title: string | readonly string[];
  /** The text under the title. An array: one line each on wide screens, running on elsewhere. */
  lead?: ReactNode | readonly string[];
  /** "hand": the FAQ's handwriting (its font has only the glyphs of that title). */
  look?: "plain" | "hand";
  /** h1 on the inner pages. */
  as?: "h1" | "h2";
  className?: string;
};

/**
 * The site's title: a coloured line over a brush stroke. When it scrolls into
 * view the words come out of a soft blur and the stroke is drawn under them. The colours can be set
 * by the section: --title-color, --title-brush, --title-lead.
 */
export function SectionTitle({ id, title, lead, look = "plain", as: Heading = "h2", className = "" }: SectionTitleProps) {
  const phrases = typeof title === "string" ? [title] : title;
  return (
    <Appear className={`${styles.head} ${className}`}>
      <Heading id={id} className={`${styles.title} ${look === "hand" ? styles.hand : ""}`}>
        {phrases.map((phrase, index) => (
          <span key={phrase} className={`${styles.phrase} m-soft`} style={{ "--i": index } as CSSProperties}>
            {phrase}
          </span>
        ))}
        <Brush />
      </Heading>
      {lead && (
        <p className={`${styles.lead} m-rise`}>
          {Array.isArray(lead)
            ? lead.map((line: string) => (
                <span key={line} className={styles.leadLine}>
                  {line}
                </span>
              ))
            : (lead as ReactNode)}
        </p>
      )}
    </Appear>
  );
}

/** A brush stroke: heavy at the left, easing to a round tip, with a slightly rough edge. */
function Brush() {
  const id = useId();
  return (
    <span className={`${styles.brush} m-wipe`} aria-hidden="true">
      <svg viewBox="0 0 567 40" preserveAspectRatio="none" focusable="false">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--title-brush, #8fd0f6)" />
            <stop offset="1" stopColor="var(--title-brush-end, #d6edfc)" />
          </linearGradient>
        </defs>
        <path fill={`url(#${id})`} d="M5 22.1Q8 20.6 14.9 18.4Q21.9 16.3 26.6 15.9Q31.4 15.4 36.4 15Q41.4 14.6 47.6 13.9Q53.8 13.3 61.6 12.9Q69.4 12.4 75.6 11.5Q81.8 10.5 87.6 10.4Q93.3 10.3 100.3 9.2Q107.2 8.1 113.9 8.2Q120.6 8.4 126.4 7.6Q132.2 6.8 137.8 5.9Q143.4 4.9 150.3 4.5Q157.1 4.1 162.8 3.9Q168.5 3.6 174.5 3.5Q180.5 3.3 187.4 3.2Q194.3 3.2 200.6 2.8Q207 2.3 213.3 2.1Q219.5 1.9 225.7 1.4Q231.9 0.9 238.9 1.2Q246 1.6 252 1.3Q258 0.9 263.5 0.5Q268.9 0 275.2 -0.2Q281.4 -0.4 288.3 -0.1Q295.3 0.1 301.7 0Q308 0 314.5 0.4Q320.9 0.8 325.7 0.3Q330.5 -0.1 338.2 0.2Q345.8 0.5 352.2 0.5Q358.5 0.6 363.4 0.9Q368.3 1.2 375.6 1.1Q382.8 1 388 1.2Q393.1 1.3 400.6 1.8Q408.1 2.3 413 2.1Q417.9 1.9 424 1.9Q430.1 2 437.3 2.4Q444.5 2.8 450.3 3.3Q456.2 3.9 462.1 4.7Q468.1 5.4 474.9 6Q481.7 6.6 488.5 7.1Q495.4 7.7 502.1 8.3Q508.8 8.9 515.8 10Q522.8 11.1 526.6 11.7Q530.4 12.3 538.9 13Q547.3 13.7 552.2 14.4Q557.1 15.2 561 16.8Q565 18.4 565.8 20.2Q566.6 22 564.8 23.9Q563 25.8 558 25.8Q553 25.8 546.4 25Q539.8 24.1 536.5 22.9Q533.1 21.7 528.6 20.8Q524.2 19.8 515.8 18.7Q507.4 17.6 502 17.5Q496.7 17.5 491 17Q485.3 16.6 479 16.1Q472.7 15.5 466.8 15.1Q460.9 14.7 453.6 14.7Q446.2 14.6 439.1 13.7Q432 12.9 426.9 13.1Q421.7 13.4 414.5 12.7Q407.2 12 401.7 12.4Q396.2 12.8 389.1 12.7Q382 12.5 376.8 12.2Q371.6 11.8 364.7 11.4Q357.8 10.9 351 11.5Q344.2 12.1 338.4 11.9Q332.5 11.7 326.4 11.8Q320.3 11.9 314.6 11.5Q309 11.2 302.2 11.6Q295.4 12 289.1 11.7Q282.7 11.5 277.2 12.1Q271.7 12.7 265.6 12.5Q259.4 12.2 253.6 12.4Q247.8 12.5 240.2 12.8Q232.6 13.1 227 13.3Q221.3 13.4 214.7 13.9Q208 14.5 202.4 14.7Q196.7 14.9 190.1 15.9Q183.5 16.8 178.2 17.1Q172.9 17.4 166.2 17.8Q159.5 18.2 152.4 18.3Q145.4 18.4 139 19.6Q132.6 20.8 127.2 21.5Q121.8 22.1 114.1 22.5Q106.4 23 100.5 23.8Q94.5 24.5 87.9 25.4Q81.3 26.3 75.1 26.7Q68.8 27 64.8 27.8Q60.7 28.7 52.6 29.6Q44.6 30.4 38.7 31.5Q32.8 32.5 28.2 32.9Q23.6 33.3 17.8 34.9Q12 36.6 7.5 36.8Q3 37 1.6 33.5Q0.2 30 1.1 26.8Q2 23.6 5 22.1Z" />
      </svg>
    </span>
  );
}
