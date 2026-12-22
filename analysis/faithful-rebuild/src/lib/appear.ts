/*
 * Scroll-in ("appear") animation runtime.
 *
 * Mirrors the original site: an element is rendered with the `appear` class,
 * which holds its start state (e.g. `opacity: 0; translate: 0 20px`) together
 * with the duration and easing of the entrance. As soon as any part of the
 * element enters the viewport it moves to its resting state, animated with
 * the transition settings of the start state. Each element animates once.
 */

const TRANSITION_PROPERTIES = [
  "transition-property",
  "transition-duration",
  "transition-timing-function",
  "transition-delay",
  "transition-behavior",
] as const;

let observer: IntersectionObserver | undefined;

function reveal(element: HTMLElement) {
  const start = getComputedStyle(element);
  const inlineStyle = element.getAttribute("style");

  // Carry the start state's transition over to the resting state …
  for (const property of TRANSITION_PROPERTIES) {
    element.style.setProperty(property, start.getPropertyValue(property));
  }
  element.classList.remove("appear");
  // … commit the style change so the transition starts with those settings …
  void getComputedStyle(element).transitionDuration;
  // … then restore the element's own transition for later interactions.
  if (inlineStyle === null) element.removeAttribute("style");
  else element.setAttribute("style", inlineStyle);
}

function getObserver() {
  observer ??= new IntersectionObserver((entries, self) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      self.unobserve(entry.target);
      reveal(entry.target as HTMLElement);
    }
  });
  return observer;
}

/** Starts watching `element`; returns a cleanup function. */
export function observeAppear(element: HTMLElement): () => void {
  if (!element.classList.contains("appear")) return () => {};
  const io = getObserver();
  io.observe(element);
  return () => io.unobserve(element);
}
