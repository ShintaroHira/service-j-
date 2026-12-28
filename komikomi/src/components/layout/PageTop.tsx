"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./PageTop.module.css";

/** Up to here (px) the page still counts as being at its top. */
const BEGIN = 100;
/** On phones the button would lie over the text: there it only comes when the visitor scrolls back up. */
const PHONE = "(max-width: 767px)";
/** Less than this (px) is not a change of direction. */
const TREMBLE = 8;

/** The page glides or jumps, as `scroll-behavior` says (globals.css). The focus goes along: the button is about to hide. */
function toTop() {
  window.scrollTo(0, 0);
  document.querySelector<HTMLElement>("header a")?.focus({ preventScroll: true });
}

/**
 * The round button at the window's lower right corner: back to the top of the
 * page, inside a ring that fills as the page is read.
 *
 * It is written in the footer's closing line, because the page ends there: when
 * the line reaches the button the ring is full, and the button makes way for
 * the line's own 「ページの先頭へ」.
 *
 * Not a link to #top: that would leave an entry of its own in the history, and
 * 「戻る」 would only go down the page again.
 */
export function PageTop() {
  const button = useRef<HTMLButtonElement>(null);
  const read = useRef<SVGCircleElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const phone = window.matchMedia(PHONE);
    let frame = 0;
    let last = window.scrollY;
    let goingUp = false;
    const update = () => {
      frame = 0;
      const self = button.current;
      if (!self || !read.current) return;
      const done = Math.max(0, window.scrollY);
      const left = self.parentElement!.getBoundingClientRect().top - self.getBoundingClientRect().bottom;
      read.current.style.strokeDashoffset = String(left > 0 ? left / (done + left) : 0);
      if (Math.abs(done - last) > TREMBLE) {
        goingUp = done < last;
        last = done;
      }
      setShown(done > BEGIN && left > 0 && (goingUp || !phone.matches));
    };
    const request = () => {
      frame ||= requestAnimationFrame(update);
    };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    // The page gets longer and shorter: the pages of WORKS, the FAQ's answers. Also calls back at the start.
    const observer = new ResizeObserver(request);
    observer.observe(document.body);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <button
      ref={button}
      type="button"
      onClick={toTop}
      className={`${styles.button} ${shown ? styles.shown : ""}`}
      aria-label="ページの先頭へ"
    >
      <svg className={styles.ring} viewBox="0 0 58 58" aria-hidden="true" focusable="false">
        <circle cx="29" cy="29" r="27" />
        <circle ref={read} className={styles.read} cx="29" cy="29" r="27" pathLength="1" />
      </svg>
      <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
        <path d="M4.8 12.4L10 7.2L15.2 12.4" />
      </svg>
    </button>
  );
}
