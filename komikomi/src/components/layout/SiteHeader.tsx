import Link from "next/link";
import { CTA, SECTION_LINKS, SITE_NAME } from "@/content/site";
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
        <Link href="/" className={`box ${styles.logo}`} aria-label={`${SITE_NAME} トップページ`}>
          <p className={`text ${styles.wordmark}`}>{SITE_NAME}</p>
        </Link>
        <HeaderMenu />
        <div className={`box ${styles.nav}`}>
          <ul className={`box ${styles.navList}`}>
            {SECTION_LINKS.map((link) => (
              <li
                key={link.href}
                className={`box ${styles.navItem} ${"optionalInHeader" in link ? styles.optional : ""}`}
              >
                <a href={link.href} className={`text t-nav ${styles.navLink}`}>
                  {link.label}
                </a>
                <div className={`box ${styles.navBar}`} />
              </li>
            ))}
          </ul>
          <div className={`box ${styles.buttons}`}>
            <Link href="/download" className={`box ${styles.button} ${styles.download}`} data-cta="header-download">
              <p className={`text t-nav ${styles.downloadLabel}`}>{CTA.downloadShort}</p>
            </Link>
            <Link href="/contact" className={`box ${styles.button} ${styles.contact}`} data-cta="header-contact">
              <p className={`text t-nav ${styles.contactLabel}`}>{CTA.contactShort}</p>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
