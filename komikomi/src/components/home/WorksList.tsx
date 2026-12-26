"use client";

import { useRef, useState, type ComponentType, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { PushButton } from "@/components/ui/Button";
import styles from "./Works.module.css";

const loadRest = () => import("./WorksRest").then((module) => module.WorksRest);

/**
 * The cards of WORKS. At first only about two rows are shown: the page has
 * the cards for the widest screen (`children`), and the CSS hides what is too
 * many on a smaller one. 「もっと見る」 loads and shows all the others (there
 * are some if `more`), 「閉じる」 goes back.
 */
export function WorksList({ more, children }: { more: boolean; children: ReactNode }) {
  const [Rest, setRest] = useState<ComponentType>();
  const [all, setAll] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const foot = useRef<HTMLDivElement>(null);

  // Each button goes away when it is pressed, so the focus moves on with the view.
  const open = async () => {
    const cards = list.current!.children;
    const next = Array.from(cards).filter((card) => card.getClientRects().length > 0).length;
    const Loaded = more ? await loadRest() : undefined;
    flushSync(() => {
      setRest(() => Loaded);
      setAll(true);
    });
    cards[next]?.querySelector("a")?.focus({ preventScroll: true });
  };

  const close = () => {
    flushSync(() => setAll(false));
    foot.current?.scrollIntoView({ block: "center", behavior: "instant" });
    foot.current?.querySelector("button")?.focus({ preventScroll: true });
  };

  return (
    <>
      {/* role="list": Safari drops the list semantics when markers are hidden. */}
      <ul ref={list} id="works-list" className={`${styles.list} ${all ? "" : styles.short}`} role="list">
        {children}
        {all && Rest && <Rest />}
      </ul>
      <div ref={foot} className={all ? styles.less : `${styles.more} ${more ? styles.needed : ""}`}>
        <PushButton
          key={String(all)}
          onClick={all ? close : open}
          onApproach={all || !more ? undefined : loadRest}
          controls="works-list"
          expanded={all}
          tone="line"
          icon={all ? "up" : "down"}
        >
          {all ? "閉じる" : "もっと見る"}
        </PushButton>
      </div>
    </>
  );
}
