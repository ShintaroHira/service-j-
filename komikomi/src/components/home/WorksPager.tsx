"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import styles from "./WorksPager.module.css";

/** A stroke along the pager's edge, `length` % of the way round. Wherever it begins, it ends where the light is. */
const stroke = (length: number) => (
  <rect key={length} width="100%" height="100%" pathLength="100" strokeDasharray={`0 ${100 - length} ${length} 0`} />
);

/** Translucent strokes, each shorter than the one before: together they fade out towards the back. */
const tail = (length: number, count: number) =>
  Array.from({ length: count }, (_, i) => stroke(length * (1 - i / count)));

/** The light; its widths and colours are in the CSS. */
const LIGHT = (
  <>
    <g className={styles.glow}>{tail(10, 5)}</g>
    <g className={styles.beam}>{tail(40, 32)}</g>
    <g className={styles.head}>{stroke(0.8)}</g>
  </>
);

type WorksPagerProps = {
  /** The page shown, counted from 0. */
  page: number;
  pages: number;
  /** Whether it stays at the window's lower edge while the cards go by. */
  floating: boolean;
  /** The light sets out again whenever this changes. */
  round: number;
  /** Whether the light stands still for the moment. */
  waiting: boolean;
  /** Whether the visitor has switched it off. */
  stopped: boolean;
  onStop: (stopped: boolean) => void;
  /** `auto`: the light has been round, nobody pressed anything. */
  onTurn: (step: 1 | -1, auto?: boolean) => void;
  /** Runs when the next page is likely to be wanted soon. */
  onApproach: () => void;
};

/**
 * 「← 前へ　1 / 20　次へ →」 under the works. A fine white light goes round its edge,
 * and when it is back at 「→」 the page turns by itself. It only moves while the
 * whole pager can be seen; with "reduce motion" there is no light at all.
 */
export function WorksPager(props: WorksPagerProps) {
  const { page, pages, floating, round, waiting, stopped, onStop, onTurn, onApproach } = props;
  const reach = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  /** How often the visitor came back from another tab, where animations go on unseen: the light sets out again. */
  const [returns, setReturns] = useState(0);
  const approach = useEffectEvent(onApproach);

  useEffect(() => {
    // Not under the header. `reach` goes down to where the pager will float.
    const observer = new IntersectionObserver((entries) => setSeen(entries.at(-1)!.intersectionRatio > 0.98), {
      rootMargin: "-80px 0px 0px",
      threshold: 0.98,
    });
    observer.observe(reach.current!);
    const onVisibility = () => {
      if (!document.hidden) setReturns((count) => count + 1);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const running = seen && !stopped;
  useEffect(() => {
    if (running) approach();
  }, [running, page]);

  const button = (step: 1 | -1, label: string, arrow: string) => (
    <button
      type="button"
      className={`${styles.button} ${step > 0 ? styles.next : styles.previous}`}
      aria-controls="works-list"
      onClick={() => onTurn(step)}
    >
      <span className={styles.label}>{label}</span>
      <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
        <path d={arrow} />
      </svg>
    </button>
  );

  return (
    <nav
      className={`${styles.pager} ${floating ? styles.floating : ""}`}
      aria-label="制作実績のページ"
      onPointerEnter={onApproach}
      onFocus={onApproach}
    >
      <span ref={reach} className={styles.reach} />
      {/* For keyboards and screen readers: it shows itself when it gets the focus. */}
      <button type="button" className={styles.stop} onClick={() => onStop(!stopped)}>
        {stopped ? "自動切り替えを再開する" : "自動切り替えを止める"}
      </button>
      <div className={styles.bar}>
        {!stopped && (
          <svg
            key={`${round} ${returns}`}
            className={`${styles.light} ${running && !waiting ? styles.running : ""}`}
            aria-hidden="true"
            focusable="false"
            onAnimationEnd={() => onTurn(1, true)}
          >
            {LIGHT}
          </svg>
        )}
        {button(-1, "前へ", "M17 10H3M8.5 4.5L3 10L8.5 15.5")}
        <p className={styles.place}>
          <span className={styles.page}>{page + 1}</span>
          <span className={styles.pages}>
            <span aria-hidden="true"> / </span>
            <span className="sr-only">ページ目、全</span>
            {pages}
            <span className="sr-only">ページ</span>
          </span>
        </p>
        {button(1, "次へ", "M3 10H17M11.5 4.5L17 10L11.5 15.5")}
      </div>
    </nav>
  );
}
