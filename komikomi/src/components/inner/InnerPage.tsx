import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "./PageHero";
import styles from "./InnerPage.module.css";

/** Layout of the inner pages: the title on the pale ground, then a white sheet, as on the home page. */
export function InnerPage({
  title,
  panelClassName,
  children,
}: {
  title: string;
  panelClassName: string;
  children: ReactNode;
}) {
  return (
    <>
      <main className={styles.main}>
        <PageHero title={title} />
        <div className={`${styles.sheet} m-rise`}>
          <div className={`box ${panelClassName}`}>{children}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
