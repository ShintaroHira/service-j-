import { Appear } from "@/components/ui/Appear";
import { Rich } from "@/components/ui/Rich";
import { assurance } from "@/content/home";
import { SectionHeading } from "./SectionHeading";
import styles from "./Assurance.module.css";

/** The contract terms buyers of a monthly website service ask about first. */
export function Assurance() {
  return (
    <section id="assurance" className={`box ${styles.section}`}>
      <div className={`box ${styles.inner}`}>
        <SectionHeading label={assurance.label} heading={assurance.heading} />
        <p className={`text t-body ${styles.lead}`}>{assurance.lead}</p>
        <Appear as="ul" className={`box ${styles.list}`}>
          {assurance.items.map((item) => (
            <li key={item.title} className={`box ${styles.card}`}>
              <h3 className={`box ${styles.title}`}>
                <span className={`icon material-symbols-rounded ${styles.icon}`} aria-hidden="true">
                  done
                </span>
                <span className={`text ${styles.titleText}`}>{item.title}</span>
              </h3>
              <p className={`rich-text ${styles.body}`}>
                <Rich text={item.body} />
              </p>
            </li>
          ))}
        </Appear>
      </div>
    </section>
  );
}
