import { Img } from "@/components/ui/Img";
import { flow } from "@/content/home";
import { SectionHeading } from "./SectionHeading";
import styles from "./Flow.module.css";

export function Flow() {
  return (
    <section id="flow" className={`box ${styles.section}`}>
      <div className={`box ${styles.inner}`}>
        <SectionHeading label={flow.label} heading={flow.heading} />
        <ul className={`box ${styles.list}`}>
          {flow.steps.map((step) => (
            <li key={step.step} className={`box ${styles.step}`}>
              <div className={`box ${styles.row}`}>
                <div className={`box ${styles.badgeWrap}`}>
                  <div className={`box ${styles.badge}`}>
                    <p className={`text t-body-bold ${styles.stepLabel}`}>{step.step}</p>
                    <Img src={step.icon} alt="" sizes="72px" className={`img ${styles.icon}`} />
                  </div>
                </div>
                <div className={`box ${styles.text}`}>
                  <p className={`text t-heading ${styles.title}`}>{step.title}</p>
                  <h3 className={`text t-body ${styles.body}`}>{step.body}</h3>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
