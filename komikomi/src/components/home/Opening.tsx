"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import logo from "@/assets/images/logo.png";
import { Img } from "@/components/ui/Img";
import { openingState, setOpeningState } from "@/lib/opening";
import styles from "./Opening.module.css";

/*
 * The opening of the home page. Pieces of glass and the words of the service
 * come in on one orbit and become the logo, stroke by stroke
 * (lib/opening-scene.ts). Then the stage opens, the logo goes to its place in
 * the header, and the hero makes its entrance.
 *
 * - Whether there is one is decided before the first paint (lib/opening.ts).
 *   The page lies under the stage from the start, complete and readable for
 *   search engines and screen readers.
 * - A click, a tap, a key or scrolling ends it.
 * - Not in time (no script, no picture)? Then the page simply shows.
 */
type OpeningProps = {
  /** Under the logo; the last part is set in blue. */
  caption: readonly string[];
  /** What the service is. */
  line: string;
  /** They ride on the orbit and go into the logo. */
  words: readonly string[];
};

const SIZES = "(max-width: 820px) 78vw, 620px";

/** Seconds the finished logo stands. */
const STAND = 1;
/** How much faster it runs from the second time on. */
const HURRY = 1.9;
/** ms: also when the page has taken this long to get ready. */
const LATE = 2500;
/** ms: for the picture and the letters to come in, for the way of the logo, for the hero's entrance. */
const [WAIT, FLIGHT, ENTRANCE] = [2500, 1150, 2800];
/** Loaded early, but only when there is an opening. */
const scenery = typeof document !== "undefined" && openingState() ? import("@/lib/opening-scene") : undefined;
const SKIPS = ["click", "keydown", "wheel", "touchmove"] as const;

const within = (promise: Promise<unknown>, ms: number) =>
  Promise.race([promise, new Promise((_, reject) => setTimeout(reject, ms))]);

/** The logo's way to its place in the header: a light curve. Over the film it turns white, as the header's is. */
function fly(mark: HTMLElement, target: HTMLElement, landed: () => void) {
  const [from, to] = [mark.getBoundingClientRect(), target.getBoundingClientRect()];
  const slow = (t: number, power: number) => (t < 0.5 ? (2 * t) ** power / 2 : 1 - (2 - 2 * t) ** power / 2);
  const frames = Array.from({ length: 31 }, (_, index) => {
    const [along, up] = [slow(index / 30, 3.4), slow(index / 30, 2.6)];
    const size = 1 + (to.width / from.width - 1) * slow(index / 30, 3);
    return { transform: `translate(${(to.left - from.left) * along}px, ${(to.top - from.top) * up}px) scale(${size})` };
  });
  target.style.opacity = "0";
  mark.animate(frames, { duration: FLIGHT, fill: "forwards" }).finished.then(landed, landed);
  if (document.querySelector("[data-header-overlay]")) {
    mark.lastElementChild?.animate({ opacity: [0, 1] }, { delay: FLIGHT * 0.08, duration: FLIGHT * 0.34, easing: "ease-in-out", fill: "both" });
  }
}

/* React's development mode runs every effect twice: what the first run found. */
let interrupted: ReturnType<typeof openingState>;

export function Opening({ caption, line, words }: OpeningProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);

  useLayoutEffect(() => {
    const [stage, canvas, mark] = [stageRef.current, canvasRef.current, logoRef.current];
    const image = mark?.querySelector("img");
    const state = openingState() ?? interrupted;
    if (!stage || !canvas || !mark || !image || !state) return setOver(true);

    const speed = state === "short" || performance.now() > LATE ? HURRY : 1;
    const gone = new AbortController();
    const timers: number[] = [];
    let frame = 0;
    let target: HTMLElement | null = null;
    let play: ((now: number) => void) | undefined;
    let [clock, last] = [0, 0];
    let opening = false;
    let begun = 0; // when the stage began to move

    /** The stage opens. */
    const open = () => {
      if (opening) return;
      opening = true;
      stage.dataset.open = "";
      setOpeningState("open");
      timers.push(
        window.setTimeout(() => {
          target?.style.removeProperty("opacity");
          setOpeningState(undefined);
        }, ENTRANCE),
      );
      if (!play) setOver(true); // nothing has been drawn yet: the page shows at once
    };

    const send = () => {
      target = document.querySelector<HTMLElement>("header .site-logo");
      if (!target?.offsetWidth) return;
      fly(mark, target, () => {
        target?.style.removeProperty("opacity");
        mark.hidden = true;
      });
    };

    const skip = (event: Event) => {
      if (event instanceof KeyboardEvent && ["Shift", "Control", "Alt", "Meta"].includes(event.key)) return;
      open();
    };

    const start = async () => {
      const { createScene, OPENING, WHOLE } = await (scenery ?? import("@/lib/opening-scene"));
      const family = getComputedStyle(stage).fontFamily;
      const text = [...words, ...caption, line].join("");
      const letters = Promise.all([document.fonts.load(`500 16px ${family}`, text), document.fonts.load(`700 16px ${family}`, text)]);
      await Promise.all([within(image.decode(), WAIT), within(letters, 900).catch(() => {})]);
      if (gone.signal.aborted || opening) return;

      const scene = createScene(canvas, image, words, family);
      const fit = () => {
        const box = mark.getBoundingClientRect();
        scene.fit(stage.clientWidth, stage.clientHeight, box);
      };
      fit();
      window.addEventListener("resize", () => !opening && fit(), { signal: gone.signal });

      const step = (now: number) => {
        const passed = last ? Math.min(0.05, (now - last) / 1000) : 0; // no jumps when the browser is busy
        last = now;
        clock += passed * speed;
        const whole = clock >= WHOLE;
        if (whole && !opening) stage.dataset.whole = "";
        if (opening && !begun) {
          // The page's first picture may take a moment: the stage and the logo set off together after it.
          begun = now;
          requestAnimationFrame(send);
        }
        const opened = opening ? (now - begun) / 1000 : -1;
        scene.draw(clock, opened, whole);
        if (opened >= OPENING) return setOver(true);
        if (clock >= WHOLE + STAND) open();
        frame = requestAnimationFrame(play!);
      };
      play = (now) => {
        try {
          step(now);
        } catch {
          // It cannot be drawn (a window without a size, for one): the page must not stay covered.
          open();
          setOver(true);
        }
      };
      stage.dataset.running = "";
      frame = requestAnimationFrame(play);
    };

    stage.style.setProperty("--speed", String(speed));
    setOpeningState("playing");
    for (const type of SKIPS) window.addEventListener(type, skip, { signal: gone.signal, passive: true });
    start().catch(open);

    return () => {
      gone.abort();
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      target?.style.removeProperty("opacity");
      setOpeningState(undefined);
      if (opening) return;
      interrupted = state;
      queueMicrotask(() => (interrupted = undefined));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- plays once, with the words it came with
  }, []);

  if (over) return null;
  return (
    <div ref={stageRef} className={styles.stage}>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <span className={styles.wait} />
      <div ref={logoRef} className={styles.logo} aria-hidden="true">
        <Img src={logo} alt="" sizes={SIZES} loading="lazy" fetchPriority="high" className={styles.blue} />
        <Img src={logo} alt="" sizes={SIZES} loading="lazy" className={styles.white} />
      </div>
      <div className={styles.text} aria-hidden="true">
        <p className={styles.caption}>
          {caption.map((part, index) => (
            <span key={part} className={index === caption.length - 1 ? styles.accent : undefined}>
              {[...part].map((letter, at) => (
                <span key={at} className={styles.letter} style={{ "--i": caption.slice(0, index).join("").length + at } as CSSProperties}>
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </p>
        <p className={styles.line}>{line}</p>
      </div>
      <button type="button" className={styles.skip} aria-label="オープニングをスキップ">
        <span className={styles.bar} />
        SKIP
      </button>
    </div>
  );
}
