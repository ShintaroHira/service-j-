/*
 * Content markers for facts that only the client can confirm.
 *
 *   TBD("…")      → ""           Unknown. Never shown: the code that uses it
 *                                  leaves the whole line out while it is empty.
 *                                  Do not use it inside a sentence.
 *   ASSUMED("…")  → 〔仮：…〕     A reasonable assumption. Shown as normal
 *                                  text, but listed for confirmation.
 *
 * Replace a marker with the confirmed wording to resolve it. Every marker in
 * src/ is listed by `npm run check:content` (`-- --strict` fails while any
 * remain; run it before going live).
 */

export const ASSUMED_OPEN = "〔仮：";
export const MARKER_CLOSE = "〕";

/** `note` says what is missing; only `npm run check:content` reads it. */
export function TBD(note: string): string {
  void note;
  return "";
}

export const ASSUMED = (text: string) => `${ASSUMED_OPEN}${text}${MARKER_CLOSE}`;

/** Splits on markers; odd items are markers (with their opening token). */
export const MARKER_PATTERN = /(〔仮：[^〕]*〕)/;

/**
 * Text for places that cannot show a highlight (alt text, metadata, aria
 * labels): assumptions become their text.
 */
export function plain(text: string): string {
  return text
    .split(MARKER_PATTERN)
    .map((part) => {
      if (part.startsWith(ASSUMED_OPEN)) return part.slice(ASSUMED_OPEN.length, -MARKER_CLOSE.length);
      return part;
    })
    .join("");
}
