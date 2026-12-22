import type { ReactNode } from "react";
import type { StaticImageData } from "next/image";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageHero } from "./PageHero";
import styles from "./InnerPage.module.css";

/** Layout of the contact / download pages: photo banner, then a white rounded panel. */
export function InnerPage({
  hero,
  panelClassName,
  children,
}: {
  hero: { label: string; title: string; image: StaticImageData };
  panelClassName: string;
  children: ReactNode;
}) {
  return (
    <>
      <main className={`box ${styles.main}`}>
        <PageHero {...hero} />
        <section className={`box ${styles.panel}`}>
          <div className={`box ${panelClassName}`}>{children}</div>
        </section>
      </main>
      <SiteFooter variant="inner" />
    </>
  );
}
