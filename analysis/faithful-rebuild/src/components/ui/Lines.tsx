import { Fragment } from "react";

/**
 * Renders lines separated by <br>, without wrapper elements: the text
 * elements are flex containers, so the lines must stay plain text nodes.
 */
export function Lines({ lines, trailingBreak = false }: { lines: readonly string[]; trailingBreak?: boolean }) {
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line}
        </Fragment>
      ))}
      {trailingBreak && <br />}
    </>
  );
}
