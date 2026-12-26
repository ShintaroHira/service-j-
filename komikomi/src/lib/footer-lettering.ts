/*
 * KOMIKOMI in the footer, in the brush letters of the logo itself. Light writes
 * it stroke by stroke, in the order of a hand: the K's stem, its arm, its long
 * tail under the word, the small letters, and last the sweep above them.
 *
 * All places are in the logo's own pixels (logo-strokes.ts). A new logo needs a
 * new outline, too.
 */
import { ease, LETTERS, LOGO, smooth, STROKES, WRITING, type Point } from "./logo-strokes";

/** The outline of the whole word with some air around it: no dots in it. */
const GROUND: Point[] = [
  [-26, 400], [40, 190], [150, 80], [300, 62], [540, 70], [650, 34], [760, 80], [780, 170], [1110, 170], [1280, 84],
  [1500, 18], [1740, -30], [1900, 0], [1996, 80], [1970, 172], [2040, 178], [1960, 446], [1500, 446], [1420, 480],
  [1290, 478], [1060, 535], [860, 574], [640, 574], [480, 530], [330, 430], [230, 490], [90, 540], [-20, 520],
];

/** The strokes' soft ends: how many steps (255 divides by them), and how long all of them are. */
const [SOFT_STEPS, SOFT_LENGTH] = [15, 110];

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
