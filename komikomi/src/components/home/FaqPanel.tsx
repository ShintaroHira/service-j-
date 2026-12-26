"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Appear } from "@/components/ui/Appear";
import styles from "./Faq.module.css";

type FaqPanelProps = {
  heading: ReactNode;
  /** The id of the heading: it names the row of tabs. */
  labelledBy: string;
  groups: readonly { label: string; count: number; questions: ReactNode }[];
};

const EASE = "cubic-bezier(0.22, 0.8, 0.24, 1)"; // --ease-out

/**
 * The FAQ's panel: categories as tabs, and the questions of one of them. On a
 * switch the panel eases to its new height while the questions fade in, one
 * after another. The browser's "find in page" still finds the questions of the
 * other categories (hidden="until-found") and opens the right tab.
 */
export function FaqPanel({ heading, labelledBy, groups }: FaqPanelProps) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  /** The list's height before a switch; null when there is nothing to animate. */
  const heightBefore = useRef<number | null>(null);
  const resizing = useRef<Animation | null>(null);
  const [active, setActive] = useState(0);

  const select = (index: number) => {
    if (index === active) return;
    heightBefore.current = list.current?.offsetHeight ?? null;
    setActive(index);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const last = groups.length - 1;
    const target = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowDown: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      ArrowUp: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target);
    tabs.current[target]?.focus();
  };

  // React doesn't know hidden="until-found", so the attribute is set here.
  // The CSS hides the other categories before this runs, and in browsers
  // without the feature.
  useLayoutEffect(() => {
    if (!list.current || !("onbeforematch" in document.body)) return;
    [...list.current.children].forEach((group, index) => {
      if (index === active) group.removeAttribute("hidden");
      else group.setAttribute("hidden", "until-found");
    });
  }, [active]);

  useEffect(() => {
    const element = list.current;
    if (!element) return;
    const reveal = (event: Event) => {
      const index = [...element.children].indexOf(event.target as Element);
      // At once: the browser scrolls to the text right after this event.
      if (index >= 0) flushSync(() => setActive(index));
    };
    element.addEventListener("beforematch", reveal);
    return () => element.removeEventListener("beforematch", reveal);
  }, []);

  useLayoutEffect(() => {
    const element = list.current;
    const before = heightBefore.current;
    heightBefore.current = null;
    resizing.current?.cancel();
    if (!element || before === null || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const after = element.offsetHeight;
    if (after !== before) {
      resizing.current = element.animate([{ height: `${before}px` }, { height: `${after}px` }], {
        duration: 500,
        easing: EASE,
      });
    }
    element.children[active].querySelectorAll("details").forEach((item, index) => {
      item.animate([{ opacity: 0, translate: "0 12px" }, { opacity: 1, translate: "0 0" }], {
        duration: 520,
        delay: 40 + index * 45,
        easing: EASE,
        fill: "backwards",
      });
    });
  }, [active]);

  return (
    <Appear className={`${styles.panel} m-rise`}>
      <div className={styles.side}>
        {heading}
        {/* The blue plate behind the chosen tab finds its place by --tab and --pair (Faq.module.css). */}
        <div
          role="tablist"
          aria-labelledby={labelledBy}
          className={styles.tabs}
          style={{ "--tab": active, "--pair": Math.floor(active / 2) } as CSSProperties}
        >
          {groups.map(({ label, count }, index) => (
            <button
              key={label}
              ref={(node) => {
                tabs.current[index] = node;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-controls={`${id}-group-${index}`}
              aria-selected={index === active}
              tabIndex={index === active ? 0 : -1}
              className={styles.tab}
              onClick={() => select(index)}
              onKeyDown={handleKeyDown}
            >
              {label}
              <span className={styles.count}>
                {count}
                <span className="sr-only">件</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div ref={list} className={styles.list}>
        {groups.map(({ label, questions }, index) => (
          <div
            key={label}
            role="tabpanel"
            id={`${id}-group-${index}`}
            aria-labelledby={`${id}-tab-${index}`}
            className={styles.group}
            data-active={index === active}
          >
            <h3 className={styles.groupTitle}>{label}</h3>
            {questions}
          </div>
        ))}
      </div>
    </Appear>
  );
}
