"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SECTION_LINKS } from "@/content/site";
import styles from "./SiteHeader.module.css";

const idOf = (href: string) => href.slice(href.indexOf("#") + 1);

/**
 * The header's section links; on the home page, the one being read is marked.
 * Plain anchors, so that they scroll smoothly there (Next's router would jump).
 */
export function HeaderNav() {
  const isHome = usePathname() === "/";
  const [current, setCurrent] = useState("");

  useEffect(() => {
    if (!isHome) return;
    // The section that crosses a line 40% down the window.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          setCurrent((id) => (isIntersecting ? target.id : id === target.id ? "" : id));
        }
      },
      { rootMargin: "-40% 0px -60% 0px" },
    );
    for (const { href } of SECTION_LINKS) {
      const section = document.getElementById(idOf(href));
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [isHome]);

  return (
    <nav className={styles.nav} aria-label="メインメニュー">
      <ul className={styles.navList}>
        {SECTION_LINKS.map((link) => (
          <li key={link.href} className={"optionalInHeader" in link ? styles.optional : undefined}>
            <a
              href={link.href}
              className={styles.navLink}
              aria-current={isHome && idOf(link.href) === current ? "location" : undefined}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
