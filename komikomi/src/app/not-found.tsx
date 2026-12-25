import type { Metadata } from "next";
import { InnerPage } from "@/components/inner/InnerPage";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { Button } from "@/components/ui/Button";
import { Lines } from "@/components/ui/Lines";
import { notFoundPage as page } from "@/content/pages";
import { SITE_NAME } from "@/content/site";
import styles from "./not-found.module.css";

/* Next adds <meta name="robots" content="noindex"> to this page itself. */
export const metadata: Metadata = {
  title: { absolute: `${page.subtitle}｜${SITE_NAME}` },
};

export default function NotFound() {
  return (
    <SiteChrome>
      <InnerPage title={page.subtitle} panelClassName={styles.panel}>
        <p className={styles.code} aria-hidden="true">
          {page.code}
        </p>
        <p className={`text t-body ${styles.body}`}>
          <Lines lines={page.body} />
        </p>
        <Button href="/" label={page.backLabel} />
      </InnerPage>
    </SiteChrome>
  );
}
