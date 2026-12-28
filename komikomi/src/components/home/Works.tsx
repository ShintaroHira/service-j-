import frame from "@/components/ui/SectionFrame.module.css";
import { Phrases } from "@/components/ui/Phrases";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { FIRST_WORKS, works } from "@/content/works";
import { WorkCard } from "./WorkCard";
import { WorksList } from "./WorksList";
import styles from "./Works.module.css";

/** Customer cases. Not rendered while there are none (see src/content/works.ts). */
export function Works() {
  const { heading, lead, hint, items, fields } = works;
  if (items.length === 0) return null;

  return (
    <section id="works" className={`${frame.section} ${styles.section}`} aria-labelledby="works-heading">
      <div className={styles.inner}>
        <SectionTitle
          id="works-heading"
          title={heading}
          lead={
            <>
              <Phrases text={lead} />{" "}
              <span className={styles.hint}>
                <Phrases text={hint} />
              </span>
            </>
          }
        />
        <WorksList fields={fields} total={items.length}>
          {items.slice(0, FIRST_WORKS).map((item, index) => (
            <WorkCard key={item.id} item={item} index={index} />
          ))}
        </WorksList>
      </div>
    </section>
  );
}
