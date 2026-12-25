import { type CSSProperties, type ReactNode } from "react";
import cityLeft from "@/assets/images/problem-city-left.svg";
import cityRight from "@/assets/images/problem-city-right.svg";
import team from "@/assets/images/problem-team.webp";
import { Appear } from "@/components/ui/Appear";
import { Img } from "@/components/ui/Img";
import { Rich } from "@/components/ui/Rich";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { problem, problemHeading, type ProblemItem } from "@/content/home";
import styles from "./Problem.module.css";

/*
 * 「よくあるお悩み」: four problem cards around a photo of three people, on a
 * pale sky with glass buildings in the lower corners (redesign, December
 * 2026). Sizes follow the 1920px-wide design and scale with the section's
 * width; below 1200px the cards and the photo stack (see the CSS module).
 */
export function Problem() {
  return (
    <section className={styles.section} aria-labelledby="problem-heading">
      <div className={styles.backdrop} aria-hidden="true">
        <Img src={cityLeft} alt="" className={styles.cityLeft} />
        <Img src={cityRight} alt="" className={styles.cityRight} />
      </div>
      <div className={styles.inner}>
        <SectionTitle id="problem-heading" title={problemHeading} lead={<Rich text={problem.intro} />} />
        <div className={styles.stage}>
          <Appear as="ul" className={styles.list}>
            {/* The left pair comes from the left, the right pair from the right. */}
            {problem.items.map((item, index) => (
              <li
                key={item.icon}
                className={`${styles.card} m-side`}
                style={{ "--i": index % 2, "--move": index < 2 ? "-30px" : "30px" } as CSSProperties}
              >
                <ProblemIcon name={item.icon} />
                <span className={styles.rule} aria-hidden="true" />
                <p className={styles.text}>
                  {item.lines.map((line, i) => (
                    <span key={i} className={styles.line}>
                      {line.map((part, j) =>
                        typeof part === "string" ? (
                          part
                        ) : (
                          <strong key={j} className={styles.em}>
                            {part.em}
                          </strong>
                        ),
                      )}
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </Appear>
          <Appear className={`${styles.people} m-rise`}>
            <Img
              src={team}
              alt=""
              sizes="(max-width: 540px) 100vw, (max-width: 1199px) 640px, 38vw"
              className={styles.peopleImage}
            />
          </Appear>
        </div>
      </div>
    </section>
  );
}

/** Gold line icons of the cards (drawn on a 48 × 48 grid in currentColor). */
function ProblemIcon({ name }: { name: ProblemItem["icon"] }) {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

const ICONS: Record<ProblemItem["icon"], ReactNode> = {
  // A browser window showing a picture.
  website: (
    <>
      <rect x="2" y="7" width="44" height="34" rx="3.5" />
      <path d="M2 14.5h44" />
      <path d="M7.4 10.8h.1M11.6 10.8h.1M15.8 10.8h.1" strokeWidth="2.8" />
      <path d="M10.5 34l7.5-7.5 4.5 4.5 8-8.6" />
      <path d="M34.6 24.2l5.4 9.8" />
      <circle cx="32.6" cy="20.6" r="2.5" />
    </>
  ),
  // A clock.
  clock: (
    <>
      <circle cx="24" cy="24" r="21" />
      <path d="M22.8 12v13l8 4.6" />
    </>
  ),
  // Stacked records.
  database: (
    <>
      <ellipse cx="24" cy="9" rx="17" ry="6" />
      <path d="M7 9v30c0 3.3 7.6 6 17 6s17-2.7 17-6v-30" />
      <path d="M7 19c0 3.3 7.6 6 17 6s17-2.7 17-6" />
      <path d="M7 29c0 3.3 7.6 6 17 6s17-2.7 17-6" />
    </>
  ),
  // Three people (wider than the grid, as in the design).
  team: (
    <>
      <circle cx="24" cy="14.5" r="7" />
      <path d="M9 41a15 15 0 0 1 30 0" />
      <path d="M11.65 12.91a5.3 5.3 0 1 0 0 9.18" />
      <path d="M36.35 12.91a5.3 5.3 0 1 1 0 9.18" />
      <path d="M-2 40a11 11 0 0 1 16.5 -9.53" />
      <path d="M50 40a11 11 0 0 0 -16.5 -9.53" />
    </>
  ),
};
