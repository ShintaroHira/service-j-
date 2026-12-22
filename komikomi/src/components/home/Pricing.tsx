import { pricing, priceCta } from "@/content/home";
import { Rich } from "@/components/ui/Rich";
import { InlineCta } from "./InlineCta";
import { SectionHeading } from "./SectionHeading";
import styles from "./Pricing.module.css";

export function Pricing() {
  const { monthly, example } = pricing;

  return (
    <section id="price" className={`box ${styles.section}`}>
      <div className={`box ${styles.inner}`}>
        <SectionHeading label={pricing.label} heading={pricing.heading} />
        <p className={`t-body ${styles.intro}`}>
          {pricing.intro.map((sentence) => (
            <span key={sentence} className={styles.introLine}>
              {sentence}
            </span>
          ))}
        </p>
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
                    {plan.priceNote && <p className={`text ${styles.priceNote}`}>{plan.priceNote}</p>}
                  </div>
                  <ul className={`box ${styles.items}`}>
                    {plan.items.map((item) => (
                      <li key={item.text} className={`box ${styles.item}`}>
                        <span
                          className={`icon ${item.icon === "check" ? `material-symbols-outlined ${styles.itemIconCheck}` : "material-symbols-rounded"} ${styles.itemIcon}`}
                          aria-hidden="true"
                        >
                          {item.icon === "check" ? "check" : "done"}
                        </span>
                        <p className={`rich-text t-body ${styles.itemText}`}>
                          <Rich text={item.text} />
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className={`box ${styles.monthly}`}>
          <div className={`box ${styles.monthlyHead}`}>
            <h3 className={`text ${styles.monthlyTitle}`}>{monthly.title}</h3>
            <p className={`text ${styles.monthlyPrice}`}>{monthly.price}</p>
          </div>
          <div className={`box ${styles.monthlyBody}`}>
            <div className={`box ${styles.monthlyColumn}`}>
              <p className={`text ${styles.monthlyLabel}`}>{monthly.includedTitle}</p>
              <ul className={`box ${styles.items}`}>
                {monthly.included.map((text) => (
                  <li key={text} className={`box ${styles.item}`}>
                    <span className={`icon material-symbols-rounded ${styles.itemIcon}`} aria-hidden="true">
                      done
                    </span>
                    <p className={`rich-text t-body ${styles.itemText}`}>
                      <Rich text={text} />
                    </p>
                  </li>
                ))}
              </ul>
              <p className={`rich-text ${styles.scope}`}>
                <Rich text={monthly.scope} />
              </p>
            </div>
            <div className={`box ${styles.monthlyColumn} ${styles.extraColumn}`}>
              <p className={`text ${styles.monthlyLabel}`}>{monthly.extraTitle}</p>
              <ul className={`box ${styles.items}`}>
                {monthly.extra.map((text) => (
                  <li key={text} className={`box ${styles.item}`}>
                    <span className={`icon material-symbols-rounded ${styles.extraIcon}`} aria-hidden="true">
                      brightness_1
                    </span>
                    <p className={`rich-text t-body ${styles.itemText}`}>{text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className={`box ${styles.example}`}>
          <p className={`text ${styles.exampleTitle}`}>{example.title}</p>
          <div className={`box ${styles.exampleRow}`}>
            <div className={`box ${styles.exampleItem}`}>
              <p className={`text ${styles.exampleLabel}`}>{example.initialLabel}</p>
              <p className={`text ${styles.exampleValue}`}>{example.initial}</p>
              <p className={`text ${styles.exampleDetail}`}>{example.initialDetail}</p>
            </div>
            <p className={`text ${styles.examplePlus}`} aria-hidden="true">
              ＋
            </p>
            <div className={`box ${styles.exampleItem}`}>
              <p className={`text ${styles.exampleLabel}`}>{example.monthlyLabel}</p>
              <p className={`text ${styles.exampleValue}`}>{example.monthly}</p>
            </div>
          </div>
        </div>

        <div className={`box ${styles.notes}`}>
          {pricing.notes.map((note) => (
            <p key={note} className={styles.note}>
              <Rich text={note} />
            </p>
          ))}
        </div>

        <InlineCta text={priceCta.text} place="price" />
      </div>
    </section>
  );
}
