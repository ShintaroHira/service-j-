"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import type { WorkField } from "@/content/works";
import { WorksFilter, type FieldChoice } from "./WorksFilter";
import { WorksPager } from "./WorksPager";
import type { WorksPageProps } from "./WorksPage";
import styles from "./Works.module.css";

/** Two rows of cards make a page (one card in a row: three). The widths are those of Works.module.css. */
const PAGES = [
  ["(min-width: 1024px)", 6],
  ["(min-width: 768px)", 4],
] as const;
const ON_PHONES = 3;

const getSize = () => PAGES.find(([query]) => window.matchMedia(query).matches)?.[1] ?? ON_PHONES;
const onSizeChange = (callback: () => void) => {
  const queries = PAGES.map(([query]) => window.matchMedia(query));
  for (const query of queries) query.addEventListener("change", callback);
  return () => queries.forEach((query) => query.removeEventListener("change", callback));
};

/** Not in the page's own code: it brings all the works along. If loading fails, the next click tries again. */
const loadPage = () => import("./WorksPage");
const warmUp = () => void loadPage().catch(() => {});

/** A finger has to go this far (px) to turn the page. */
const SWIPE = 56;
/** So long (ms) after the cards have changed under the pointer, a click is still meant for what was there before. */
const GUARD = 500;

/**
 * What the list shows: the page with the work `first` of a field. `step` says
 * which way the page was turned, `auto` that it turned by itself.
 */
type View = { field: FieldChoice; first: number; step?: 1 | -1; auto?: boolean };
const START: View = { field: "all", first: 0 };

/** Whether the list begins below the header, not above the window's edge. */
const startsInWindow = (list: Element) =>
  list.getBoundingClientRect().top >= parseFloat(getComputedStyle(list).scrollMarginTop) - 1;

type WorksListProps = {
  fields: readonly WorkField[];
  /** The number of all works. */
  total: number;
  /** The cards of the first page. */
  children: ReactNode;
};

/**
 * WORKS: the panel of fields, and the cards in pages of about two rows, so that
 * the section stays short however many works there are. The page comes with the
 * first cards for the widest screen (`children`), and the CSS hides what is too
 * many on a smaller one; everything after that is loaded on demand.
 */
export function WorksList({ fields, total, children }: WorksListProps) {
  const size = useSyncExternalStore(onSizeChange, getSize, () => PAGES[0][1]);
  const [Page, setPage] = useState<ComponentType<WorksPageProps>>();
  const [view, setView] = useState(START);
  /** The view asked for: another one than `view` while its cards load. */
  const [target, setTarget] = useState(START);
  /** Whether a page has been turned: from then on the pager stays in the window. */
  const [turning, setTurning] = useState(false);
  /** Whether the visitor wants no pages that turn by themselves. */
  const [stopped, setStopped] = useState(false);
  /** Counts the pages shown: with each the pager's light sets out again. */
  const [round, setRound] = useState(0);
  /** The visitor is at a card, with the mouse, a finger or the keyboard: the light waits. */
  const [pointed, setPointed] = useState(false);
  const [focused, setFocused] = useState(false);
  const latest = useRef(START);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const finger = useRef<{ x: number; dx: number } | null>(null);
  const lastAuto = useRef(-GUARD);

  const count = fields.find(({ id }) => id === view.field)?.count ?? total;
  const pages = Math.ceil(count / size);
  const page = Math.floor(view.first / size);
  const from = page * size;
  /** The first work of another page. The pages go round in a circle: after the last comes the first. */
  const beside = (step: number) => ((page + step + pages) % pages) * size;

  // Whoever scrolls has left the card, even if the pointer happens to be over one.
  useEffect(() => {
    if (!pointed) return;
    const leave = () => setPointed(false);
    window.addEventListener("scroll", leave, { passive: true });
    return () => window.removeEventListener("scroll", leave);
  }, [pointed]);

  /** Resolves to whether the view is on the page (not when it can't be loaded, or another one was asked for since). */
  const show = async (next: View) => {
    latest.current = next;
    setTarget(next);
    const loaded = await loadPage().catch(() => undefined);
    if (latest.current !== next) return false;
    if (!loaded) {
      latest.current = view;
      setTarget(view);
      setRound((count) => count + 1);
      return false;
    }
    const settle = next.auto && holdPager();
    flushSync(() => {
      setPage(() => loaded.WorksPage);
      setView(next);
      setRound((count) => count + 1);
      // The old cards are gone, without a word to the handlers below.
      setPointed(false);
      setFocused(false);
      if (next.step) setTurning(true);
    });
    if (settle) settle();
    return true;
  };

  /**
   * Pages are not quite equally high. When one turns by itself, the pager and
   * what comes after it must not move in the window: returns a function that
   * makes up for the difference by scrolling. Not needed as long as the list's
   * beginning can be seen; then that is what stays.
   */
  const holdPager = () => {
    const bottom = (element?: Element | null) => element?.getBoundingClientRect().bottom ?? 0;
    const place = bottom(box.current?.querySelector("nav"));
    const floats = bottom(box.current) > place + 1;
    if (!list.current || startsInWindow(list.current)) return;
    return () => {
      const difference = bottom(box.current) - place;
      if (floats ? difference < 0 : difference) window.scrollBy({ top: difference, behavior: "instant" });
    };
  };

  /** Loads the pictures of a page ahead of time. */
  const fetchAhead = (first: number) =>
    void loadPage()
      .then(({ loadPictures }) => loadPictures({ field: view.field, from: first, size }))
      .catch(() => {});

  const turn = async (step: 1 | -1, auto = false) => {
    // 「次へ」 pressed just when the page has turned by itself: that was the page wanted.
    if (!auto && step > 0 && performance.now() - lastAuto.current < GUARD) return;
    if (!(await show({ field: view.field, first: beside(step), step, auto }))) return;
    const cards = list.current;
    if (!cards) return;
    if (auto) {
      lastAuto.current = performance.now();
    } else {
      fetchAhead(beside(2 * step));
      if (startsInWindow(cards)) return;
      // The new page is read from its beginning.
      cards.scrollIntoView({ block: "start", behavior: "instant" });
    }
    cards.style.pointerEvents = "none";
    setTimeout(() => (cards.style.pointerEvents = ""), GUARD);
  };

  // Swiping: the list follows the finger. Up and down the browser scrolls and cancels the pointer (`touch-action`).
  const press = (event: PointerEvent) => {
    if (event.pointerType !== "touch" || !event.isPrimary || pages === 1) return;
    finger.current = { x: event.clientX, dx: 0 };
    setPointed(true);
  };
  const move = (event: PointerEvent) => {
    // Only a mouse that moves: after scrolling, a card can come to lie under one at rest.
    if (event.pointerType !== "touch" && (event.movementX || event.movementY)) setPointed(true);
    if (!finger.current || !event.isPrimary) return;
    finger.current.dx = event.clientX - finger.current.x;
    list.current!.style.translate = `${finger.current.dx}px`;
  };
  const release = (event: PointerEvent) => {
    if (!finger.current || !event.isPrimary) return;
    const { dx } = finger.current;
    const { style } = list.current!;
    finger.current = null;
    setPointed(false);
    if (dx && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const easing = "cubic-bezier(0.22, 0.8, 0.24, 1)"; // --ease-out
      list.current!.animate([{ translate: style.translate }, { translate: "0" }], { duration: 420, easing });
    }
    style.translate = "";
    if (event.type === "pointerup" && Math.abs(dx) >= SWIPE) turn(dx < 0 ? 1 : -1);
  };

  return (
    <>
      <WorksFilter
        fields={fields}
        total={total}
        value={target.field}
        onChoose={(field) => show({ field, first: 0 })}
        onApproach={warmUp}
      />
      {/* Holds the pager: it stays in the window as long as the cards are there. */}
      <div ref={box}>
        {/* role="list": Safari drops the list semantics when markers are hidden. */}
        <ul
          key={`${view.field} ${from}`}
          ref={list}
          id="works-list"
          className={`${styles.list} ${view === START ? "" : styles.quick} ${view.step ? styles.turned : ""}`}
          style={{ "--turn": view.step } as CSSProperties}
          role="list"
          aria-busy={target !== view}
          onPointerDown={press}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerLeave={() => setPointed(false)}
          onFocus={(event: FocusEvent) => setFocused(event.target.matches(":focus-visible"))}
          onBlur={() => setFocused(false)}
        >
          {Page ? <Page field={view.field} from={from} size={size} turned={Boolean(view.step)} /> : children}
        </ul>
        {pages > 1 && (
          <WorksPager
            page={page}
            pages={pages}
            floating={turning}
            round={round}
            waiting={pointed || focused || target !== view}
            stopped={stopped}
            onStop={setStopped}
            onTurn={turn}
            onApproach={() => fetchAhead(beside(1))}
          />
        )}
        <p className="sr-only" role="status">
          {view !== START && !view.auto && `${count}件中 ${from + 1}〜${Math.min(from + size, count)}件目`}
        </p>
      </div>
    </>
  );
}
