import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Scene, Scenery } from "@/components/ui/Scenery";
import { PageHero } from "./PageHero";
import styles from "./InnerPage.module.css";

/** Layout of the inner pages: the same ground as on the home page. */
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
        <Scenery>
          <Scene look="page">
            <PageHero title={title} />
            <div className={`${styles.content} m-rise`}>
              <div className={`box ${panelClassName}`}>{children}</div>
            </div>
          </Scene>
        </Scenery>
      </main>
      <SiteFooter />
    </>
  );
}
