import type { CSSProperties, ReactNode } from "react";
import mapSmall from "@/assets/images/japan-dots-s.svg";
import map from "@/assets/images/japan-dots.svg";
import styles from "./Scenery.module.css";

/*
 * The page's background, in the style of the client's own site
 * company-site-xi-vert.vercel.app: white to pale sky with a fine grid of dots,
 * large soft shapes that lean in from the margins, waves between sections, and
 * a few thin streaks of light.
 *
 *   <Sky>      stays in place behind every page: the ground, the dots, Japan
 *              in dots, a few meteors
 *   <Scenery>  goes around the content
 *   <Scene>    one section with its shapes, which scroll with it
 *
 * All of it is decoration only and takes no part in the layout.
 */

type Side = "left" | "right";

/**
 * `y`: the shape's centre in the section, in % of its height, or a length from
 * its upper edge. Sizes and `out` (how far the shape lies outside the window)
 * count in --unit, about 1% of the window.
 */
type Y = number | `${number}px`;
type Shape =
  | { kind: "blob"; y: Y; side: Side; out: number; size: number; form: 1 | 2 | 3; look: "sky" | "aqua" | "lilac"; line?: true }
  | { kind: "wave"; y: Y; flip?: true }
  | { kind: "beam"; y: Y; side: Side; out: number; pale?: true }
  | { kind: "spark"; y: Y; side: Side; out: number; small?: true };

/** `trail`: more shapes follow further down when the section grows very long (WORKS opened). */
type Look = { tone?: "sky"; trail?: true; shapes: readonly Shape[] };

/** One large shape at a time on each side, never two on top of each other, and nothing under a title. */
const LOOKS = {
  solution: {
    shapes: [
      { kind: "blob", y: 38, side: "left", out: 14, size: 44, form: 1, look: "sky", line: true },
      { kind: "beam", y: 16, side: "right", out: -5 },
      { kind: "blob", y: 88, side: "right", out: 12, size: 34, form: 2, look: "lilac" },
      { kind: "spark", y: 46, side: "right", out: -9 },
    ],
  },
  support: {
    tone: "sky",
    shapes: [
      { kind: "beam", y: 20, side: "left", out: -5, pale: true },
      { kind: "blob", y: 60, side: "left", out: 15, size: 31, form: 3, look: "aqua" },
      { kind: "spark", y: 58, side: "right", out: -7, small: true },
      { kind: "wave", y: 99 },
    ],
  },
  feature: {
    shapes: [
      { kind: "blob", y: 43, side: "right", out: 14, size: 42, form: 3, look: "aqua", line: true },
      { kind: "spark", y: 36, side: "left", out: -8 },
      { kind: "beam", y: 56, side: "left", out: -4 },
      { kind: "blob", y: 93, side: "left", out: 12, size: 36, form: 2, look: "sky" },
    ],
  },
  compare: {
    shapes: [
      { kind: "beam", y: 18, side: "right", out: -5, pale: true },
      { kind: "blob", y: 54, side: "right", out: 13, size: 36, form: 1, look: "lilac" },
      { kind: "wave", y: 100, flip: true },
    ],
  },
  works: {
    trail: true,
    shapes: [
      { kind: "blob", y: "640px", side: "left", out: 14, size: 42, form: 1, look: "sky", line: true },
      { kind: "beam", y: "460px", side: "right", out: -4 },
      { kind: "blob", y: "1240px", side: "right", out: 14, size: 40, form: 3, look: "aqua" },
      { kind: "spark", y: "1170px", side: "left", out: -7 },
    ],
  },
  price: {
    tone: "sky",
    shapes: [
      { kind: "blob", y: 13, side: "left", out: 12, size: 36, form: 2, look: "lilac" },
      { kind: "blob", y: 54, side: "right", out: 14, size: 38, form: 1, look: "sky", line: true },
      { kind: "beam", y: 62, side: "left", out: -4 },
      { kind: "wave", y: 100 },
    ],
  },
  assurance: {
    shapes: [
      { kind: "blob", y: 46, side: "right", out: 13, size: 36, form: 2, look: "lilac" },
      { kind: "spark", y: 44, side: "left", out: -8 },
      { kind: "blob", y: 80, side: "left", out: 14, size: 38, form: 3, look: "sky", line: true },
    ],
  },
  faq: {
    shapes: [
      { kind: "blob", y: "290px", side: "right", out: 13, size: 36, form: 2, look: "lilac" },
      { kind: "blob", y: "410px", side: "left", out: 12, size: 30, form: 1, look: "sky", line: true },
      { kind: "wave", y: 102, flip: true },
    ],
  },
  page: {
    shapes: [
      { kind: "blob", y: 14, side: "left", out: 14, size: 40, form: 1, look: "sky", line: true },
      { kind: "beam", y: 8, side: "right", out: -5 },
      { kind: "blob", y: 40, side: "right", out: 13, size: 36, form: 2, look: "lilac" },
      { kind: "beam", y: 58, side: "left", out: -4, pale: true },
      { kind: "wave", y: 98 },
    ],
  },
} as const satisfies Record<string, Look>;

const BLOBS = {
  1: "M553 276C552 338 523 459 472 496C420 533 312 504 245 499C178 494 95 512 70 466C44 419 55 290 91 221C128 152 224 69 289 53C353 38 433 89 477 126C521 164 554 214 553 276Z",
  2: "M556 296C553 372 475 471 423 514C370 557 298 565 242 552C186 539 119 498 87 434C56 370 33 225 54 167C76 109 152 104 217 85C281 67 384 22 441 57C498 92 559 219 556 296Z",
  3: "M591 345C592 405 465 448 406 480C347 511 288 549 238 534C189 520 135 443 107 390C79 338 50 273 69 219C88 165 166 84 222 67C277 50 339 71 400 117C462 163 591 285 591 345Z",
};

const METEORS = [
  { left: "92%", top: "12%", delay: "2s" },
  { left: "100%", top: "46%", delay: "9s" },
  { left: "40%", top: "10%", delay: "16s" },
];

/** In the page's frame (SiteChrome), behind everything. */
export function Sky() {
  return (
    <div className={styles.sky} aria-hidden="true">
      {/* The colours of the shapes, shared by all of them. */}
      <svg className={styles.paints} focusable="false">
        <defs>
          <Paint id="sky" from="#c3e2fc" to="#8ecbf8" a={0.34} b={0.5} />
          <Paint id="aqua" from="#c4ebfa" to="#90d5f6" a={0.34} b={0.48} />
          <Paint id="lilac" from="#d5dcfd" to="#a9c6fa" a={0.4} b={0.46} />
          <linearGradient id="scenery-wave" x1="0" y1="0" x2="1" y2="0.7">
            <stop offset="0" stopColor="#9fd3fa" stopOpacity="0.5" />
            <stop offset="0.5" stopColor="#cbe7fd" stopOpacity="0.3" />
            <stop offset="1" stopColor="#97d5f8" stopOpacity="0.52" />
          </linearGradient>
          <linearGradient id="scenery-veil" x1="0" y1="0.8" x2="1" y2="0">
            <stop offset="0" stopColor="#d3dcfd" stopOpacity="0.1" />
            <stop offset="0.45" stopColor="#c5dbfd" stopOpacity="0.42" />
            <stop offset="1" stopColor="#d3dcfd" stopOpacity="0.16" />
          </linearGradient>
        </defs>
      </svg>
      <div className={styles.map}>
        <picture>
          <source media="(max-width: 1023px), (max-height: 639px)" srcSet={mapSmall.src} width={mapSmall.width} height={mapSmall.height} />
          <img src={map.src} alt="" width={map.width} height={map.height} decoding="async" />
        </picture>
      </div>
      {METEORS.map(({ delay, ...place }) => (
        <span key={delay} className={styles.meteor} style={{ ...place, "--d": delay } as CSSProperties} />
      ))}
    </div>
  );
}

function Paint({ id, from, to, a, b }: { id: string; from: string; to: string; a: number; b: number }) {
  return (
    <linearGradient id={`scenery-${id}`} x1="0.7" y1="0" x2="0.3" y2="1">
      <stop offset="0" stopColor={from} stopOpacity={a} />
      <stop offset="1" stopColor={to} stopOpacity={b} />
    </linearGradient>
  );
}

/** `opening`: PROBLEM's lower edge melts into the page's white (home page). */
export function Scenery({ opening, children }: { opening?: boolean; children: ReactNode }) {
  return (
    <div className={styles.scenery}>
      {opening && <div className={styles.opening} aria-hidden="true" />}
      {children}
    </div>
  );
}

export function Scene({ look, children }: { look: keyof typeof LOOKS; children: ReactNode }) {
  const { tone, trail, shapes }: Look = LOOKS[look];
  return (
    <div className={styles.scene}>
      <div className={`${styles.shapes} ${tone ? styles[`${tone}Tone`] : ""}`} aria-hidden="true">
        {shapes.map((shape) => (
          <Drawn key={`${shape.kind}${shape.y}`} {...shape} />
        ))}
        {trail && <div className={styles.trail} />}
      </div>
      {children}
    </div>
  );
}

function place(y: Y) {
  return typeof y === "number" ? `${y}%` : y;
}

function Drawn(shape: Shape) {
  if (shape.kind === "wave") {
    return (
      <svg
        className={`${styles.wave} ${shape.flip ? styles.flip : ""}`}
        style={{ top: place(shape.y) }}
        viewBox="0 0 1440 460"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path fill="url(#scenery-veil)" d="M0 214 C 260 330 470 330 720 236 S 1180 70 1440 196 L 1440 306 C 1180 200 960 250 720 340 S 240 430 0 330 Z" />
        <path fill="url(#scenery-wave)" d="M0 170 C 300 70 560 90 760 180 S 1200 310 1440 130 L 1440 280 C 1200 440 960 400 760 340 S 300 240 0 330 Z" />
        <path className={styles.rim} d="M0 170 C 300 70 560 90 760 180 S 1200 310 1440 130" />
        <path className={styles.line} d="M0 250 C 300 150 560 170 760 258 S 1200 375 1440 205" />
      </svg>
    );
  }
  const where = { "--y": place(shape.y), "--out": shape.out } as CSSProperties;
  if (shape.kind === "blob") {
    return (
      <svg
        className={`${styles.blob} ${styles[shape.side]}`}
        style={{ ...where, "--size": shape.size } as CSSProperties}
        viewBox="0 0 600 600"
        focusable="false"
      >
        <path fill={`url(#scenery-${shape.look})`} d={BLOBS[shape.form]} />
        <path className={styles.rim} d={BLOBS[shape.form]} />
        {shape.line && <path className={styles.line} d={BLOBS[shape.form]} transform="rotate(-9 300 300) translate(-18 -18) scale(1.06)" />}
      </svg>
    );
  }
  if (shape.kind === "beam") {
    return <span className={`${styles.beam} ${styles[shape.side]} ${shape.pale ? styles.pale : ""}`} style={where} />;
  }
  return <span className={`${styles.spark} ${styles[shape.side]} ${shape.small ? styles.small : ""}`} style={where} />;
}
