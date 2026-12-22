import { Img } from "@/components/ui/Img";
import { Rich } from "@/components/ui/Rich";
import { works } from "@/content/home";
import { plain } from "@/content/markers";
import { SectionHeading } from "./SectionHeading";
import styles from "./Works.module.css";

/** Customer cases. Not rendered while there are none (see src/content/home.ts). */
export function Works() {
  if (works.items.length === 0) return null;

  return (
    <section id="works" className={`box ${styles.section}`}>
      <div className={`box ${styles.inner}`}>
        <SectionHeading label={works.label} heading={works.heading} />
        <p className={`text t-body ${styles.lead}`}>{works.lead}</p>
        <ul className={`box ${styles.list}`}>
          {works.items.map((item, index) => (
            <li key={index} className={`box ${styles.card}`}>
              {item.image ? (
                <Img
                  src={item.image}
                  alt={plain(item.title)}
                  sizes="(max-width: 540px) 100vw, (max-width: 900px) 50vw, 300px"
                  className={`img ${styles.image}`}
                />
              ) : (
                <div className={`box ${styles.imagePlaceholder}`}>
                  <p className={`rich-text ${styles.imageLabel}`}>
                    <Rich text={works.imageLabel} />
                  </p>
                </div>
              )}
              <div className={`box ${styles.body}`}>
                <h3 className={`rich-text ${styles.title}`}>
                  <Rich text={item.title} />
                </h3>
                <p className={`rich-text ${styles.meta}`}>
                  <Rich text={item.meta} />
                </p>
                <p className={`rich-text ${styles.text}`}>
                  <Rich text={item.body} />
                </p>
                <blockquote className={`rich-text ${styles.voice}`}>
                  <Rich text={item.voice} />
                </blockquote>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
