"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { CTA, SECTION_LINKS } from "@/content/site";
import { closeModal, openModal, setupModal } from "@/lib/modal";
import styles from "./HeaderMenu.module.css";

/** Where the panel slides in from. */
const TRANSITION = JSON.stringify({ opacity: 0, transform: "translateY(-14px)" });

/** Menu button (900px and below) and the menu dialog it opens. */
export function HeaderMenu() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const release = setupModal(dialog);

    // A window made wider (or a tablet turned) gets the bar's own links back.
    const wide = window.matchMedia("(min-width: 901px)");
    const closeWhenWide = () => {
      if (wide.matches && dialog.open) closeModal(dialog);
    };
    wide.addEventListener("change", closeWhenWide);

    return () => {
      wide.removeEventListener("change", closeWhenWide);
      release?.();
    };
  }, []);

  const open = () => {
    if (dialogRef.current) openModal(dialogRef.current);
  };

  const close = () => {
    if (dialogRef.current) closeModal(dialogRef.current);
  };

  return (
    <>
      <button type="button" className={styles.trigger} aria-label="メニューを開く" aria-haspopup="dialog" onClick={open}>
        <span className={styles.lines} aria-hidden="true" />
      </button>
      <dialog ref={dialogRef} className={styles.dialog} data-modal-transition={TRANSITION} aria-label="メニュー">
        <div className={`modal-backdrop ${styles.backdrop}`} />
        <div className={`modal-container ${styles.container}`}>
          <div className={styles.panel}>
            {/* div, not header: the menu sits inside the site's <header>, which may not contain another. */}
            <div className={styles.top}>
              <Logo className={styles.logo} sizes="154px" alt="" />
              <button type="button" className={styles.close} aria-label="メニューを閉じる" onClick={close}>
                <span className={styles.lines} aria-hidden="true" />
              </button>
            </div>
            <ul className={styles.list}>
              {SECTION_LINKS.map((link, index) => (
                <li key={link.href} className={styles.item} style={{ "--i": index } as CSSProperties}>
                  <a href={link.href} className={styles.link}>
                    {link.label}
                    <svg className={styles.chevron} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
                      <path d="M7.5 4.5L13 10L7.5 15.5" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
            <div className={`${styles.item} ${styles.actions}`} style={{ "--i": SECTION_LINKS.length } as CSSProperties}>
              <Button href="/contact" label={CTA.contactShort} cta="menu-contact" />
              <Button href="/download" label={CTA.downloadShort} tone="line" cta="menu-download" />
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
