import Link from "next/link";
import { SECTION_LINKS } from "@/content/site";
import { HeaderMenu } from "./HeaderMenu";
import styles from "./SiteHeader.module.css";

/*
 * Fixed header. Section links are plain anchors so that, on the home page,
 * they scroll smoothly like the original (Next's router would jump).
 */
export function SiteHeader() {
  return (
    <header className={`box ${styles.header}`}>
      <div className={`box ${styles.inner}`}>
        <Link href="/" className={`box ${styles.logo}`}>
          <p className={`text ${styles.wordmark}`}>KOMIKOMI</p>
        </Link>
        <HeaderMenu />
        <div className={`box ${styles.nav}`}>
          <ul className={`box ${styles.navList}`}>
            {SECTION_LINKS.map((link) => (
              <li key={link.href} className={`box ${styles.navItem}`}>
                <a href={link.href} className={`text t-nav ${styles.navLink}`}>
                  {link.label}
                </a>
                <div className={`box ${styles.navBar}`} />
              </li>
            ))}
          </ul>
          <div className={`box ${styles.buttons}`}>
            <Link href="/download" className={`box ${styles.button} ${styles.download}`}>
              <p className={`text t-nav ${styles.downloadLabel}`}>資料ダウンロード</p>
            </Link>
            <Link href="/contact" className={`box ${styles.button} ${styles.contact}`}>
              <p className={`text t-nav ${styles.contactLabel}`}>お問い合わせ</p>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
