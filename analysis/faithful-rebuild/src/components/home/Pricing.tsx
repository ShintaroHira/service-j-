import { pricing } from "@/content/home";
import { SectionHeading } from "./SectionHeading";
import styles from "./Pricing.module.css";

export function Pricing() {
  return (
    <section id="price" className={`box ${styles.section}`}>
      <div className={`box ${styles.inner}`}>
        <SectionHeading label={pricing.label} heading={pricing.heading} />
        <ul className={`box ${styles.list}`}>
          {pricing.plans.map((plan) => (
            <li key={plan.name} className={`box ${styles.card}`}>
              <div className={`box ${styles.head}`}>
                <h3 className={`text t-heading ${styles.name}`}>{plan.name}</h3>
                <p className={`text t-body ${styles.audience}`}>{plan.audience}</p>
              </div>
              <div className={`box ${styles.bodyWrap}`}>
                <div className={`box ${styles.body}`}>
                  <div className={`box ${styles.priceBox}`}>
                    <p className={`text ${styles.price}`}>{plan.price}</p>
                    {/* Rendered even when empty: the original keeps the element, and its gap. */}
                    <p className={`text ${styles.priceNote}`}>{plan.priceNote}</p>
                  </div>
                  <div className={`box ${styles.items}`}>
                    {plan.items.map((item) =>
                      item.icon === "check" ? (
                        <div key={item.text} className={`box ${styles.item} ${styles.itemCheck}`}>
                          <span
                            className={`icon material-symbols-outlined ${styles.itemIcon} ${styles.itemIconCheck}`}
                            aria-hidden="true"
                          >
                            check
                          </span>
                          <p className={`text t-body ${styles.itemText} ${styles.itemTextCheck}`}>
                            {item.text}
                          </p>
                        </div>
                      ) : (
                        <div key={item.text} className={`box ${styles.item}`}>
                          <span
                            className={`icon material-symbols-rounded ${styles.itemIcon}`}
                            aria-hidden="true"
                          >
                            done
                          </span>
                          <p className={`text t-body ${styles.itemText}`}>{item.text}</p>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
