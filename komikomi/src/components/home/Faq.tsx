import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { faq } from "@/content/home";
import { plain } from "@/content/markers";
import { FaqMotion } from "./FaqMotion";
import styles from "./Faq.module.css";

/*
 * FAQ: a white sheet with two large opposite corners, the handwritten title
 * over a brush stroke, and the questions in groups. Each question is a native
 * <details>, so it opens without JavaScript. The questions glide in from
 * alternate sides and ？/！ marks pop up beside them (see FaqMotion).
 */
export function Faq() {
  const groups = faq.groups.map((title) => ({ title, items: faq.items.filter((item) => item.group === title) }));
  const order = groups.flatMap((group) => group.items);

  return (
    <section id="faq" className={styles.section} aria-labelledby="faq-heading">
      <FaqMotion className={`${frame.sheet} ${styles.sheet}`} markClassName={styles.mark}>
        <div className={styles.inner}>
          <SectionTitle id="faq-heading" title={faq.heading} look="hand" />
          {groups.map((group) => (
            <div key={group.title} className={styles.group}>
              <h3 className={styles.groupTitle} data-faq-reveal>
                {group.title}
              </h3>
              {group.items.map((item) => (
                <details
                  key={item.question}
                  className={styles.item}
                  data-faq-reveal
                  data-faq-from={order.indexOf(item) % 2 ? "right" : "left"}
                >
                  <summary className={styles.question}>{item.question}</summary>
                  <div className={styles.answer}>
                    <p>{plain(item.answer)}</p>
                  </div>
                </details>
              ))}
            </div>
          ))}
        </div>
      </FaqMotion>
    </section>
  );
}
