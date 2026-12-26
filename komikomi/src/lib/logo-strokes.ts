/*
 * How a hand writes the logo: its strokes, their order and their ways. Used by
 * the footer (footer-lettering.ts) and by the opening (opening-scene.ts).
 *
 * All places are in the logo's own pixels (src/assets/images/logo.png,
 * 2000 × 547). A new logo needs new strokes and regions.
 */
export type Point = readonly [x: number, y: number];

export const LOGO = { width: 2000, height: 547 };

export type Stroke = {
  /** The way of the brush. */
  line: Point[];
  /** A little more than the stroke's greatest thickness. */
  width: number;
  /** The part of the logo that belongs to the stroke. Regions share their edges; the small letters have the rest. */
  region: Point[];
  /** Seconds after the first touch. */
  from: number;
  to: number;
};

export const STROKES: Stroke[] = [
  {
    // The K's hook, along its top, down the stem and round the loop.
    line: [[131, 277], [100, 262], [86, 225], [105, 180], [150, 140], [215, 113], [300, 98], [420, 98], [376, 126], [330, 200],
      [290, 270], [245, 345], [195, 415], [140, 468], [85, 495], [40, 497], [18, 465], [25, 420], [60, 380], [110, 345], [176, 313]],
    width: 104,
    region: [[-60, -60], [455, -60], [455, 110], [398, 150], [317, 272], [299, 298], [298, 322], [150, 600], [-60, 600]],
    from: 0,
    to: 0.95,
  },
  {
    // The arm, from the upper right down to the stem.
    line: [[722, 106], [700, 84], [650, 79], [590, 95], [530, 130], [460, 172], [400, 222], [340, 262], [295, 297], [225, 325]],
    width: 76,
    region: [[455, -60], [780, -60], [780, 150], [600, 160], [500, 200], [400, 262], [338, 273], [299, 298], [317, 272],
      [398, 150], [455, 110]],
    from: 0.86,
    to: 1.32,
  },
  {
    // The leg and the tail.
    line: [[318, 285], [340, 330], [390, 395], [445, 445], [520, 487], [610, 515], [700, 529], [800, 530], [920, 520],
      [1040, 502], [1150, 476], [1266, 437]],
    width: 124,
    region: [[299, 298], [338, 273], [400, 262], [425, 352], [450, 386], [465, 402], [500, 431], [550, 446], [700, 460],
      [900, 460], [1100, 445], [1200, 436], [1250, 424], [1263, 429], [1270, 436], [1276, 447], [1290, 600], [150, 600],
      [298, 322]],
    from: 1.2,
    to: 2.05,
  },
  {
    // The sweep over the word.
    line: [[1136, 189], [1250, 132], [1380, 87], [1520, 52], [1660, 28], [1800, 27], [1890, 47], [1930, 82], [1925, 125],
      [1895, 160], [1850, 192]],
    width: 116,
    region: [[1120, -60], [2060, -60], [2060, 193], [1120, 193]],
    from: 2.3,
    to: 3.05,
  },
];

/** OMIKOMI: light runs through the letters, its edge leaning as they do. */
export const LETTERS = { left: 440, right: 2000, top: 196, bottom: 456, lean: 0.27, edge: 150, from: 1.36, to: 2.6 };

/** Seconds from the first touch of the brush to the last. */
export const WRITING = 3.05;

/** 0 to 1, slow at both ends. */
export const ease = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));

/** A smooth line through the points (Catmull-Rom), and its length up to each of its own points. */
export function smooth(points: Point[]) {
  const line: Point[] = [points[0]];
  const lengths = [0];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let step = 1; step <= 8; step++) {
      const t = step / 8;
      const at = (k: 0 | 1) =>
        b[k] +
        0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])));
      const next: Point = [at(0), at(1)];
      const last = line[line.length - 1];
      lengths.push(lengths[lengths.length - 1] + Math.hypot(next[0] - last[0], next[1] - last[1]));
      line.push(next);
    }
  }
  return { line, lengths, total: lengths[lengths.length - 1] };
}
