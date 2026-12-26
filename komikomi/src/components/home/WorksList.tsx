"use client";

import { useRef, useState, type ComponentType, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { PushButton } from "@/components/ui/Button";
import type { WorkField, WorkFieldId } from "@/content/works";
import { WorksFilter, type FieldChoice } from "./WorksFilter";
import styles from "./Works.module.css";

const loadRest = () => import("./WorksRest").then((module) => module.WorksRest);

/** Loads ahead of time; if that fails, the click tries again. */
const warmUp = () => void loadRest().catch(() => {});

type WorksListProps = {
  fields: readonly WorkField[];
  /** The number of all works. */
  total: number;
  /** Whether there are more works than `children`. */
  more: boolean;
  /** The first cards. */
  children: ReactNode;
};

/**
 * WORKS: the panel of fields and the cards. At first only about two rows are
 * shown: the page has the cards for the widest screen (`children`), and the CSS
 * hides what is too many on a smaller one. Choosing a field or pressing
 * 「もっと見る」 loads the others.
 */
export function WorksList({ fields, total, more, children }: WorksListProps) {
  const [Rest, setRest] = useState<ComponentType<{ field?: WorkFieldId }>>();
  /** The chosen field, and the one in the list: they differ while the cards load. */
  const [choice, setChoice] = useState<FieldChoice>("all");
  const [shown, setShown] = useState<FieldChoice>("all");
  /** Whether a field has been chosen: from then on the cards come in faster. */
  const [filtered, setFiltered] = useState(false);
  const [open, setOpen] = useState(false);
  const latest = useRef<FieldChoice>("all");
  const list = useRef<HTMLUListElement>(null);
  const foot = useRef<HTMLDivElement>(null);

  const choose = async (next: FieldChoice) => {
    latest.current = next;
    setChoice(next);
    if (next !== "all" && !Rest) {
      const Loaded = await loadRest().catch(() => undefined);
      if (latest.current !== next) return;
      if (!Loaded) {
        latest.current = shown;
        setChoice(shown);
        return;
      }
      setRest(() => Loaded);
    }
    setShown(next);
    setFiltered(true);
    setOpen(false);
  };

  // Each button goes away when it is pressed, so the focus moves on with the view.
  const expand = async () => {
    const next = Array.from(list.current!.children).filter((card) => card.getClientRects().length > 0).length;
    let Loaded = Rest;
    if (more && shown === "all" && !Loaded) {
      Loaded = await loadRest().catch(() => undefined);
      if (!Loaded || latest.current !== "all") return;
    }
    flushSync(() => {
      setRest(() => Loaded);
      setOpen(true);
    });
    list.current!.children[next]?.querySelector("a")?.focus({ preventScroll: true });
  };

  const collapse = () => {
    flushSync(() => setOpen(false));
    foot.current?.scrollIntoView({ block: "center", behavior: "instant" });
    foot.current?.querySelector("button")?.focus({ preventScroll: true });
  };

  const count = fields.find(({ id }) => id === shown)?.count ?? total;

  return (
    <>
      <WorksFilter fields={fields} total={total} value={choice} onChoose={choose} onApproach={warmUp} />
      {/* role="list": Safari drops the list semantics when markers are hidden. */}
      <ul
        key={shown}
        ref={list}
        id="works-list"
        className={`${styles.list} ${open ? "" : styles.short} ${filtered ? styles.filtered : ""}`}
        role="list"
        aria-busy={choice !== shown}
      >
        {shown === "all" ? (
          <>
            {children}
            {open && Rest && <Rest />}
          </>
        ) : (
          Rest && <Rest field={shown} />
        )}
      </ul>
      <div ref={foot} className={open ? styles.less : `${styles.more} ${more && shown === "all" ? styles.needed : ""}`}>
        <PushButton
          key={String(open)}
          onClick={open ? collapse : expand}
          onApproach={open || !more ? undefined : warmUp}
          controls="works-list"
          expanded={open}
          tone="line"
          icon={open ? "up" : "down"}
        >
          {open ? (
            "閉じる"
          ) : (
            <>
              もっと見る<span className={styles.total}>（全{count}件）</span>
            </>
          )}
        </PushButton>
      </div>
    </>
  );
}
