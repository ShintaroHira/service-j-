import Link from "next/link";
import { COMPANY_LINKS, COPYRIGHT, CTA, SECTION_LINKS, SITE_NAME, SITE_TAGLINE } from "@/content/site";
import styles from "./SiteFooter.module.css";

/** The site footer, the same on every page. */
export function SiteFooter() {
  return (
    <footer className={`box ${styles.footer}`}>
      <div className={`box ${styles.inner}`}>
        <div className={`box ${styles.top}`}>
          <Link href="/" className={`box ${styles.logo}`}>
            <p className={`text ${styles.wordmark}`}>{SITE_NAME}</p>
            <p className={`text t-body ${styles.tagline}`}>{SITE_TAGLINE}</p>
          </Link>
          <div className={`box ${styles.navArea}`}>
            <nav className={`box ${styles.navRow}`} aria-label="フッターメニュー">
              <ul className={`box ${styles.links}`}>
                {SECTION_LINKS.map((link) => (
                  <li key={link.href} className={`box ${styles.linkItem}`}>
                    <a href={link.href} className={`text t-nav ${styles.link}`}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              <ul className={`box ${styles.links}`}>
                {COMPANY_LINKS.map((link) => (
                  <li key={link.href} className={`box ${styles.linkItem}`}>
                    <Link href={link.href} className={`text t-nav ${styles.link}`}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className={`box ${styles.buttons}`}>
              <Link href="/download" className={`box ${styles.button} ${styles.download}`} data-cta="footer-download">
                <p className={`text t-nav ${styles.downloadLabel}`}>{CTA.downloadShort}</p>
              </Link>
              <Link href="/contact" className={`box ${styles.button} ${styles.contact}`} data-cta="footer-contact">
                <p className={`text t-nav ${styles.contactLabel}`}>{CTA.contactShort}</p>
              </Link>
            </div>
          </div>
        </div>
        <div className={`box ${styles.bottom}`}>
          <p className={`text ${styles.copyright}`}>{COPYRIGHT}</p>
        </div>
      </div>
    </footer>
  );
}
