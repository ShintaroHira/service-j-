import Link from "next/link";
import styles from "./ActionButton.module.css";

type ActionButtonProps = {
  label: string;
  tone: "mint" | "yellow";
  icon: "navigate_next" | "file_download";
  href: string;
  /** Reported to analytics (see src/lib/analytics.ts). */
  cta?: string;
  /** A file to download (a plain link with the download attribute). */
  download?: boolean;
};

/** The large rounded buttons of the thank-you and 404 pages. */
export function ActionButton({ label, tone, icon, href, cta, download = false }: ActionButtonProps) {
  const className = `box ${styles.button} ${styles[tone]}`;
  const iconFont = icon === "file_download" ? "material-symbols-outlined" : "material-symbols-rounded";
  const content = (
    <>
      <span className={`text t-button ${styles.label}`}>{label}</span>
      <span className={`box ${styles.circle}`} aria-hidden="true">
        <span className={`icon ${iconFont} ${styles.icon}`}>{icon}</span>
      </span>
    </>
  );

  return download ? (
    <a href={href} download className={className} data-cta={cta}>
      {content}
    </a>
  ) : (
    <Link href={href} className={className} data-cta={cta}>
      {content}
    </Link>
  );
}
