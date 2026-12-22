import { Fragment } from "react";
import { ASSUMED_OPEN, MARKER_CLOSE, MARKER_PATTERN, TBD_OPEN } from "@/content/markers";

/**
 * Renders copy that may contain content markers (see src/content/markers.ts):
 * an assumption shows as its text, an unknown fact as a highlighted
 * placeholder. Render inside a block-level element (not a `.text` flex box),
 * so that a placeholder stays inline with the text around it.
 */
export function Rich({ text }: { text: string }) {
  const parts = text.split(MARKER_PATTERN);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith(ASSUMED_OPEN)) {
          return <Fragment key={i}>{part.slice(ASSUMED_OPEN.length, -MARKER_CLOSE.length)}</Fragment>;
        }
        if (part.startsWith(TBD_OPEN)) {
          return (
            <mark key={i} className="tbd" title="公開前に確認・記入が必要な項目です">
              要確認：{part.slice(TBD_OPEN.length, -MARKER_CLOSE.length)}
            </mark>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

/** Lines separated by <br>, each line rendered with <Rich>. */
export function RichLines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          <Rich text={line} />
        </Fragment>
      ))}
    </>
  );
}
