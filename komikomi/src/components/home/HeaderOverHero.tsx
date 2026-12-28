"use client";

import { useLayoutEffect, useRef } from "react";

/*
 * Tells the site header that the hero is behind it, so the header turns
 * transparent over the video (SiteHeader.module.css and HeaderMenu.module.css
 * read `html:has([data-header-overlay])`).
 *
 * This is a 1px marker at the hero's bottom edge, one header height up (on
 * phones: where the copy starts; Hero.module.css). While the marker is below
 * the top of the window, the video still fills the space behind the header.
 * Once it has scrolled above, the next section (on phones the copy) is behind
 * the header, which goes back to white.
 *
 * The attribute is in the server HTML, so the first paint (at the top of the
 * page) already has the transparent header. It is removed when this page is
 * hidden: Next keeps a page the visitor left in the DOM, hidden by React's
 * <Activity>, and the layout-effect cleanup runs before it is hidden. Without
 * that, the next page's header would stay transparent.
 */
export function HeaderOverHero({ className }: { className: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const marker = ref.current;
    if (!marker) return;
    const update = (bottom: number) => marker.toggleAttribute("data-header-overlay", bottom > 0);
    // Right away (also when the page is shown again), then on every crossing.
    update(marker.getBoundingClientRect().bottom);
    const observer = new IntersectionObserver(([entry]) => update(entry.boundingClientRect.bottom), {
      // Everything below the window counts as inside it. Otherwise a jump from
      // the top of a phone (marker below the window) to far down the page
      // (marker above it) would cross nothing, and the header would stay white
      // on transparent.
      rootMargin: "0px 0px 100000px 0px",
    });
    observer.observe(marker);
    return () => {
      observer.disconnect();
      marker.removeAttribute("data-header-overlay");
    };
  }, []);

  return <span ref={ref} className={className} data-header-overlay="" aria-hidden="true" />;
}
