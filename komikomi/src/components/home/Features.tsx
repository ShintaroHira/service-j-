import { Img } from "@/components/ui/Img";
import featureStripes from "@/assets/images/feature-stripes.png";
import { Appear } from "@/components/ui/Appear";
import { Lines } from "@/components/ui/Lines";
import { features } from "@/content/home";
import { SectionHeading } from "./SectionHeading";
import styles from "./Features.module.css";

export function Features() {
  return (
    <section id="feature" className={`box ${styles.section}`}>
      <div className={`box ${styles.inner}`}>
        <SectionHeading label={features.label} heading={features.heading} />
        <div className={`box ${styles.panel}`}>
          {features.items.map((item, index) => {
            // The middle card shows its image first (on the left).
            const imageFirst = index === 1;
            const image = (
              <Img
                src={item.image}
                alt=""
                sizes="(max-width: 540px) 100vw, (max-width: 900px) 70vw, 480px"
                className={`img ${styles.image}`}
              />
            );
            return (
              <Appear
                key={item.point}
                className={`box ${styles.card} ${imageFirst ? styles.cardReversed : ""}`}
              >
                {imageFirst && image}
                <div className={`box ${styles.text}`}>
                  <div className={`box ${styles.titleGroup}`}>
                    <div className={`box ${styles.point}`}>
                      <span className={`icon fa-solid fa-circle ${styles.pointDot}`} />
                      <p className={`text t-body-bold ${styles.pointLabel}`}>{item.point}</p>
                    </div>
                    <h3 className={`text ${styles.title}`}>
                      <Lines lines={item.title} />
                    </h3>
                  </div>
                  <p className={`text t-body ${styles.body}`}>{item.body}</p>
                </div>
                {!imageFirst && image}
              </Appear>
            );
          })}
          <Img
            src={featureStripes}
            alt=""
            aria-hidden="true"
            sizes="(max-width: 900px) 90vw, 1120px"
            className={`img ${styles.stripes}`}
          />
        </div>
      </div>
    </section>
  );
}
