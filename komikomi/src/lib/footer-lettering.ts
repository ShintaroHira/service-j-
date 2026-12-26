/*
 * KOMIKOMI in the footer, in the brush letters of the logo itself. Light writes
 * it stroke by stroke, in the order of a hand: the K's stem, its arm, its long
 * tail under the word, the small letters, and last the sweep above them.
 *
 * All places are in the logo's own pixels (src/assets/images/logo.png,
 * 2000 × 547). A new logo needs new strokes and regions.
 */
type Point = readonly [x: number, y: number];

const LOGO = { width: 2000, height: 547 };

type Stroke = {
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

const STROKES: Stroke[] = [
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
const LETTERS = { left: 440, right: 2000, top: 196, bottom: 456, lean: 0.27, edge: 150, from: 1.36, to: 2.6 };

/** Seconds from the first touch of the brush to the last. */
export const WRITING = 3.05;

/** The outline of the whole word with some air around it: no dots in it. */
const GROUND: Point[] = [
  [-26, 400], [40, 190], [150, 80], [300, 62], [540, 70], [650, 34], [760, 80], [780, 170], [1110, 170], [1280, 84],
  [1500, 18], [1740, -30], [1900, 0], [1996, 80], [1970, 172], [2040, 178], [1960, 446], [1500, 446], [1420, 480],
  [1290, 478], [1060, 535], [860, 574], [640, 574], [480, 530], [330, 430], [230, 490], [90, 540], [-20, 520],
];

/** The strokes' soft ends: how many steps (255 divides by them), and how long all of them are. */
const [SOFT_STEPS, SOFT_LENGTH] = [15, 110];

/** 0 to 1, slow at both ends. */
const ease = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));

/** A smooth line through the points (Catmull-Rom), and its length up to each of its own points. */
function smooth(points: Point[]) {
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

/** The part of a line between two lengths. */
function part({ line, lengths }: ReturnType<typeof smooth>, from: number, to: number) {
  const path = new Path2D();
  const at = (length: number): Point => {
    const next = Math.max(1, lengths.findIndex((each) => each >= length));
    const [[ax, ay], [bx, by]] = [line[next - 1], line[next]];
    const t = (length - lengths[next - 1]) / (lengths[next] - lengths[next - 1]);
    return [ax + (bx - ax) * t, ay + (by - ay) * t];
  };
  path.moveTo(...at(from));
  line.forEach((point, index) => {
    if (lengths[index] > from && lengths[index] < to) path.lineTo(...point);
  });
  path.lineTo(...at(to));
  return path;
}

function polygon(points: Point[]) {
  const path = new Path2D();
  points.forEach(([x, y], index) => (index ? path.lineTo(x, y) : path.moveTo(x, y)));
  path.closePath();
  return path;
}

/** What is lit: the word as far as it is written after some seconds, or what a passing band has left of it. */
type State = { written: number } | { band: number; slant: number; edge: number };

export function createLettering(image: HTMLImageElement) {
  const layer = () => document.createElement("canvas").getContext("2d")!;
  const whole = layer(); // the whole word
  const lit = layer(); // its lit part
  const halves = [layer(), layer(), layer()]; // the lit part at 1/4, 1/8 and 1/16: its glow
  const strokes = STROKES.map((stroke) => ({ ...stroke, way: smooth(stroke.line), area: polygon(stroke.region) }));
  const ground = polygon(GROUND);

  let [width, ratio, scale, margin] = [0, 1, 1, 0];
  let shown = ""; // what `lit` holds

  /** Prepares the word at this width (in CSS pixels). */
  function fit(newWidth: number, newRatio: number) {
    [width, ratio] = [newWidth, newRatio];
    scale = (width * ratio) / LOGO.width;
    margin = Math.round(Math.min(56, 24 + width * 0.04) * ratio); // room for the glow
    const size = [width * ratio, scale * LOGO.height].map((side) => Math.ceil((side + 2 * margin) / 16) * 16);
    [whole, lit, ...halves].forEach(({ canvas }, index) => {
      const part = index < 2 ? 1 : 2 ** index;
      [canvas.width, canvas.height] = [size[0] / part, size[1] / part];
    });
    whole.imageSmoothingQuality = "high";
    whole.drawImage(image, margin, margin, width * ratio, scale * LOGO.height);
    shown = "";
  }

  const clear = (pen: CanvasRenderingContext2D) => {
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "source-over";
    pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
  };

  /** The mask of what the brush has written after these seconds. */
  function write(seconds: number) {
    lit.setTransform(scale, 0, 0, scale, margin, margin);
    const { left, right, top, bottom, lean, edge, from: start, to: end } = LETTERS;
    const through = Math.min(1, (seconds - start) / (end - start));
    if (through > 0) {
      const front = left + lean * top + through * (right - left + lean * (bottom - top) + edge);
      lit.fillStyle = wipe(lit, front - edge, front, lean, true);
      lit.fillRect(left - 20, top - 20, right - left + 40, bottom - top + 40);
      lit.globalCompositeOperation = "destination-out"; // only the small letters
      for (const { area } of strokes) lit.fill(area);
    }
    lit.globalCompositeOperation = "lighter"; // the regions' edges and the soft steps add up to one
    lit.lineCap = lit.lineJoin = "round";
    for (const { way, area, width: thick, from, to } of strokes) {
      if (seconds <= from) continue;
      lit.fillStyle = lit.strokeStyle = "#fff";
      if (seconds >= to) {
        lit.fill(area);
        continue;
      }
      const done = ease((seconds - from) / (to - from)) * (way.total + SOFT_LENGTH);
      const full = Math.max(0, done - SOFT_LENGTH);
      lit.save();
      lit.clip(area);
      lit.lineWidth = thick;
      if (full) lit.stroke(part(way, 0, full));
      lit.strokeStyle = `rgb(255 255 255 / ${1 / SOFT_STEPS})`;
      for (let step = 1; step <= SOFT_STEPS; step++) {
        const reach = Math.min(way.total, done - (1 - step / SOFT_STEPS) * SOFT_LENGTH);
        if (reach > full) lit.stroke(part(way, full, reach));
      }
      lit.restore();
    }
  }

  /** Lights up `state`. */
  function show(state: State) {
    const key = "written" in state ? `written ${Math.max(0, Math.min(WRITING, state.written))}` : `band ${state.band}`;
    if (key === shown) return;
    shown = key;
    clear(lit);
    if ("band" in state) {
      lit.drawImage(whole.canvas, 0, 0);
      lit.setTransform(ratio, 0, 0, ratio, margin, margin);
      lit.globalCompositeOperation = "destination-in";
      lit.fillStyle = wipe(lit, state.band - state.edge, state.band, state.slant, false);
      lit.fillRect(-margin, -margin, lit.canvas.width, lit.canvas.height);
    } else if (state.written >= WRITING) {
      lit.drawImage(whole.canvas, 0, 0);
    } else if (state.written > 0) {
      write(state.written);
      lit.setTransform(1, 0, 0, 1, 0, 0);
      lit.globalCompositeOperation = "source-in";
      lit.drawImage(whole.canvas, 0, 0);
    }
    // Made small and large again, a picture becomes soft. (Safari has no blur for a canvas.)
    const [quarter, eighth, sixteenth] = halves;
    for (const [from, to] of [[lit, quarter], [quarter, eighth], [eighth, sixteenth], [sixteenth, eighth], [eighth, quarter]]) {
      to.globalCompositeOperation = "copy";
      to.imageSmoothingQuality = "medium";
      to.drawImage(from.canvas, 0, 0, to.canvas.width, to.canvas.height);
    }
  }

  /** Draws the word with its upper left corner at this place: a trace of all of it, and the lit part. */
  function draw(pen: CanvasRenderingContext2D, left: number, top: number) {
    const [x, y] = [Math.round(left * ratio) - margin, Math.round(top * ratio) - margin];
    const { width: w, height: h } = whole.canvas;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalAlpha = 0.2;
    pen.drawImage(whole.canvas, x, y);
    pen.globalAlpha = 0.85;
    pen.drawImage(halves[0].canvas, x, y, w, h);
    pen.globalAlpha = 1;
    pen.drawImage(lit.canvas, x, y);
  }

  /** Whether this place in the word's box (in CSS pixels) belongs to the word. */
  const covers = (x: number, y: number) =>
    whole.isPointInPath(ground, (x * LOGO.width) / width, (y * LOGO.width) / width);

  return { fit, show, draw, covers };
}

export type Lettering = ReturnType<typeof createLettering>;

/** From full to nothing (or back) between two places on the way x + lean · y. */
function wipe(pen: CanvasRenderingContext2D, from: number, to: number, lean: number, before: boolean) {
  const square = 1 + lean * lean;
  const gradient = pen.createLinearGradient(from / square, (from * lean) / square, to / square, (to * lean) / square);
  for (let step = 0; step <= 6; step++) {
    const on = ease(step / 6);
    gradient.addColorStop(step / 6, `rgb(255 255 255 / ${before ? 1 - on : on})`);
  }
  return gradient;
}
