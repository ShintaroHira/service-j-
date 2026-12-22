import { Img } from "@/components/ui/Img";
import { flow } from "@/content/home";
import { Rich } from "@/components/ui/Rich";
import { SectionHeading } from "./SectionHeading";
import styles from "./Flow.module.css";

export function Flow() {
  return (
    <section id="flow" className={`box ${styles.section}`}>
      <div className={`box ${styles.inner}`}>
        <SectionHeading label={flow.label} heading={flow.heading} />
        <ol className={`box ${styles.list}`}>
          {flow.steps.map((step) => (
            <li key={step.step} className={`box ${styles.step}`}>
              <div className={`box ${styles.row}`}>
                <div className={`box ${styles.badgeWrap}`}>
                  <div className={`box ${styles.badge}`}>
                    <p className={`text t-body-bold ${styles.stepLabel}`}>{step.step}</p>
                    <Img src={step.icon} alt="" sizes="64px" className={`img ${styles.icon}`} />
                  </div>
                </div>
                <div className={`box ${styles.text}`}>
                  <h3 className={`text t-heading ${styles.title}`}>{step.title}</h3>
                  <p className={`rich-text t-body ${styles.body}`}>
                    <Rich text={step.body} />
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
