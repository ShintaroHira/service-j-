import type { Metadata } from "next";
import { ActionButton } from "@/components/inner/ActionButton";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Lines } from "@/components/ui/Lines";
import { notFoundPage as page } from "@/content/pages";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <main className={`box ${styles.main}`}>
        <div className={`box ${styles.inner}`}>
          <div className={`box ${styles.message}`}>
            <div className={`box ${styles.code}`}>
              <h1 className={`text t-error-code ${styles.codeNumber}`}>{page.code}</h1>
              <p className={`text t-body-bold ${styles.codeLabel}`}>{page.subtitle}</p>
            </div>
            <p className={`text t-body ${styles.body}`}>
              <Lines lines={page.body} />
            </p>
          </div>
          <ActionButton href="/" label={page.backLabel} tone="mint" icon="navigate_next" />
        </div>
      </main>
      <SiteFooter variant="inner" />
    </>
  );
}
