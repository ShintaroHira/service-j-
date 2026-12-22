import { Img } from "@/components/ui/Img";
import { Appear } from "@/components/ui/Appear";
import { Lines } from "@/components/ui/Lines";
import { support } from "@/content/home";
import { SectionHeading } from "./SectionHeading";
import styles from "./Support.module.css";

export function Support() {
  return (
    <section id="support" className={`box ${styles.section}`}>
      <div className={`box ${styles.inner}`}>
        <SectionHeading label={support.label} heading={support.heading} />
        <Appear as="ul" className={`box ${styles.list}`}>
          {support.items.map((item) => (
            <li key={item.number} className={`box ${styles.card}`}>
              <div className={`box ${styles.top}`}>
                <div className={`box ${styles.numberRow}`}>
                  <div className={`box ${styles.numberTag}`}>
                    <p className={`text t-number ${styles.number}`}>{item.number}</p>
                  </div>
                </div>
                <div className={`box ${styles.iconCircle}`}>
                  <Img src={item.icon} alt="" sizes="64px" className={`img ${styles.icon}`} />
                </div>
              </div>
              <div className={`box ${styles.body}`}>
                <h3 className={`text t-subheading ${styles.title}`}>
                  <Lines lines={item.title} />
                </h3>
                <p className={`text t-body ${styles.description}`}>
                  {item.body}
                  {item.trailingBreak && <br />}
                </p>
              </div>
            </li>
          ))}
        </Appear>
      </div>
    </section>
  );
}
