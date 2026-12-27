import Link from "next/link";
import type { CSSProperties } from "react";
import { Appear } from "@/components/ui/Appear";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { COPYRIGHT, CTA, FOOTER_LINKS, SERVICE_CATEGORY, SITE_TAGLINE } from "@/content/site";
import { FooterLights } from "./FooterLights";
import { PageTop } from "./PageTop";
import styles from "./SiteFooter.module.css";

/** The tagline in short lines: a new one after each sentence and after 「…は、」. */
const TAGLINE = SITE_TAGLINE.split(/(?<=。|は、)/);

/**
 * The site footer, the same on every page: logo and tagline, the links and
 * both buttons on a light blue ground, and under them KOMIKOMI in lights.
 *
 * `stickyCta`: the page has the bar of StickyCta, which shows the same two
 * buttons up to 900px, so the footer leaves them out there.
 */
export function SiteFooter({ stickyCta }: { stickyCta?: boolean }) {
  return (
    <footer className={`${styles.footer} ${stickyCta ? styles.stickyCta : ""}`}>
      <Appear className={`${styles.inner} ${styles.main}`}>
        <div className={`${styles.brand} m-rise`}>
          <Link href="/" className={styles.logo}>
            <Logo className={styles.logoImage} sizes="250px" />
          </Link>
          <div>
            <p className={styles.tagline}>
              {TAGLINE.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
            <p className={styles.category}>{SERVICE_CATEGORY}</p>
          </div>
        </div>
        <nav className={styles.nav} aria-label="フッターメニュー">
          {FOOTER_LINKS.map((group, index) => (
            <div key={group.title} className={`${styles.group} m-rise`} style={{ "--i": index + 1 } as CSSProperties}>
              <p className={styles.groupTitle}>{group.title}</p>
              <ul className={styles.links}>
                {group.links.map((link) => (
                  <li key={link.href}>
                    {/* Section links are plain anchors: they scroll smoothly on the home page. */}
                    {link.href.includes("#") ? (
                      <a href={link.href} className={styles.link}>
                        <span>{link.label}</span>
                      </a>
                    ) : (
                      <Link href={link.href} className={styles.link}>
                        <span>{link.label}</span>
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className={`${styles.buttons} m-rise`} style={{ "--i": 4 } as CSSProperties}>
          <Button href="/contact" label={CTA.contactShort} className={styles.button} cta="footer-contact" />
          <Button href="/download" label={CTA.downloadShort} tone="line" className={styles.button} cta="footer-download" />
        </div>
      </Appear>
      <div className={styles.inner}>
        <FooterLights />
        <div className={styles.bar}>
          <p className={styles.copyright}>{COPYRIGHT}</p>
          <a href="#top" className={styles.toTop}>
            ページの先頭へ
            <span className={styles.toTopIcon} aria-hidden="true">
              <svg viewBox="0 0 20 20" focusable="false">
                <path d="M10 16V4.5M5 9.5L10 4.5L15 9.5" />
              </svg>
            </span>
          </a>
          <PageTop />
        </div>
      </div>
    </footer>
  );
}
