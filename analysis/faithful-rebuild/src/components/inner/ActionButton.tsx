import Link from "next/link";
import styles from "./ActionButton.module.css";

type ActionButtonProps = {
  label: string;
  tone: "mint" | "yellow";
  icon: "navigate_next" | "file_download";
  /** Without `href` the original renders a plain box, not a link. */
  href?: string;
};

/** The large rounded buttons of the thank-you and 404 pages. */
export function ActionButton({ label, tone, icon, href }: ActionButtonProps) {
  const className = `box ${styles.button} ${styles[tone]}`;
  const iconFont = icon === "file_download" ? "material-symbols-outlined" : "material-symbols-rounded";
  const content = (
    <>
      <p className={`text t-button ${styles.label}`}>{label}</p>
      <div className={`box ${styles.circle}`}>
        <span className={`icon ${iconFont} ${styles.icon}`} aria-hidden="true">
          {icon}
        </span>
      </div>
    </>
  );

  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
