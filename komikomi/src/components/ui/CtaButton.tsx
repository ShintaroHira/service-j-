import Link from "next/link";
import styles from "./CtaButton.module.css";

type CtaButtonProps = {
  href: string;
  label: string;
  /** yellow: the brochure; teal: an enquiry on a light background; mint: on a teal background. */
  tone: "yellow" | "teal" | "mint";
  /** Reported to analytics (see src/lib/analytics.ts). */
  cta: string;
  className?: string;
};

/** The site's rounded call-to-action button with the arrow in a white circle. */
export function CtaButton({ href, label, tone, cta, className = "" }: CtaButtonProps) {
  return (
    <Link href={href} className={`box ${styles.button} ${styles[tone]} ${className}`} data-cta={cta}>
      <span className={`text t-button ${styles.label}`}>{label}</span>
      <span className={`box ${styles.arrow}`} aria-hidden="true">
        <span className={`icon material-symbols-rounded ${styles.arrowIcon}`}>navigate_next</span>
      </span>
    </Link>
  );
}
