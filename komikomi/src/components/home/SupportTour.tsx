"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Appear } from "@/components/ui/Appear";
import styles from "./Support.module.css";

type SupportTourProps = {
  items: readonly {
    number: string;
    /** The title's phrases: a line breaks only between them. */
    title: readonly string[];
    body: string;
    scene: ReactNode;
  }[];
};

/** From here up: a list with one service open and its picture beside it (Support.module.css). */
const WIDE = "(min-width: 1024px)";

function subscribeToWide(onChange: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * The six services. On wide screens they open one after another, once, while
 * the section is in view; a click opens a service and ends the tour. The
 * pace is the CSS animation of the line under the open service, so the tour
 * waits while the pointer or the focus is on the list, and never starts with
 * reduced motion. Smaller screens show every service open, with its picture.
 */
export function SupportTour({ items }: SupportTourProps) {
  const wide = useSyncExternalStore(
    subscribeToWide,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [touring, setTouring] = useState(true);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!root.current || !wide || !touring) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [wide, touring]);

  const open = (index: number) => {
    setActive(index);
    setTouring(false);
  };

  const next = () => {
    if (active < items.length - 1) setActive(active + 1);
    else open(0);
  };

  return (
    <div ref={root} className={styles.tour} data-tour={touring ? (inView ? "running" : "waiting") : "over"}>
      {/* role="list": Safari drops the list's semantics when its markers are hidden. */}
      <ul className={styles.list} role="list">
        {items.map((item, index) => {
          const isActive = index === active;
          const title = item.title.map((phrase) => (
            <span key={phrase} className={styles.phrase}>
              {phrase}
            </span>
          ));
          return (
            <Appear as="li" key={item.number} className={styles.item} data-active={isActive}>
              <div className={styles.copy}>
                <div className={styles.head}>
                  <span className={styles.number} aria-hidden="true">
                    {item.number}
                  </span>
                  <h3 className={styles.title}>
                    {wide ? (
                      <button
                        type="button"
                        className={styles.button}
                        aria-expanded={isActive}
                        aria-disabled={isActive}
                        aria-controls={`${id}-${item.number}`}
                        onClick={() => open(index)}
                      >
                        {title}
                      </button>
                    ) : (
                      title
                    )}
                  </h3>
                </div>
                <div id={`${id}-${item.number}`} className={styles.panel}>
                  <div className={styles.clip}>
                    <p className={styles.text}>{item.body}</p>
                  </div>
                </div>
                <span className={styles.line} aria-hidden="true">
                  <span className={styles.progress} onAnimationEnd={next} />
                </span>
              </div>
              {item.scene}
            </Appear>
          );
        })}
      </ul>
    </div>
  );
}
