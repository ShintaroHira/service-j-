import styles from "./SectionHeading.module.css";

/** Large English label (decorative) above the Japanese section heading. */
export function SectionHeading({ label, heading }: { label: string; heading: string }) {
  return (
    <div className={`box ${styles.heading}`}>
      <p className={`text t-section-label ${styles.label}`} aria-hidden="true">
        {label}
      </p>
      <h2 className={`text t-heading ${styles.title}`}>{heading}</h2>
    </div>
  );
}
