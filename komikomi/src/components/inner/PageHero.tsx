import Link from "next/link";
import { Ribbons } from "@/components/ui/Ribbons";
import { SectionTitle } from "@/components/ui/SectionTitle";
import styles from "./PageHero.module.css";

/** The top of the inner pages: where the visitor is, and the page's title, on the site's pale ground. */
export function PageHero({ title }: { title: string }) {
  return (
    <div className={styles.hero}>
      <Ribbons className={styles.ribbons} />
      <nav className={`${styles.trail} m-fade`} aria-label="パンくずリスト">
        <ol>
          <li>
            <Link href="/">トップ</Link>
          </li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
      <SectionTitle as="h1" id="page-title" title={title} className={styles.title} />
    </div>
  );
}
