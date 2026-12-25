import Link from "next/link";
import type { CSSProperties } from "react";
import { Appear } from "@/components/ui/Appear";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { Ribbons } from "@/components/ui/Ribbons";
import { COPYRIGHT, CTA, FOOTER_LINKS, SITE_TAGLINE } from "@/content/site";
import styles from "./SiteFooter.module.css";

/** The site footer, the same on every page. */
export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <Ribbons className={styles.ribbons} />
      <div className={styles.inner}>
        <Appear className={styles.main}>
          <div className={`${styles.brand} m-rise`}>
            <Link href="/" className={styles.logo}>
              <Logo className={styles.logoImage} sizes="270px" />
            </Link>
            <p className={styles.tagline}>
              {/* One sentence a line. */}
              {SITE_TAGLINE.split(/(?<=。)/).map((sentence) => (
                <span key={sentence}>{sentence}</span>
              ))}
            </p>
            <div className={styles.buttons}>
              <Button href="/contact" label={CTA.contactShort} className={styles.button} cta="footer-contact" />
              <Button href="/download" label={CTA.downloadShort} tone="line" className={styles.button} cta="footer-download" />
            </div>
          </div>
          <nav className={styles.nav} aria-label="フッターメニュー">
            {FOOTER_LINKS.map((group, index) => (
              <div key={group.title} className="m-rise" style={{ "--i": index + 1 } as CSSProperties}>
                <p className={styles.groupTitle}>{group.title}</p>
                <ul className={styles.links}>
                  {group.links.map((link) => (
                    <li key={link.href}>
                      {/* Section links are plain anchors: they scroll smoothly on the home page. */}
                      {link.href.includes("#") ? (
                        <a href={link.href} className={styles.link}>
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className={styles.link}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </Appear>
        <div className={styles.bottom}>
          <p className={styles.copyright}>{COPYRIGHT}</p>
          <a href="#top" className={styles.toTop}>
            ページの先頭へ
            <span className={styles.toTopIcon} aria-hidden="true">
              <svg viewBox="0 0 20 20" focusable="false">
                <path d="M10 16V4.5M5 9.5L10 4.5L15 9.5" />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
