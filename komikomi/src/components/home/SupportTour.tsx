"use client";

import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { Appear } from "@/components/ui/Appear";
import type { SupportSceneName } from "@/content/home";
import { dragToScroll } from "@/lib/drag-scroll";
import styles from "./Support.module.css";
import { SupportIcon } from "./SupportIcon";

type SupportTourProps = {
  items: readonly {
    number: string;
    /** The title's phrases: a line breaks only between them. */
    title: readonly string[];
    /** The title in short, for the buttons over the cards on phones. */
    short: string;
    body: string;
    name: SupportSceneName;
    scene: ReactNode;
  }[];
};

/*
 * Three layouts (Support.module.css). WIDE: a list with one service open and
 * its picture beside it. RAIL, phones: cards side by side, to be pushed
 * sideways. In between every service is open, with its picture.
 */
type Layout = "wide" | "rail" | "open";

const WIDE = "(min-width: 1024px)";
const RAIL = "(max-width: 767.98px)";

function subscribeToLayout(onChange: () => void) {
  const queries = [WIDE, RAIL].map((query) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener("change", onChange));
  return () => queries.forEach((query) => query.removeEventListener("change", onChange));
}

function getLayout(): Layout {
  if (window.matchMedia(WIDE).matches) return "wide";
  return window.matchMedia(RAIL).matches ? "rail" : "open";
}

/** How far the cards are pushed when each of them is the first in view; the last ones share the end. */
function getStops(rail: HTMLElement) {
  const cards = Array.from(rail.children as HTMLCollectionOf<HTMLElement>);
  const end = rail.scrollWidth - rail.clientWidth;
  return cards.map((card) => Math.min(card.offsetLeft - cards[0].offsetLeft, end));
}

/** The card whose place is the nearest; at the end, the last one. */
function getNearest(stops: readonly number[], left: number) {
  return stops.reduce((best, stop, index) => (Math.abs(stop - left) <= Math.abs(stops[best] - left) ? index : best), 0);
}

/**
 * The six services. On wide screens they open one after another, once, while
 * the section is in view; a click opens a service and ends the tour. The
 * pace is the CSS animation of the line under the open service, so the tour
 * waits while the pointer or the focus is on the list, and never starts with
 * reduced motion. On phones the cards scroll sideways, by finger, trackpad,
 * mouse or arrow keys, and the open service is the first one in view; the
 * buttons over the cards show which one that is, and bring up another.
 */
export function SupportTour({ items }: SupportTourProps) {
  const layout = useSyncExternalStore(subscribeToLayout, getLayout, () => "open");
  const wide = layout === "wide";
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  /** The card a button is bringing up: the ones that pass by on the way don't count as open. */
  const goal = useRef<number>(null);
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

  const slideTo = (index: number, behavior: ScrollBehavior) => {
    const list = rail.current!;
    list.scrollTo({ left: getStops(list)[index], behavior });
  };

  // The cards start at the open one: after the window got narrow, and when the visitor comes back to this page.
  const align = useEffectEvent(() => slideTo(active, "instant"));
  useLayoutEffect(() => {
    if (layout === "rail") align();
  }, [layout]);

  useEffect(() => {
    const list = rail.current!;
    if (layout !== "rail") return;
    return dragToScroll(list, (left) => {
      const stops = getStops(list);
      return stops[getNearest(stops, left)];
    });
  }, [layout]);

  const onSlide = () => {
    // The event can come late, when the window has got wide again.
    if (getLayout() !== "rail") return;
    const list = rail.current!;
    const index = getNearest(getStops(list), list.scrollLeft);
    if (goal.current === index) goal.current = null;
    if (goal.current === null) setActive(index);
  };

  const bringUp = (index: number) => {
    if (index === active) return;
    goal.current = index;
    setActive(index);
    slideTo(index, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
  };

  /** The visitor takes the cards in hand, perhaps on their way. */
  const release = () => {
    goal.current = null;
  };

  const next = () => {
    if (active < items.length - 1) setActive(active + 1);
    else open(0);
  };

  return (
    <div ref={root} className={styles.tour} data-tour={touring ? (inView ? "running" : "waiting") : "over"}>
      <Appear className={`${styles.picker} m-rise`}>
        <div className={styles.choices} role="group" aria-label="サポートを選ぶ">
          <span
            className={styles.plate}
            style={{ "--column": active % 3, "--row": Math.floor(active / 3) } as CSSProperties}
          />
          {items.map((item, index) => (
            <button
              key={item.number}
              type="button"
              className={styles.choice}
              aria-current={index === active}
              aria-controls={`${id}-card-${item.number}`}
              onClick={() => bringUp(index)}
            >
              <SupportIcon name={item.name} className={styles.icon} />
              {item.short}
            </button>
          ))}
        </div>
      </Appear>
      {/*
       * role="list": Safari drops the list's semantics when its markers are hidden.
       * tabIndex: the arrow keys push the cards sideways, too.
       */}
      <ul
        ref={rail}
        className={styles.list}
        role="list"
        aria-labelledby={layout === "rail" ? "support-heading" : undefined}
        tabIndex={layout === "rail" ? 0 : undefined}
        onScroll={onSlide}
        onPointerDown={release}
        onWheel={release}
        onKeyDown={release}
      >
        {items.map((item, index) => {
          const isActive = index === active;
          const title = item.title.map((phrase) => (
            <span key={phrase} className={styles.phrase}>
              {phrase}
            </span>
          ));
          return (
            <Appear as="li" key={item.number} id={`${id}-card-${item.number}`} className={styles.item} data-active={isActive}>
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
