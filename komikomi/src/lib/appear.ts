import { onOpened } from "./opening";

/*
 * Scroll-in ("appear") runtime. An element is rendered with the `appear`
 * class; it loses the class, once, when it scrolls into view. What moves,
 * and how, is up to the CSS (src/app/motion.css).
 */

/*
 * In view: past a line a little above the window's lower edge, so that the
 * move is seen. Everything above the window counts too: after a jump down the
 * page (a link, the End key) nothing above is left waiting.
 */
const ROOT_MARGIN = "100000px 0px -10% 0px";

let observer: IntersectionObserver | undefined;

function getObserver() {
  observer ??= new IntersectionObserver(
    (entries, self) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        self.unobserve(target);
        target.classList.remove("appear");
      }
    },
    { rootMargin: ROOT_MARGIN },
  );
  return observer;
}

/** Starts watching `element`; returns a cleanup function. */
export function observeAppear(element: HTMLElement): () => void {
  if (!element.classList.contains("appear")) return () => {};
  const io = getObserver();
  // Not under the closed stage of the opening: nobody would see it.
  const forget = onOpened(() => io.observe(element));
  return () => {
    forget();
    io.unobserve(element);
  };
}
