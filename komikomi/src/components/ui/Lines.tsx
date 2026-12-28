import { Fragment } from "react";
import { Phrases } from "./Phrases";

/**
 * Centred lines, separated by <br>. In one <span>: the text elements around
 * them are flex containers, where each phrase would become a box of its own.
 */
export function Lines({ lines }: { lines: readonly string[] }) {
  return (
    <span>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          <Phrases text={line} />
        </Fragment>
      ))}
    </span>
  );
}
