"use client";

import { getImageProps } from "next/image";
import { works } from "@/content/works";
import { WorkCard, SHOT_SIZES } from "./WorkCard";
import type { FieldChoice } from "./WorksFilter";

type Range = { field: FieldChoice; from: number; size: number };
export type WorksPageProps = Range & { turned: boolean };

const pick = ({ field, from, size }: Range) =>
  (field === "all" ? works.items : works.items.filter((item) => item.field === field)).slice(Math.max(0, from), from + size);

/** The cards of one page, with those of the other works loaded on demand (WorksList.tsx). */
export function WorksPage({ turned, ...range }: WorksPageProps) {
  return pick(range).map((item, index) => <WorkCard key={item.id} item={item} index={index} turned={turned} />);
}

/** Loads the pictures of a page before it is shown, unless the visitor saves data. */
export function loadPictures(range: Range) {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  for (const { shot } of pick(range)) {
    for (const view of ["desktop", "phone"] as const) {
      const src = shot[view];
      if (!src) continue;
      const { props } = getImageProps({ src, alt: "", sizes: SHOT_SIZES[view] });
      const image = new Image();
      image.fetchPriority = "low";
      image.sizes = props.sizes!;
      image.srcset = props.srcSet!;
    }
  }
}
