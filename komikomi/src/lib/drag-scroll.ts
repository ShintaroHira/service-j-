/*
 * Lets a mouse push a sideways scroller as a finger does: press, pull, let go;
 * it runs on a little and comes to rest. Touch and trackpads scroll by
 * themselves and are left alone.
 *
 * While the mouse has the scroller, it carries `data-drag`: the CSS switches
 * scroll snapping off for that time, or the two would pull against each other.
 */

/** A press becomes a pull after this many pixels. */
const THRESHOLD = 4;
/** How long the last speed counts for the way it still runs (ms). */
const COAST = 220;
/** The speed is that of the last moments before letting go (ms). */
const RECENT = 90;
/** For browsers without the `scrollend` event (ms). */
const SETTLED = 800;

/**
 * `getRest` gives the place to come to rest, near the one the pull leads to.
 * Returns a cleanup function.
 */
export function dragToScroll(scroller: HTMLElement, getRest: (left: number) => number): () => void {
  let press: { pointer: number; x: number; left: number } | null = null;
  let track: { x: number; time: number }[] = [];
  let timer = 0;

  const settled = () => {
    window.clearTimeout(timer);
    scroller.removeEventListener("scrollend", settled);
    delete scroller.dataset.drag;
  };

  const onDown = (event: PointerEvent) => {
    settled();
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    // Hold it, should it still be running.
    scroller.scrollTo({ left: scroller.scrollLeft, behavior: "instant" });
    press = { pointer: event.pointerId, x: event.clientX, left: scroller.scrollLeft };
    track = [];
  };

  const onMove = (event: PointerEvent) => {
    if (!press || event.pointerId !== press.pointer) return;
    if (!(event.buttons & 1)) return onUp();
    const way = event.clientX - press.x;
    if (!scroller.dataset.drag) {
      if (Math.abs(way) < THRESHOLD) return;
      scroller.dataset.drag = "pulling";
      scroller.setPointerCapture(press.pointer);
    }
    track.push({ x: event.clientX, time: event.timeStamp });
    scroller.scrollLeft = press.left - way;
  };

  const onUp = (event?: PointerEvent) => {
    if (!press) return;
    press = null;
    if (!scroller.dataset.drag) return;

    const last = track.at(-1)!;
    const now = event?.timeStamp ?? last.time;
    const first = track.find((point) => now - point.time < RECENT);
    const speed = first && last.time > first.time ? (first.x - last.x) / (last.time - first.time) : 0;
    const left = getRest(scroller.scrollLeft + speed * COAST);
    if (Math.abs(left - scroller.scrollLeft) < 1) return settled();

    scroller.dataset.drag = "settling";
    scroller.addEventListener("scrollend", settled);
    timer = window.setTimeout(settled, SETTLED);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({ left, behavior: still ? "instant" : "smooth" });
  };

  // A picture would be picked up instead.
  const onDragStart = (event: DragEvent) => event.preventDefault();

  scroller.addEventListener("pointerdown", onDown);
  scroller.addEventListener("pointermove", onMove);
  scroller.addEventListener("pointerup", onUp);
  scroller.addEventListener("pointercancel", onUp);
  scroller.addEventListener("dragstart", onDragStart);
  return () => {
    settled();
    scroller.removeEventListener("pointerdown", onDown);
    scroller.removeEventListener("pointermove", onMove);
    scroller.removeEventListener("pointerup", onUp);
    scroller.removeEventListener("pointercancel", onUp);
    scroller.removeEventListener("dragstart", onDragStart);
  };
}
