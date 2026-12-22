/**
 * Disclosure (accordion) controller, ported from the original site's
 * `sd-toggle` element so the FAQ opens and closes exactly the same way:
 *
 *  - the root carries `data-open` while open, and `data-toggle-closing`
 *    while it animates shut (CSS collapses the content and flips the
 *    arrow when the root is not open, or is closing);
 *  - opening measures the collapsed and the natural height, then lets the
 *    content's own CSS transition run between the two;
 *  - closing does the reverse; the inline height is cleared when the
 *    `transitionend` for `height` arrives, or after duration + delay + 50ms;
 *  - while collapsed, the content is `inert` and `aria-hidden`.
 */

type Status = "closed" | "opening" | "open" | "closing";

const OPEN = "data-open";
const CLOSING = "data-toggle-closing";

/** Forces a synchronous layout, like the original's `document.body.offsetHeight`. */
function flushLayout() {
  void document.body.offsetHeight;
}

export function setupToggle(root: HTMLElement, trigger: HTMLElement, content: HTMLElement) {
  let status: Status = root.hasAttribute(OPEN) ? "open" : "closed";
  let transition: { cancel: () => void; finish: () => void } | null = null;
  let resyncFrame: number | null = null;

  const isCollapsed = () => {
    const style = window.getComputedStyle(content);
    if (style.display === "none" || style.visibility === "hidden") return true;
    return content.offsetHeight === 0 && style.overflowY !== "visible";
  };

  const applyClosedA11yState = () => {
    const collapsed = isCollapsed();
    content.inert = collapsed;
    if (collapsed) content.setAttribute("aria-hidden", "true");
    else content.removeAttribute("aria-hidden");
  };

  const onTransitionEnd = (done: () => void) => {
    const style = window.getComputedStyle(content);
    const duration = (Number.parseFloat(style.transitionDuration) || 0) * 1000;
    const delay = (Number.parseFloat(style.transitionDelay) || 0) * 1000;

    const handleEnd = (event: TransitionEvent) => {
      if (event.target === content && event.propertyName === "height") finish();
    };
    const cancel = () => {
      content.removeEventListener("transitionend", handleEnd);
      clearTimeout(timer);
      transition = null;
    };
    const finish = () => {
      if (transition?.finish !== finish) return;
      cancel();
      done();
    };
    const timer = setTimeout(finish, duration + delay + 50);
    content.addEventListener("transitionend", handleEnd);
    transition = { cancel, finish };
  };

  const open = () => {
    if (!(status === "closed" || status === "closing")) return;
    const from = status === "closing" ? window.getComputedStyle(content).height : undefined;
    status = "opening";
    transition?.cancel();
    trigger.setAttribute("aria-expanded", "true");
    content.removeAttribute("aria-hidden");
    content.inert = false;
    content.style.transition = "none";
    content.style.height = "";
    root.setAttribute(OPEN, "");
    root.setAttribute(CLOSING, "");
    const start = from ?? window.getComputedStyle(content).height;
    root.removeAttribute(CLOSING);
    const end = window.getComputedStyle(content).height;
    content.style.height = start;
    flushLayout();
    content.style.transition = "";
    content.style.height = end;
    onTransitionEnd(() => {
      content.style.transition = "none";
      content.style.height = "";
      content.style.transition = "";
      status = "open";
    });
  };

  const close = () => {
    if (!(status === "open" || status === "opening")) return;
    status = "closing";
    transition?.cancel();
    content.style.transition = "none";
    content.style.height = "";
    root.removeAttribute(CLOSING);
    const start = window.getComputedStyle(content).height;
    root.setAttribute(CLOSING, "");
    const end = window.getComputedStyle(content).height;
    trigger.setAttribute("aria-expanded", "false");
    applyClosedA11yState();
    content.style.height = start;
    root.removeAttribute(CLOSING);
    flushLayout();
    content.style.transition = "";
    content.style.height = end;
    root.setAttribute(CLOSING, "");
    onTransitionEnd(() => {
      content.style.transition = "none";
      content.style.height = "";
      content.style.transition = "";
      root.removeAttribute(OPEN);
      root.removeAttribute(CLOSING);
      status = "closed";
      applyClosedA11yState();
    });
  };

  const toggle = () => {
    if (status === "open" || status === "opening") close();
    else open();
  };

  const handleClick = (event: MouseEvent) => {
    event.preventDefault();
    toggle();
  };

  // Enter and Space act on key-down, as on the original.
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle();
    }
  };

  // Re-check the collapsed state when the layout changes while closed.
  const resizeObserver =
    typeof ResizeObserver === "undefined"
      ? null
      : new ResizeObserver(() => {
          if (status === "closed") applyClosedA11yState();
        });
  const handleResize = () => {
    if (resyncFrame !== null) return;
    resyncFrame = requestAnimationFrame(() => {
      resyncFrame = null;
      if (status === "closed") applyClosedA11yState();
    });
  };

  trigger.setAttribute("aria-expanded", status === "open" ? "true" : "false");
  if (status === "closed") applyClosedA11yState();
  resizeObserver?.observe(content);
  window.addEventListener("resize", handleResize);
  trigger.addEventListener("click", handleClick);
  trigger.addEventListener("keydown", handleKeyDown);

  return () => {
    trigger.removeEventListener("click", handleClick);
    trigger.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("resize", handleResize);
    resizeObserver?.disconnect();
    if (resyncFrame !== null) cancelAnimationFrame(resyncFrame);
    transition?.finish();
  };
}
