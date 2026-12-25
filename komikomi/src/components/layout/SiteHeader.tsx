import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { CTA, SITE_NAME } from "@/content/site";
import { HeaderMenu } from "./HeaderMenu";
import { HeaderNav } from "./HeaderNav";
import styles from "./SiteHeader.module.css";

/**
 * The fixed header: a floating glass bar. Over the home page's video it is
 * clear, with the logo and links in white (HeaderOverHero.tsx).
 */
export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link href="/" className={styles.logo} aria-label={`${SITE_NAME} トップページ`}>
          <Logo className={styles.logoImage} sizes="190px" loading="eager" />
        </Link>
        <HeaderNav />
        <div className={styles.buttons}>
          <Button href="/download" label={CTA.downloadShort} tone="line" size="sm" icon="none" className={styles.download} cta="header-download" />
          <Button href="/contact" label={CTA.contactShort} size="sm" icon="none" className={styles.contact} cta="header-contact" />
        </div>
        <HeaderMenu />
      </div>
    </header>
  );
}
