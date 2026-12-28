import type { CSSProperties } from "react";
import stairs from "@/assets/images/flow-stairs.webp";
import { Appear } from "@/components/ui/Appear";
import { Img } from "@/components/ui/Img";
import { Phrases } from "@/components/ui/Phrases";
import { Rich } from "@/components/ui/Rich";
import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { flow } from "@/content/home";
import styles from "./Flow.module.css";

const order = (index: number) => ({ "--i": index }) as CSSProperties;

/**
 * FLOW (ご利用の流れ): a flight of six stairs with an object on each, and under
 * it, on one sheet, what the steps are called and what to expect (reply, time
 * to launch, monthly fee). Phones show each step beside its own object.
 */
export function Flow() {
  const [from, until, ...rest] = flow.lead;
  return (
    <section id="flow" className={`${frame.section} ${styles.section}`} aria-labelledby="flow-heading">
      <SectionTitle
        id="flow-heading"
        title={flow.heading.lead + flow.heading.accent}
        lead={[from + until, rest.join("")]}
        className={styles.head}
      />
      <div className={styles.board}>
        <Appear className={styles.stairs} aria-hidden="true">
          <Img
            src={stairs}
            alt=""
            sizes="(min-width: 1280px) 1160px, 92vw"
            className={`${styles.picture} m-wipe`}
          />
          {flow.steps.map((step, index) => (
            <span key={step.number} className={`${styles.mark} m-fade`} style={order(index)}>
              {step.number}
            </span>
          ))}
        </Appear>
        <div className={styles.sheet}>
          {/* role="list": Safari drops the list's semantics when its markers are hidden. */}
          <ol className={styles.steps} role="list">
            {flow.steps.map((step, index) => (
              <Appear as="li" key={step.number} className={styles.step} style={order(index)}>
                <Img src={step.object} alt="" sizes="104px" className={`${styles.object} m-pop`} />
                <h3 className={`${styles.name} m-rise`}>
                  <span className={styles.number}>{step.number}</span>
                  {step.name}
                </h3>
                <p className={`${styles.brief} m-rise`}>
                  {step.brief.map((line) => (
                    <span key={line}>
                      <Phrases text={line} />
                    </span>
                  ))}
                </p>
              </Appear>
            ))}
          </ol>
          <ul className={styles.phases} role="list">
            {flow.phases.map((phase, index) => (
              <Appear as="li" key={phase.name} className={styles.phase} style={order(index)}>
                <p className={`${styles.phaseName} m-fade`}>{phase.name}</p>
                <p className={`${styles.fact} m-fade`}>
                  <span className={styles.from}>{phase.from}</span>
                  <strong className={styles.figure}>
                    <Rich text={phase.figure} />
                  </strong>
                  {phase.until}
                  {phase.note && (
                    <small className={styles.note}>
                      （<Rich text={phase.note} />）
                    </small>
                  )}
                </p>
              </Appear>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
