/*
 * The FAQ's two scroll animations.
 *
 *  - Reveal: each question glides in from the side as it scrolls into view
 *    (left, right, left … down the list) and each group's label fades up.
 *    Elements that arrive together follow one another 120ms apart.
 *  - Marks: a green ？ or ！ pops up beside every question or two on the way
 *    down. The question, side, glyph, size, tilt, shade and exact place are
 *    random. Scrolling back up fades the marks away.
 *
 * The styles are in Faq.module.css. Both functions return a cleanup.
 */

const REVEALED = "data-faq-in";
const ARMED = "data-faq-armed";
const STAGGER_MS = 120;

/** When each question started (or will start) to move, for the marks to wait on. */
const revealTimes = new WeakMap<Element, number>();

export function setupFaqReveal(sheet: HTMLElement): () => void {
  const elements = [...sheet.querySelectorAll<HTMLElement>("[data-faq-reveal]")];

  // Clear the delay on arrival, so that opening an answer never waits for it.
  const settle = (event: TransitionEvent) => {
    const element = event.target as HTMLElement;
    if (event.propertyName === "translate" && element.hasAttribute(REVEALED)) element.style.transitionDelay = "";
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        .forEach(({ target }, index) => {
          const delay = index * STAGGER_MS;
          (target as HTMLElement).style.transitionDelay = delay ? `${delay}ms` : "";
          revealTimes.set(target, Date.now() + delay);
          target.setAttribute(REVEALED, "");
          observer.unobserve(target);
        });
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.1 },
  );

  sheet.setAttribute(ARMED, "");
  sheet.addEventListener("transitionend", settle);
  for (const element of elements) if (!element.hasAttribute(REVEALED)) observer.observe(element);

  return () => {
    observer.disconnect();
    sheet.removeEventListener("transitionend", settle);
    sheet.removeAttribute(ARMED);
    for (const element of elements) element.style.transitionDelay = "";
  };
}

const GLYPHS = ["？", "？", "？", "！", "！"];
const COLOURS = ["#1c93d8", "#1c93d8", "#4fb0ea", "#4fb0ea", "#87ccf4"];
const MAX_MARKS = 10;
/** At least this long between two marks. */
const GAP_MS = 380;
/** How long a question takes to (nearly) finish its glide. */
const SETTLE_MS = 700;
/** A change of scroll direction counts after this distance (trackpad jitter). */
const TURN_PX = 24;
/** Sizes are in rem. */
const REM = 16;

type Row = { question: HTMLElement; card: HTMLElement; inView: boolean; due: boolean };
type Mark = { element: HTMLElement; state: "free" | "shown" | "fading"; animation?: Animation };
type Side = "left" | "right";
type Place = { x: number; y: number; size: number; wide: boolean };

const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
/** Questions until the next mark: usually the very next one. */
const nextTurn = () => (Math.random() < 0.6 ? 1 : 2);

export function setupFaqMarks(sheet: HTMLElement, className: string): () => void {
  const rows: Row[] = [...sheet.querySelectorAll<HTMLElement>("summary")].map((question) => ({
    question,
    card: question.parentElement as HTMLElement,
    inView: false,
    due: false,
  }));
  const rowOf = new Map<Element, Row>(rows.map((row) => [row.question, row]));
  const marks: Mark[] = [];
  const timers = new Set<number>();
  let goingDown = true;
  let anchorY = window.scrollY;
  let turnsLeft = 1;
  let lastShown = 0;
  let frame = 0;
  let width = window.innerWidth;

  const release = (mark: Mark) => {
    if (mark.animation) {
      mark.animation.onfinish = null;
      mark.animation.cancel();
      mark.animation = undefined;
    }
    mark.state = "free";
  };

  const takeMark = (): Mark | undefined => {
    const free = marks.find((mark) => mark.state === "free");
    if (free || marks.length >= MAX_MARKS) return free;
    const element = document.createElement("span");
    element.className = className;
    element.setAttribute("aria-hidden", "true");
    const mark: Mark = { element, state: "free" };
    marks.push(mark);
    return mark;
  };

  const shownOnScreen = () =>
    marks.filter((mark) => {
      if (mark.state !== "shown") return false;
      const box = mark.element.getBoundingClientRect();
      return box.bottom > 0 && box.top < window.innerHeight;
    }).length;

  const isCrowded = ({ x, y }: Place) =>
    marks.some((mark) => {
      if (mark.state !== "shown") return false;
      const box = mark.element.getBoundingClientRect();
      return Math.abs(box.left + box.width / 2 - x) < 64 && Math.abs(box.top + box.height / 2 - y) < 64;
    });

  /** How far the card still is from its resting place. */
  const glideOffset = (row: Row) => Number.parseFloat(getComputedStyle(row.card).translate) || 0;

  /** Milliseconds until the question has settled; it may not have started yet. */
  const settleWait = (row: Row) => {
    if (!row.card.hasAttribute(REVEALED)) return 200;
    return Math.max(0, (revealTimes.get(row.card) ?? 0) + SETTLE_MS - Date.now());
  };

  /** A random place beside the row, in viewport px. */
  const findPlace = (row: Row, side: Side): Place => {
    const offset = glideOffset(row);
    const bounds = sheet.getBoundingClientRect();
    const card = row.card.getBoundingClientRect();
    const question = row.question.getBoundingClientRect();
    const left = card.left - offset;
    const right = card.right - offset;
    const gutter = side === "left" ? left - bounds.left : bounds.right - right;

    if (gutter >= 80) {
      // Out in the white gutter, clear of the card and of the sheet's edge.
      const size = between(1.9, 2.5) * REM;
      const away = Math.max(Math.min(gutter * between(0.36, 0.6), gutter - size / 2 - 8), size / 2 + 6);
      const x = side === "left" ? left - away : right + away;
      return { x, y: question.top + question.height * between(0.3, 0.7), size, wide: true };
    }
    const size = between(1.2, 1.5) * REM;
    if (side === "left") {
      // On the card's left edge, level with the question.
      return { x: left + between(2, 5), y: question.top + question.height * between(0.35, 0.65), size, wide: false };
    }
    // At the card's top right corner, clear of the +/− disc.
    return { x: right - between(2, 5), y: card.top + between(0, 4), size, wide: false };
  };

  const show = (row: Row): boolean => {
    const now = Date.now();
    if (now - lastShown < GAP_MS) return false;
    const sides: Side[] = Math.random() < 0.5 ? ["left", "right"] : ["right", "left"];
    const place = sides.map((side) => findPlace(row, side)).find((candidate) => !isCrowded(candidate));
    if (!place || shownOnScreen() >= (place.wide ? 4 : 3)) return false;
    const mark = takeMark();
    if (!mark) return false;

    const { element } = mark;
    if (element.parentNode !== row.question) row.question.append(element);
    const question = row.question.getBoundingClientRect();
    element.textContent = pick(GLYPHS);
    element.style.setProperty("--size", `${place.size}px`);
    element.style.setProperty("--tilt", `${between(-18, 18).toFixed(1)}deg`);
    element.style.setProperty("--shade", pick(COLOURS));
    element.style.left = `${(place.x - (question.left - glideOffset(row)) - place.size / 2).toFixed(1)}px`;
    element.style.top = `${(place.y - question.top - place.size / 2).toFixed(1)}px`;

    mark.state = "shown";
    mark.animation = element.animate(
      [
        { opacity: 0, translate: "0px 14px", scale: "0.55" },
        { opacity: 1, translate: "0px -2px", scale: "1.06", offset: 0.65 },
        { opacity: 1, translate: "0px 0px", scale: "1" },
      ],
      { duration: 560, easing: "cubic-bezier(0.25, 0.8, 0.3, 1)", fill: "forwards" },
    );
    lastShown = now;
    return true;
  };

  /**
   * A due mark waits for its question to settle and for the gap since the last
   * mark. If it is refused, the next question takes the turn.
   */
  const showWhenReady = (row: Row, attempt = 0) => {
    if (!row.due) return;
    const wait = Math.max(settleWait(row), GAP_MS - (Date.now() - lastShown));
    if (wait > 0 && attempt <= 14) {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        if (row.inView && goingDown) {
          showWhenReady(row, attempt + 1);
        } else {
          row.due = false;
          turnsLeft = 0;
        }
      }, wait);
      timers.add(timer);
      return;
    }
    row.due = false;
    if (wait > 0 || !show(row)) turnsLeft = 0;
  };

  const questionArrived = (row: Row) => {
    if (!goingDown) return;
    turnsLeft -= 1;
    if (turnsLeft > 0) return;
    turnsLeft = nextTurn();
    row.due = true;
    showWhenReady(row);
  };

  const fadeAll = () => {
    marks
      .filter((mark) => mark.state === "shown")
      .forEach((mark, index) => {
        const { opacity, translate, scale } = getComputedStyle(mark.element);
        const from = {
          opacity,
          translate: translate === "none" ? "0px 0px" : translate,
          scale: scale === "none" ? "1" : scale,
        };
        mark.state = "fading";
        mark.animation?.cancel();
        mark.animation = mark.element.animate([from, { opacity: 0, translate: "0px 6px", scale: "0.85" }], {
          duration: 520,
          delay: index * 60,
          easing: "ease-out",
          // "both": it stays visible while it waits for its turn to fade.
          fill: "both",
        });
        mark.animation.onfinish = () => release(mark);
      });
  };

  /** Heading down again: bring one mark back, low on the screen. */
  const showOneAgain = () => {
    const visible = rows.filter((row) => row.inView);
    if (!visible.length || shownOnScreen() > 0) return;
    const low = visible.filter((row) => {
      const { top } = row.question.getBoundingClientRect();
      return top > window.innerHeight * 0.4 && top < window.innerHeight * 0.85;
    });
    lastShown = 0;
    show(low.length ? pick(low) : visible[visible.length - 1]);
    turnsLeft = nextTurn();
  };

  const handleFrame = () => {
    frame = 0;
    const y = window.scrollY;
    const moved = y - anchorY;
    if (goingDown ? moved > 0 : moved < 0) {
      anchorY = y;
    } else if (Math.abs(moved) > TURN_PX) {
      goingDown = !goingDown;
      anchorY = y;
      if (goingDown) showOneAgain();
      else fadeAll();
    }
    // Marks far off the screen can be used again.
    for (const mark of marks) {
      if (mark.state === "free") continue;
      const box = mark.element.getBoundingClientRect();
      if (box.bottom < -120 || box.top > window.innerHeight + 120) release(mark);
    }
  };
  const handleScroll = () => {
    if (!frame) frame = requestAnimationFrame(handleFrame);
  };

  // Only a new width moves the cards; a phone's address bar changes the height.
  const handleResize = () => {
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    marks.forEach(release);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const row = rowOf.get(entry.target);
        if (!row) continue;
        const arrived = entry.isIntersecting && !row.inView;
        row.inView = entry.isIntersecting;
        if (arrived) questionArrived(row);
      }
    },
    { rootMargin: "0px 0px -15% 0px", threshold: 0 },
  );
  for (const row of rows) observer.observe(row.question);
  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", handleResize);

  return () => {
    observer.disconnect();
    window.removeEventListener("scroll", handleScroll);
    window.removeEventListener("resize", handleResize);
    cancelAnimationFrame(frame);
    timers.forEach((timer) => window.clearTimeout(timer));
    for (const mark of marks) {
      release(mark);
      mark.element.remove();
    }
  };
}
