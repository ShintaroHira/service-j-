"use client";

import { FIRST_WORKS, works, type WorkFieldId } from "@/content/works";
import { WorkCard } from "./WorkCard";

/**
 * The works that the page doesn't have from the start: those of one field, or,
 * without a field, all after the first ones. Loaded on demand (WorksList.tsx).
 */
export function WorksRest({ field }: { field?: WorkFieldId }) {
  const items = field ? works.items.filter((item) => item.field === field) : works.items.slice(FIRST_WORKS);
  // FIRST_WORKS fills whole rows, so the places in a row start again at 0.
  return items.map((item, index) => <WorkCard key={item.id} item={item} index={index} />);
}
