"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { CTA, SECTION_LINKS } from "@/content/site";
import { closeModal, openModal, setupModal } from "@/lib/modal";
import styles from "./HeaderMenu.module.css";

/** Where the panel slides in from, as on the original. */
const TRANSITION = JSON.stringify({ opacity: 0, transform: "translateY(-100px)" });

/** Hamburger button (900px and below) and the menu dialog it opens. */
export function HeaderMenu() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialogRef.current) return;
    return setupModal(dialogRef.current);
  }, []);

  const open = () => {
    if (dialogRef.current) openModal(dialogRef.current);
  };

  const close = () => {
    if (dialogRef.current) closeModal(dialogRef.current);
  };

  return (
    <>
      <button
        type="button"
        className={`box ${styles.trigger}`}
        aria-label="メニューを開く"
        aria-haspopup="dialog"
        onClick={open}
      >
        <span className={`icon material-symbols-outlined ${styles.triggerIcon}`} aria-hidden="true">
          clear_all
        </span>
      </button>
      <dialog ref={dialogRef} className={styles.dialog} data-modal-transition={TRANSITION} aria-label="メニュー">
        <div className={`modal-backdrop ${styles.backdrop}`} />
        <div className={`modal-container ${styles.container}`}>
          <header className={`box ${styles.closeRow}`}>
            <header className={`box ${styles.closeInner}`}>
              <button type="button" className={`box ${styles.close}`} aria-label="メニューを閉じる" onClick={close}>
                <span className={`icon material-symbols-rounded ${styles.closeIcon}`} aria-hidden="true">
                  close
                </span>
              </button>
            </header>
          </header>
          <div className={`box ${styles.panel}`}>
            <div className={`box ${styles.panelInner}`}>
              <ul className={`box ${styles.list}`}>
                {SECTION_LINKS.map((link) => (
                  <li key={link.href} className={`box ${styles.item}`}>
                    <a href={link.href} className={`text t-body ${styles.link}`}>
                      {link.label}
                    </a>
                    <span className={`icon material-symbols-rounded ${styles.itemIcon}`} aria-hidden="true">
                      navigate_next
                    </span>
                  </li>
                ))}
              </ul>
              <div className={`box ${styles.actions}`}>
                <Link href="/contact" className={`box ${styles.action} ${styles.contact}`} data-cta="menu-contact">
                  <div className={`box ${styles.arrow}`}>
                    <span
                      className={`icon material-symbols-rounded ${styles.arrowIcon} ${styles.contactArrowIcon}`}
                      aria-hidden="true"
                    >
                      navigate_next
                    </span>
                  </div>
                  <p className={`text t-button ${styles.actionLabel} ${styles.contactLabel}`}>
                    {CTA.contactShort}
                  </p>
                </Link>
                <Link href="/download" className={`box ${styles.action} ${styles.download}`} data-cta="menu-download">
                  <div className={`box ${styles.arrow}`}>
                    <span
                      className={`icon material-symbols-rounded ${styles.arrowIcon} ${styles.downloadArrowIcon}`}
                      aria-hidden="true"
                    >
                      navigate_next
                    </span>
                  </div>
                  <p className={`text t-button ${styles.actionLabel} ${styles.downloadLabel}`}>
                    {CTA.downloadShort}
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
