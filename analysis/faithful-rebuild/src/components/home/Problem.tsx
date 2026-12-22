import { Img } from "@/components/ui/Img";
import problemPeople from "@/assets/images/problem-people.png";
import problemDivider from "@/assets/images/problem-divider.png";
import { Appear } from "@/components/ui/Appear";
import { problem } from "@/content/home";
import styles from "./Problem.module.css";

export function Problem() {
  const [first, second] = problem.left;
  const [third, fourth] = problem.right;

  return (
    <>
      <section className={`box ${styles.section}`}>
        <div className={`box ${styles.inner}`}>
          <div className={`box ${styles.heading}`}>
            <p className={`text t-section-label ${styles.label}`} aria-hidden="true">
              {problem.label}
            </p>
            <h2 className={`text ${styles.title}`}>{problem.heading}</h2>
          </div>
          <Appear className={`box ${styles.row}`}>
            <Appear className={`box ${styles.column}`}>
              <Bubble className={styles.bubbleTopLeft} text={first} />
              <Bubble className={styles.bubbleBottomLeft} text={second} />
            </Appear>
            <Img
              src={problemPeople}
              alt=" "
              sizes="(max-width: 1140px) 300px, 400px"
              className={`img ${styles.illustration}`}
            />
            <Appear className={`box ${styles.column}`}>
              <Bubble className={styles.bubbleTopRight} text={third} />
              <Bubble className={styles.bubbleBottomRight} text={fourth} />
            </Appear>
          </Appear>
        </div>
      </section>
      <Img
        src={problemDivider}
        alt=""
        sizes="100vw"
        className={`img ${styles.divider}`}
      />
    </>
  );
}

function Bubble({ className, text }: { className: string; text: string }) {
  return (
    <div className={`box ${styles.bubble} ${className}`}>
      <p className={`text t-body-bold ${styles.bubbleText}`}>{text}</p>
    </div>
  );
}
