import { Img } from "@/components/ui/Img";
import solutionImage from "@/assets/images/solution-woman-phone.jpg";
import { Appear } from "@/components/ui/Appear";
import { solution } from "@/content/home";
import { Rich } from "@/components/ui/Rich";
import styles from "./Solution.module.css";

export function Solution() {
  return (
    <section className={`box ${styles.section}`}>
      <Appear className={`box ${styles.row}`}>
        <div className={`box ${styles.copy}`}>
          <div className={`box ${styles.headingWrap}`}>
            <div className={`rich-text ${styles.heading}`}>
              <p>
                {solution.headingBefore}
                <br />
                <strong>{solution.headingBrand}</strong>
                {solution.headingAfter}
              </p>
            </div>
            <div className={`box ${styles.highlight}`} />
          </div>
          <p className={`text t-body ${styles.body}`}>{solution.body}</p>
          <p className={`rich-text ${styles.closing}`}>
            {solution.closing.map((line) => (
              <span key={line} className={styles.closingLine}>
                <Rich text={line} />
              </span>
            ))}
          </p>
        </div>
        <Img
          src={solutionImage}
          alt=""
          sizes="(max-width: 540px) 400px, (max-width: 900px) 70vw, 600px"
          className={`img ${styles.image}`}
        />
      </Appear>
    </section>
  );
}
