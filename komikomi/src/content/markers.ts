/*
 * Content markers for facts that only the client can confirm.
 *
 *   TBD("…")      → 〔要確認：…〕  Unknown. Shown on the page as a highlighted
 *                                  placeholder until the client supplies it.
 *   ASSUMED("…")  → 〔仮：…〕     A reasonable assumption. Shown as normal
 *                                  text, but listed for confirmation.
 *
 * Replace a marker with the confirmed wording to resolve it. Every marker in
 * src/ is listed by `npm run check:content` (`-- --strict` fails while any
 * remain; run it before going live).
 */

export const TBD_OPEN = "〔要確認：";
export const ASSUMED_OPEN = "〔仮：";
export const MARKER_CLOSE = "〕";

export const TBD = (note: string) => `${TBD_OPEN}${note}${MARKER_CLOSE}`;
export const ASSUMED = (text: string) => `${ASSUMED_OPEN}${text}${MARKER_CLOSE}`;

/** Splits on markers; odd items are markers (with their opening token). */
export const MARKER_PATTERN = /(〔(?:要確認|仮)：[^〕]*〕)/;

/**
 * Text for places that cannot show a highlight (alt text, metadata, aria
 * labels): assumptions become their text, unknowns become 【要確認：…】.
 */
export function plain(text: string): string {
  return text
    .split(MARKER_PATTERN)
    .map((part) => {
      if (part.startsWith(ASSUMED_OPEN)) return part.slice(ASSUMED_OPEN.length, -MARKER_CLOSE.length);
      if (part.startsWith(TBD_OPEN)) return `【要確認：${part.slice(TBD_OPEN.length, -MARKER_CLOSE.length)}】`;
      return part;
    })
    .join("");
}
