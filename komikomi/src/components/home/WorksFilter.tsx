"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { Appear } from "@/components/ui/Appear";
import type { WorkField, WorkFieldId } from "@/content/works";
import { WorkFieldIcon } from "./WorkFieldIcon";
import styles from "./WorksFilter.module.css";

export type FieldChoice = "all" | WorkFieldId;

type WorksFilterProps = {
  fields: readonly WorkField[];
  total: number;
  value: FieldChoice;
  onChoose: (choice: FieldChoice) => void;
  /** Runs when the pointer or the focus reaches the panel. */
  onApproach: () => void;
};

/**
 * The panel of fields over the works: radio buttons, so the arrow keys work and
 * the choice is announced. A blue plate marks the chosen one; it glides there
 * from the last one.
 */
export function WorksFilter({ fields, total, value, onChoose, onApproach }: WorksFilterProps) {
  const name = useId();
  const cells = useRef(new Map<FieldChoice, HTMLElement>());
  /** The choice whose plate is to glide away; null when there is nothing to animate. */
  const previous = useRef<FieldChoice | null>(null);

  const choose = (next: FieldChoice) => {
    previous.current = value;
    onChoose(next);
    // On phones the fields are a row that can be pushed sideways: the chosen one comes to its middle.
    const cell = cells.current.get(next);
    const row = cell?.parentElement;
    if (!cell || !row || row.scrollWidth <= row.clientWidth) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    row.scrollTo({ left: cell.offsetLeft - (row.clientWidth - cell.offsetWidth) / 2, behavior });
  };

  useLayoutEffect(() => {
    const from = previous.current && cells.current.get(previous.current);
    const to = cells.current.get(value);
    previous.current = null;
    if (!from || !to || from === to || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const plate = to.querySelector<HTMLElement>(`.${styles.plate}`)!;
    const [start, end] = [from.getBoundingClientRect(), to.getBoundingClientRect()];
    const inset = 2 * plate.offsetLeft;
    plate.animate(
      [
        {
          translate: `${start.left - end.left}px ${start.top - end.top}px`,
          width: `${start.width - inset}px`,
          height: `${start.height - inset}px`,
        },
        { translate: "0 0", width: `${end.width - inset}px`, height: `${end.height - inset}px` },
      ],
      { duration: 460, easing: "cubic-bezier(0.22, 0.8, 0.24, 1)" }, // --ease-out
    );
  }, [value]);

  return (
    <Appear className={`${styles.wrap} m-rise`}>
      <fieldset className={styles.panel} onPointerEnter={onApproach} onFocus={onApproach}>
        <legend className="sr-only">分野で絞り込む</legend>
        {[{ id: "all" as const, label: "すべて", count: total }, ...fields].map(({ id, label, count }) => (
          <label
            key={id}
            ref={(node) => {
              if (node) cells.current.set(id, node);
              return () => void cells.current.delete(id);
            }}
            className={`${styles.cell} ${id === "all" ? styles.all : ""}`}
          >
            <input
              type="radio"
              name={name}
              value={id}
              checked={value === id}
              onChange={() => choose(id)}
              className={styles.input}
              aria-controls="works-list"
            />
            <span className={styles.plate} aria-hidden="true" />
            <WorkFieldIcon id={id} className={styles.icon} />
            <span className={styles.label}>{label}</span>
            <span className={styles.count}>
              <span className={styles.number}>{count}</span>
              <span className={styles.unit}>件</span>
            </span>
          </label>
        ))}
      </fieldset>
    </Appear>
  );
}
