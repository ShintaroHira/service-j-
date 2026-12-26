import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Button.module.css";

type ButtonStyle = {
  /**
   * solid: light blue, the main action. line: white with a blue outline.
   * light, glass: over the hero video.
   */
  tone?: "solid" | "line" | "light" | "glass";
  /** sm: header bar. md: everywhere else. */
  size?: "sm" | "md";
  icon?: "arrow" | "download" | "down" | "up" | "none";
};

type ButtonProps = ButtonStyle & {
  href: string;
  label: string;
  /** Reported to analytics (see src/lib/analytics.ts). */
  cta?: string;
  /** A file to download (a plain link with the download attribute). */
  download?: boolean;
  className?: string;
};

const classes = ({ tone = "solid", size = "md" }: ButtonStyle, className = "") =>
  `${styles.button} ${styles[tone]} ${styles[size]} ${className}`;

const ICONS = {
  arrow: "M3 10H17M11.5 4.5L17 10L11.5 15.5",
  download: "M10 3V13M5 8.5L10 13.5L15 8.5M3.5 17H16.5",
  down: "M4 7L10 13L16 7",
  up: "M4 13L10 7L16 13",
};

function Face({ icon = "arrow", children }: { icon?: ButtonStyle["icon"]; children: ReactNode }) {
  return (
    <>
      <span className={styles.label}>{children}</span>
      {icon !== "none" && (
        <svg className={`${styles.icon} ${styles[icon]}`} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          <path d={ICONS[icon]} />
        </svg>
      )}
    </>
  );
}

/** The site's button: a link in a pill. */
export function Button({ href, label, cta, download = false, className, icon, ...look }: ButtonProps) {
  const props = { href, className: classes(look, className), "data-cta": cta };
  const face = <Face icon={icon}>{label}</Face>;
  return download ? (
    <a {...props} download>
      {face}
    </a>
  ) : (
    <Link {...props}>{face}</Link>
  );
}

/** The same button, sending a form. */
export function SubmitButton({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <button type="submit" className={classes({}, className)}>
      <Face>{children}</Face>
    </button>
  );
}

type PushButtonProps = ButtonStyle & {
  onClick: () => void;
  /** Runs when the pointer or the focus reaches it: time to load what it will show. */
  onApproach?: () => void;
  /** The id of the element it changes. */
  controls: string;
  /** Whether that element is open. */
  expanded: boolean;
  children: ReactNode;
};

/** The same button, changing something on the page (in client components). */
export function PushButton({ onClick, onApproach, controls, expanded, icon, children, ...look }: PushButtonProps) {
  return (
    <button
      type="button"
      className={classes(look)}
      onClick={onClick}
      onPointerEnter={onApproach}
      onFocus={onApproach}
      aria-controls={controls}
      aria-expanded={expanded}
    >
      <Face icon={icon}>{children}</Face>
    </button>
  );
}
