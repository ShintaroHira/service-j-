import { Appear } from "@/components/ui/Appear";
import { faq } from "@/content/home";
import { FaqItem } from "./FaqItem";
import { SectionHeading } from "./SectionHeading";
import styles from "./Faq.module.css";

export function Faq() {
  return (
    <section id="faq" className={`box ${styles.section}`}>
      <div className={`box ${styles.inner}`}>
        <SectionHeading label={faq.label} heading={faq.heading} />
        <Appear as="ul" className={`box ${styles.list}`}>
          {faq.items.map((item) => (
            <li key={item.question} className={`box ${styles.item}`}>
              <FaqItem question={item.question} answer={item.answer} />
            </li>
          ))}
        </Appear>
      </div>
    </section>
  );
}
