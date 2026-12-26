"use client";

import { FIRST_WORKS, works } from "@/content/works";
import { WorkCard } from "./WorkCard";

/** The works after the first ones. Loaded when 「もっと見る」 is pressed (WorksList.tsx). */
export function WorksRest() {
  return works.items
    .slice(FIRST_WORKS)
    .map((item, index) => <WorkCard key={item.id} item={item} index={FIRST_WORKS + index} />);
}
