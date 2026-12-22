import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import styles from "./SiteChrome.module.css";

/** The page frame of every site page: the fixed header, then the page. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className={`box ${styles.root}`}>
      <SiteHeader />
      {children}
    </div>
  );
}
