import Link from "next/link";
import { FOOTER_LINKS, FOOTER_VARIANTS } from "@/content/site";
import styles from "./SiteFooter.module.css";

/** `home` on the top page; `inner` (another brand's wording, as on the original) elsewhere. */
export function SiteFooter({ variant }: { variant: keyof typeof FOOTER_VARIANTS }) {
  const { tagline, copyright } = FOOTER_VARIANTS[variant];

  return (
    <footer className={`box ${styles.footer}`}>
      <div className={`box ${styles.inner}`}>
        <div className={`box ${styles.top}`}>
          <Link href="/" className={`box ${styles.logo}`}>
            <p className={`text ${styles.wordmark}`}>KOMIKOMI</p>
            <p className={`text t-body ${styles.tagline}`}>{tagline}</p>
          </Link>
          <div className={`box ${styles.navArea}`}>
            <div className={`box ${styles.navRow}`}>
              <ul className={`box ${styles.links}`}>
                {FOOTER_LINKS.map((link) => (
                  <li key={link.href} className={`box ${styles.linkItem}`}>
                    <a href={link.href} className={`text t-nav ${styles.link}`}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              {/* Empty column kept from the original: it takes part in the row's spacing. */}
              <div className={`box ${styles.spacer}`} />
            </div>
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
        <div className={`box ${styles.bottom}`}>
          <p className={`text ${styles.copyright}`}>{copyright}</p>
        </div>
      </div>
    </footer>
  );
}
