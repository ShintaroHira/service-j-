"use client";

import { useEffect } from "react";

/**
 * Keeps 「戻る」 and 「進む」 working after a section link (/#price, #top).
 *
 * These links are plain anchors, so the browser itself adds their entry to the
 * history, without the state by which Next's router knows an entry. The router
 * skips such an entry: coming back to it changed the address, but not the
 * page. It is on the same page as the entry before, so it gets that one's state.
 */
export function SectionHistory() {
  useEffect(() => {
    /** The state of the entry on which a section link was clicked. */
    let state: unknown = null;

    const remember = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link?.hash && link.pathname === location.pathname) state = history.state;
    };
    const fill = () => {
      if (history.state === null && state !== null) history.replaceState(state, "");
      state = null;
    };

    document.addEventListener("click", remember, { capture: true });
    // Both come after such a click; a second click on the same link has no hashchange.
    window.addEventListener("popstate", fill);
    window.addEventListener("hashchange", fill);
    return () => {
      document.removeEventListener("click", remember, { capture: true });
      window.removeEventListener("popstate", fill);
      window.removeEventListener("hashchange", fill);
    };
  }, []);

  return null;
}
