import { Phrases } from "@/components/ui/Phrases";
import { SectionTitle } from "@/components/ui/SectionTitle";
import frame from "@/components/ui/SectionFrame.module.css";
import { faq } from "@/content/home";
import { plain } from "@/content/markers";
import { FaqPanel } from "./FaqPanel";
import styles from "./Faq.module.css";

/*
 * FAQ: one panel. On its light blue side the title and the categories, on its
 * white side the questions of the chosen category, the first of them open.
 * Each question is a native <details>. FaqPanel switches the categories;
 * without JavaScript all of them stand below one another.
 */
export function Faq() {
  const groups = faq.groups.map((label) => {
    const items = faq.items.filter((item) => item.group === label);
    return {
      label,
      count: items.length,
      questions: items.map((item, index) => (
        <details key={item.question} className={styles.item} open={index === 0}>
          <summary className={styles.question}>
            <span>
              <Phrases text={item.question} />
            </span>
            <span className={styles.icon} aria-hidden="true" />
          </summary>
          <p className={styles.answer}>{plain(item.answer)}</p>
        </details>
      )),
    };
  });

  return (
    <section id="faq" className={`${frame.section} ${styles.section}`} aria-labelledby="faq-heading">
      <FaqPanel
        heading={<SectionTitle id="faq-heading" title={faq.heading} className={styles.heading} />}
        labelledBy="faq-heading"
        groups={groups}
      />
    </section>
  );
}
