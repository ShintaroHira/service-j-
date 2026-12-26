/*
 * WORKS: the sites KOMIKOMI built, as named by the client. They are listed in
 * works.json, in the order of the page. The texts say only what can be seen on
 * each site: no background, results or quotes are invented. With no works the
 * section is not shown.
 */
import type { StaticImageData } from "next/image";
import { shots } from "@/assets/images/works";
import worksList from "./works.json";

type WorkEntry = {
  /** Names the pictures (scripts/build-works-shots.mjs). */
  id: string;
  /** The site's name, as the site gives it. */
  title: string;
  /** The customer (the site's operator, from its footer or company profile), unless the title says it. */
  client?: string;
  industry: string;
  /** Where the customer is, when the site says so and it matters. */
  area?: string;
  /** One of the two: the pages in the site's menu, counted on the live site, or the type of site. */
  scope?: string;
  kind?: string;
  /** What the site offers, as it can be seen on the site. */
  body: string;
  url: string;
  /** For the capture script: a CSS selector of what covers the site's first view. */
  hide?: string;
  /** The customer's own words about KOMIKOMI, with their permission. */
  voice?: string;
};

export type Work = WorkEntry & { shot: { desktop: StaticImageData; phone?: StaticImageData } };

/** The page itself has this many cards, two rows on a computer; the others load on demand. */
export const FIRST_WORKS = 6;

export const works = {
  // Becomes 「制作実績・お客様の声」 once customers' own words are added.
  heading: "制作実績",
  lead: "KOMIKOMIが制作したホームページをご紹介します。",
  /** A work appears once it has a picture (scripts/build-works-shots.mjs). */
  items: (worksList as WorkEntry[]).flatMap((entry): Work[] => {
    const shot = shots[entry.id];
    return shot ? [{ ...entry, shot }] : [];
  }),
};
