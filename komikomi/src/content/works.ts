/*
 * WORKS: the sites KOMIKOMI built, as named by the client. They are listed in
 * works.json, in the order of the page. The texts say only what can be seen on
 * each site: no background, results or quotes are invented. With no works the
 * section is not shown.
 */
import type { StaticImageData } from "next/image";
import { shots } from "@/assets/images/works";
import worksList from "./works.json";

/**
 * 分野: the fields visitors can choose from, in the order of the panel. A site
 * is filed under one field, by what the business does, not by whom it serves.
 */
const FIELDS = {
  food: "飲食・食品",
  beauty: "美容・健康",
  medical: "医療・福祉",
  housing: "建設・不動産",
  making: "ものづくり",
  goods: "小売・ブランド",
  it: "IT・デジタル",
  finance: "コンサル・金融",
  business: "人材・ビジネス",
  education: "教育・文化",
  leisure: "観光・エンタメ",
  ceremony: "冠婚葬祭",
} as const;

export type WorkFieldId = keyof typeof FIELDS;

type WorkEntry = {
  /** Names the pictures (scripts/build-works-shots.mjs). */
  id: string;
  /** The site's name, as the site gives it. */
  title: string;
  /** The customer (the site's operator, from its footer or company profile), unless the title says it. */
  client?: string;
  field: WorkFieldId;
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

/** The page itself has this many cards: a page of the list on a computer (WorksList.tsx). The others load on demand. */
export const FIRST_WORKS = 6;

/** A work appears once it has a picture (scripts/build-works-shots.mjs). */
const items = (worksList as WorkEntry[]).flatMap((entry): Work[] => {
  // The JSON isn't type-checked: a typo would hide the work from its field.
  if (!Object.hasOwn(FIELDS, entry.field)) throw new Error(`works.json: ${entry.id} has no known field`);
  const shot = shots[entry.id];
  return shot ? [{ ...entry, shot }] : [];
});

export type WorkField = { id: WorkFieldId; label: string; count: number };

export const works = {
  // Becomes 「制作実績・お客様の声」 once customers' own words are added.
  heading: "制作実績",
  lead: "KOMIKOMIが制作したホームページをご紹介します。",
  hint: "分野を選ぶと、近い業種の実績だけをご覧いただけます。",
  items,
  /** The fields that have a work, with the number of their works. */
  fields: (Object.entries(FIELDS) as [WorkFieldId, string][])
    .map(([id, label]): WorkField => ({ id, label, count: items.filter((item) => item.field === id).length }))
    .filter(({ count }) => count > 0),
};
