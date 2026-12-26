import { ease, LETTERS, LOGO, smooth, STROKES, WRITING, type Point } from "./logo-strokes";

/*
 * The picture of the opening (components/home/Opening.tsx), drawn on a canvas.
 *
 * The logo is cut into a few hundred pieces of glass. They come in on one tilted
 * orbit round the middle and land in the order in which a hand writes the logo
 * (logo-strokes.ts), so the swirl flows into the brush: the K, its tail, the
 * small letters, the sweep on top. The words of the service ride on the same
 * orbit and go into the logo, too: 込み込み, everything included. Then a thin
 * ring closes round the logo. The stage opens inside that ring.
 *
 * `draw(seconds, opened)` draws the picture of one moment. The same moment
 * always looks the same: the pieces are cut from a fixed seed.
 */
type Colour = readonly [red: number, green: number, blue: number];

/** Seconds: the first piece lands; the logo is whole; the stage is open. */
const FIRST = 0.95;
const PEN = 0.5; // the writing's speed, against the footer's
export const WHOLE = FIRST + WRITING * PEN;
export const OPENING = 1.35;


/** The orbit: a disc seen at an angle, a little rolled, as the logo's own sweeps are. */
const ROLL = -0.2;
const [COS, SIN] = [Math.cos(ROLL), Math.sin(ROLL)];
const [RING, EDGE] = [1.45, 0.485]; // the ring, against half the logo's width; at most, against the window's

const [DEEP, BLUE, AZURE, SKY, PALE]: Colour[] = [[0, 82, 188], [10, 122, 232], [30, 160, 245], [108, 191, 240], [196, 228, 250]];
const GLASS = [DEEP, BLUE, BLUE, AZURE, AZURE, SKY, SKY, SKY, PALE, PALE];
const PIXELS = 4.2e6; // the canvas has no more, also on very large sharp screens
const TURN = Math.PI * 2;

type Piece = {
  /** Its corners and its middle, in the logo's pixels. */
  corners: Point[];
  middle: Point;
  colour: Colour;
  start: number;
  land: number;
  /** Its place on the disc at rest, and where it comes from. */
  rest: { radius: number; angle: number };
  from: { radius: number; turn: number; size: number };
  /** Turns on the way: in the plane, and round both its axes. */
  spin: readonly [number, number, number];
};

type Speck = { start: number; life: number; angle: number; sweep: number; from: number; to: number; size: number; colour: string };
type Ribbon = { start: number; life: number; angle: number; sweep: number; from: number; to: number; long: number; wide: number; colours: [Colour, Colour] };
type Word = { picture: HTMLCanvasElement; width: number; height: number; angle: number; start: number; leave: number };

const part = (from: number, to: number, v: number) => ease((v - from) / (to - from));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rgb = ([r, g, b]: Colour, alpha = 1) => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)} / ${alpha})`;
const blend = (a: Colour, b: Colour, t: number): Colour => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Numbers from 0 to 1 that look like chance and are the same every time. */
function dice(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The logo cut into triangles of different sizes, without the empty ones; the time each one is written. */
function cut(image: HTMLImageElement) {
  const roll = dice(20261227);
  const [columns, rows] = [26, 7];
  const at = (i: number, j: number): Point => [
    (i / columns) * LOGO.width + (i % columns ? (roll() - 0.5) * 46 : 0),
    (j / rows) * LOGO.height + (j % rows ? (roll() - 0.5) * 46 : 0),
  ];
  const grid = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: columns + 1 }, (_, i) => at(i, j)));
  const triangles: Point[][] = [];
  const split = (corners: Point[], depth: number) => {
    if (roll() > [0.62, 0.3, 0][depth]) return void triangles.push(corners);
    // The longest side is broken.
    const sides = corners.map((a, i) => Math.hypot(corners[(i + 1) % 3][0] - a[0], corners[(i + 1) % 3][1] - a[1]));
    const i = sides.indexOf(Math.max(...sides));
    const [a, b, c] = [corners[i], corners[(i + 1) % 3], corners[(i + 2) % 3]];
    const t = 0.38 + 0.24 * roll();
    const middle: Point = [mix(a[0], b[0], t), mix(a[1], b[1], t)];
    split([a, middle, c], depth + 1);
    split([middle, b, c], depth + 1);
  };
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const [a, b, c, d] = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
      const [one, two] = roll() < 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
      split(one, 0);
      split(two, 0);
    }
  }

  // A small copy of the logo tells what a triangle holds.
  const SMALL = 8;
  const small = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  [small.canvas.width, small.canvas.height] = [LOGO.width / SMALL, Math.ceil(LOGO.height / SMALL)];
  small.drawImage(image, 0, 0, small.canvas.width, small.canvas.height);
  const { data, width, height } = small.getImageData(0, 0, small.canvas.width, small.canvas.height);

  const strokes = STROKES.map((stroke) => ({ ...stroke, way: smooth(stroke.line), area: outline(stroke.region) }));
  /** When the brush comes to a place. */
  const written = ([x, y]: Point) => {
    const stroke = strokes.find(({ area }) => small.isPointInPath(area, x, y));
    if (!stroke) {
      const { left, right, top, bottom, lean, from, to } = LETTERS;
      return mix(from, to, Math.min(1, Math.max(0, (x - left + lean * (y - top)) / (right - left + lean * (bottom - top)))));
    }
    const { line, lengths, total } = stroke.way;
    let [nearest, place] = [Infinity, 0];
    line.forEach(([a, b], index) => {
      const distance = Math.hypot(a - x, b - y);
      if (distance < nearest) [nearest, place] = [distance, lengths[index]];
    });
    return mix(stroke.from, stroke.to, place / total);
  };

  return triangles.flatMap((corners) => {
    const middle: Point = [(corners[0][0] + corners[1][0] + corners[2][0]) / 3, (corners[0][1] + corners[1][1] + corners[2][1]) / 3];
    const shape = outline(corners.map(([x, y]): Point => [x / SMALL, y / SMALL]));
    const xs = corners.map(([x]) => x / SMALL);
    const ys = corners.map(([, y]) => y / SMALL);
    let [r, g, b, solid] = [0, 0, 0, 0];
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < Math.min(height, Math.ceil(Math.max(...ys))); y++) {
      for (let x = Math.max(0, Math.floor(Math.min(...xs))); x < Math.min(width, Math.ceil(Math.max(...xs))); x++) {
        const i = (y * width + x) * 4;
        if (!data[i + 3] || !small.isPointInPath(shape, x + 0.5, y + 0.5)) continue;
        const alpha = data[i + 3] / 255;
        r += data[i] * alpha;
        g += data[i + 1] * alpha;
        b += data[i + 2] * alpha;
        solid += alpha;
      }
    }
    if (solid < 0.05) return [];
    return [{ corners, middle, time: written(middle), colour: [r / solid, g / solid, b / solid] as Colour }];
  });
}

function outline(points: Point[]) {
  const path = new Path2D();
  points.forEach(([x, y], index) => (index ? path.lineTo(x, y) : path.moveTo(x, y)));
  path.closePath();
  return path;
}

/** The light on a pane of glass turned by these angles: it comes from the upper left. */
function shine(colour: Colour, turnX: number, turnY: number) {
  const [x, y, z] = [Math.sin(turnY) * Math.cos(turnX), -Math.sin(turnX), Math.cos(turnY) * Math.cos(turnX)];
  const light = Math.abs(-0.35 * x - 0.55 * y + 0.76 * z);
  const glare = Math.abs(-0.19 * x - 0.29 * y + 0.94 * z) ** 22 * 150;
  const each = (v: number) => Math.min(255, Math.round(v * (0.74 + 0.36 * light) + glare));
  return `rgb(${each(colour[0])} ${each(colour[1])} ${each(colour[2])})`;
}

export type Scene = ReturnType<typeof createScene>;

/**
 * `image`: the logo. `words`: ride on the orbit, in this font family. Before the
 * first picture, `fit` tells the canvas' size and where the logo stands in it.
 */
export function createScene(canvas: HTMLCanvasElement, image: HTMLImageElement, words: readonly string[], family: string) {
  const pen = canvas.getContext("2d")!;
  const layer = () => document.createElement("canvas").getContext("2d")!;
  const ground = layer(); // the stage's floor
  const logo = layer(); // the logo at its size
  const landed = layer(); // the pieces that are home
  const triangles = cut(image);

  let [width, height, ratio, tilt, reach, ringed] = [0, 0, 1, 0.5, 1, 1];
  let place = { left: 0, top: 0, scale: 1, half: 1 };
  let middle: Point = [0, 0];
  let pieces: Piece[] = [];
  let specks: Speck[] = [];
  let ribbons: Ribbon[] = [];
  let near: { picture: HTMLCanvasElement; from: Point; by: Point; to: Point; start: number; life: number; turn: number; size: number }[] = [];
  let signs: Word[] = [];
  let sparks: { x: number; y: number; angle: number; far: number; wait: number; life: number; size: number; colour: string }[] = [];
  let paint: CanvasPattern; // the logo, for the pieces in the air
  let home = 0; // how many pieces `landed` holds

  /** A place on the disc, in CSS pixels. */
  const orbit = (radius: number, angle: number, flat = tilt): Point => {
    const [x, y] = [Math.cos(angle) * radius, Math.sin(angle) * radius * flat];
    return [middle[0] + x * COS - y * SIN, middle[1] + x * SIN + y * COS];
  };

  function fit(newWidth: number, newHeight: number, box: { left: number; top: number; width: number }) {
    [width, height] = [newWidth, newHeight];
    ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(PIXELS / (width * height)));
    for (const { canvas: each } of [pen, ground, landed]) {
      [each.width, each.height] = [Math.round(width * ratio), Math.round(height * ratio)];
    }
    const scale = box.width / LOGO.width;
    place = { left: box.left, top: box.top, scale, half: box.width / 2 };
    middle = [box.left + box.width / 2, box.top + (LOGO.height * scale) / 2];
    reach = Math.hypot(width, height) / 2;
    tilt = width > height ? 0.5 : 0.92; // rounder on upright screens; also in Opening.module.css (.wait)
    ringed = Math.min((box.width / 2) * RING, width * EDGE);
    [logo.canvas.width, logo.canvas.height] = [Math.ceil(box.width * ratio), Math.ceil(LOGO.height * scale * ratio)];
    logo.imageSmoothingQuality = "high";
    logo.drawImage(image, 0, 0, box.width * ratio, LOGO.height * scale * ratio);
    home = 0;
    floor();
    scatter();
  }

  /** The stage's floor. The same colours are in Opening.module.css, for the time before the first picture. */
  function floor() {
    ground.setTransform(ratio, 0, 0, ratio, 0, 0);
    const slope = ground.createLinearGradient(0, 0, 0, height);
    slope.addColorStop(0, "#f9fcff");
    slope.addColorStop(0.55, "#eff7fd");
    slope.addColorStop(1, "#dceefa");
    ground.fillStyle = slope;
    ground.fillRect(0, 0, width, height);
    ground.setTransform(ratio * width * 0.62, 0, 0, ratio * height * 0.58, (ratio * width) / 2, (ratio * height) / 2);
    const light = ground.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (let i = 0; i <= 8; i++) light.addColorStop(i / 8, `rgb(255 255 255 / ${0.9 * (1 - ease(i / 8))})`);
    ground.fillStyle = light;
    ground.fillRect(-1, -1, 2, 2);
  }

  function scatter() {
    const roll = dice(7);
    const either = () => (roll() < 0.5 ? -1 : 1);
    const { left, top, scale, half } = place;
    const small = Math.max(0.72, Math.min(1, width / 1200));

    pieces = triangles.map(({ corners, middle: centre, time, colour }) => {
      const x = left + centre[0] * scale - middle[0];
      const y = top + centre[1] * scale - middle[1];
      const [u, v] = [x * COS + y * SIN, (-x * SIN + y * COS) / tilt];
      const close = roll() < 0.16; // passes near the eye
      const land = FIRST + time * PEN + (roll() - 0.5) * 0.08;
      const start = roll() * 0.42;
      return {
        corners,
        middle: centre,
        colour: blend(GLASS[Math.floor(roll() * GLASS.length)], colour, 0.25),
        start,
        land,
        rest: { radius: Math.hypot(u, v), angle: Math.atan2(v, u) },
        from: {
          radius: reach * (close ? 0.45 + 0.4 * roll() : 0.7 + 0.45 * roll()),
          turn: (0.55 + 0.35 * roll()) * Math.PI * (0.55 + 0.42 * (land - start)),
          size: close ? 1.9 + 1.5 * roll() : 0.45 + 0.6 * roll(),
        },
        spin: [either() * (1.4 + 3 * roll()), either() * (1.6 + 3.6 * roll()), either() * (1.6 + 3.6 * roll())],
      };
    });
    pieces.sort((a, b) => a.land - b.land);

    const arms = [0.4, 0.4 + TURN / 3, 0.4 + (TURN * 2) / 3];
    specks = Array.from({ length: Math.round(Math.min(300, Math.max(130, (width * height) / 4200))) }, (_, i) => ({
      start: 0.02 + 1.5 * roll(),
      life: 0.75 + 0.5 * roll(),
      angle: arms[i % 3] + (roll() - 0.5) * 0.5,
      sweep: (0.95 + 0.2 * roll()) * Math.PI,
      from: reach * (0.95 + 0.25 * roll()),
      to: half * (0.35 + 0.5 * roll()),
      size: (1 + 2.6 * roll() ** 2) * small,
      colour: rgb([DEEP, BLUE, AZURE, AZURE, SKY][Math.floor(roll() * 5)]),
    }));

    // Broad strokes of light, as the logo's sweeps are.
    ribbons = [
      { start: 0.02, life: 1.9, angle: arms[0] + 0.3, wide: 17, colours: [PALE, SKY] },
      { start: 0.22, life: 1.8, angle: arms[1] + 0.2, wide: 10, colours: [SKY, AZURE] },
      { start: 0.12, life: 2, angle: arms[2], wide: 3, colours: [AZURE, BLUE] },
      { start: 0.4, life: 1.9, angle: arms[1] - 0.6, wide: 1.8, colours: [SKY, BLUE] },
    ].map((each) => ({
      ...each,
      colours: each.colours as [Colour, Colour],
      wide: each.wide * small,
      sweep: (1.25 + 0.2 * roll()) * Math.PI,
      from: reach * 1.12,
      to: Math.max(half * 1.22, reach * 0.42),
      long: 1.5 + 0.5 * roll(),
    }));

    near = [0, 1, 2].slice(0, width < 700 ? 2 : 3).map((i) => {
      const size = Math.min(width, height) * (0.2 + 0.1 * roll()) * (width < 700 ? 1.3 : 1);
      const [begin, end] = [arms[i] - 0.2, arms[i] + 0.75 * Math.PI];
      const far = reach * 1.2 + size;
      const at = (angle: number, distance: number): Point => [middle[0] + Math.cos(angle) * distance, middle[1] + Math.sin(angle) * distance];
      return {
        picture: blurred(roll),
        from: at(begin, far),
        by: at((begin + end) / 2, reach * 0.35),
        to: at(end, far),
        start: 0.1 + i * 0.42,
        life: 1.15 + 0.2 * roll(),
        turn: either() * (0.5 + 0.5 * roll()),
        size,
      };
    });

    // Upright screens have no room beside the logo: half of the words go above it, half below.
    signs = words.map((word, i) => {
      const [half, at] = [words.length / 2, i % Math.ceil(words.length / 2)];
      const angle = width > height ? -2.45 + (i / words.length) * TURN : (i < half ? -2.3 : 0.76) + at * 0.76;
      return { ...lettered(word), angle, start: 0.1 + i * 0.06, leave: 0.95 + i * 0.15 };
    });

    sparks = Array.from({ length: width < 700 ? 18 : 30 }, () => {
      const [x, y] = [(roll() * 2 - 1) * half, (roll() * 2 - 1) * half * 0.22];
      return {
        x: middle[0] + x,
        y: middle[1] + y,
        angle: Math.atan2(y * 3, x) + (roll() - 0.5) * 0.8,
        far: half * (0.25 + 0.55 * roll()),
        wait: (0.12 * (x + half)) / half,
        life: 0.55 + 0.4 * roll(),
        size: (0.9 + 1.5 * roll()) * small,
        colour: rgb([AZURE, SKY, BLUE][Math.floor(roll() * 3)]),
      };
    });
  }

  /** A word as a picture. */
  function lettered(word: string) {
    const sign = layer();
    const size = Math.max(13, Math.min(20, place.half * 0.062));
    const high = Math.ceil(size * 1.7);
    const style = () => {
      sign.font = `500 ${size}px ${family}`;
      sign.letterSpacing = "0.12em"; // not in every browser
    };
    style();
    const wide = Math.ceil(sign.measureText(word).width) + 4;
    const sharp = ratio * 1.25; // words near the eye are drawn larger
    [sign.canvas.width, sign.canvas.height] = [Math.ceil(wide * sharp), Math.ceil(high * sharp)];
    sign.scale(sharp, sharp);
    style();
    sign.textBaseline = "middle";
    sign.fillStyle = rgb([8, 78, 142]);
    sign.fillText(word, 2, high / 2);
    return { picture: sign.canvas, width: wide, height: high };
  }

  /** A piece of glass out of focus: drawn small and enlarged step by step. (Safari has no blur for a canvas.) */
  function blurred(roll: () => number) {
    let picture = layer();
    [picture.canvas.width, picture.canvas.height] = [24, 24];
    const start = roll() * TURN;
    const corner = (i: number): Point => [12 + Math.cos(start + (i * TURN) / 3) * 6.5, 12 + Math.sin(start + (i * TURN) / 3) * 4.4];
    picture.fillStyle = rgb(SKY, 0.8);
    picture.fill(outline([corner(0), corner(1), corner(2)]));
    picture.fillStyle = rgb([255, 255, 255], 0.3);
    picture.fill(outline([corner(0), corner(1), [12, 12]]));
    for (const side of [12, 24, 48, 96, 192]) {
      const next = layer();
      [next.canvas.width, next.canvas.height] = [side, side];
      next.imageSmoothingQuality = "high";
      next.drawImage(picture.canvas, 0, 0, side, side);
      picture = next;
    }
    return picture.canvas;
  }

  /** Draws the pieces that are home into `landed`. */
  function settle(seconds: number) {
    const { left, top, scale } = place;
    landed.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * left, ratio * top);
    landed.fillStyle = glass(landed);
    for (; home < pieces.length && pieces[home].land <= seconds; home++) trace(landed, pieces[home].corners, [0, 0], pieces[home].middle, 1.6);
  }

  /** The logo as a paint: in the logo's own pixels. */
  function glass(on: CanvasRenderingContext2D) {
    const paint = on.createPattern(logo.canvas, "no-repeat")!;
    paint.setTransform(new DOMMatrix().scale(1 / (place.scale * ratio)));
    return paint;
  }

  /** Fills a triangle, a little larger than it is (`more`, in logo pixels), so that no seams show between two. */
  function trace(on: CanvasRenderingContext2D, corners: Point[], [offX, offY]: Point, [cx, cy]: Point, more: number) {
    on.beginPath();
    for (const [x, y] of corners) {
      const length = Math.hypot(x - cx, y - cy) || 1;
      on.lineTo(x + ((x - cx) / length) * more - offX, y + ((y - cy) / length) * more - offY);
    }
    on.closePath();
    on.fill();
  }

  /** A stroke of light along the orbit: thin at both ends, full near its head, wider on the near side. */
  function ribbon(head: number, tail: number, radius: (angle: number) => number, wide: number, colours: [Colour, Colour], alpha: number) {
    if (alpha < 0.005 || head - tail < 0.02) return;
    const STEPS = 44;
    const [outer, inner]: Point[][] = [[], []];
    for (let i = 0; i <= STEPS; i++) {
      const t = i / STEPS;
      const angle = mix(tail, head, t);
      const thick = (wide * Math.sin(Math.PI * t ** 1.25) ** 0.9 * (1 + 0.5 * Math.sin(angle))) / 2;
      const r = radius(angle);
      outer.push(orbit(r + thick, angle));
      inner.push(orbit(r - thick / tilt, angle));
    }
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    const [from, to] = [outer[0], outer[STEPS]];
    const paint = pen.createLinearGradient(from[0], from[1], to[0], to[1]);
    paint.addColorStop(0, rgb(colours[0], 0));
    paint.addColorStop(0.5, rgb(colours[0], 0.8));
    paint.addColorStop(1, rgb(colours[1]));
    pen.globalAlpha = alpha;
    pen.fillStyle = paint;
    pen.fill(outline([...outer, ...inner.reverse()]));
  }

  function drawPiece(piece: Piece, seconds: number, alpha: number) {
    const t = (seconds - piece.start) / (piece.land - piece.start);
    const way = 1 - (1 - t ** 1.5) ** 2.6; // a soft start, a long glide, a calm landing
    const away = 1 - way;
    const angle = piece.rest.angle - piece.from.turn * away;
    const [x, y] = orbit(mix(piece.rest.radius, piece.from.radius, away), angle);
    const size = mix(1, piece.from.size, away) * (1 + 0.4 * Math.sin(angle) * away);
    const [turn, turnX, turnY] = piece.spin.map((each) => each * away);
    const { scale } = place;
    pen.setTransform(new DOMMatrix([ratio, 0, 0, ratio, ratio * x, ratio * y]).rotate((turn * 180) / Math.PI).scale(size * scale * Math.cos(turnY), size * scale * Math.cos(turnX)));
    const shown = alpha * part(0, 0.12, t) * (size > 1 ? 1 / (1 + 0.5 * (size - 1)) : 1);
    const clear = part(0.62, 0.95, t); // the glass clears, and the logo shows in it
    if (clear < 1) {
      pen.globalAlpha = shown * (1 - clear) * 0.92;
      pen.fillStyle = shine(piece.colour, turnX, turnY);
      trace(pen, piece.corners, piece.middle, piece.middle, 0);
      pen.fillStyle = shine(piece.colour, turnX + 0.75, turnY - 0.6); // a second face
      trace(pen, [piece.corners[0], piece.corners[1], piece.middle], piece.middle, piece.middle, 0);
    }
    if (clear > 0) {
      pen.globalAlpha = shown * clear;
      pen.translate(-piece.middle[0], -piece.middle[1]);
      pen.fillStyle = paint;
      trace(pen, piece.corners, [0, 0], piece.middle, 0);
    }
  }
  /**
   * One picture. `seconds` since the first piece set off; `opened`: how long the
   * stage has been opening, or -1. `whole`: the page shows the finished logo itself.
   */
  function draw(seconds: number, opened = -1, whole = false) {
    const { half } = place;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "copy";
    pen.drawImage(ground.canvas, 0, 0);
    pen.globalCompositeOperation = "source-over";
    const stay = opened < 0 ? 1 : 1 - part(0, 0.35, opened);
    const since = seconds - WHOLE;

    for (const each of ribbons) {
      const t = (seconds - each.start) / each.life;
      if (t <= 0 || t >= 1) continue;
      const head = each.sweep * (1 - (1 - t) ** 1.7);
      ribbon(
        each.angle + head,
        each.angle + Math.max(0, head - each.long),
        (angle) => mix(each.from, each.to, (angle - each.angle) / each.sweep),
        each.wide,
        each.colours,
        0.62 * part(0, 0.2, t) * (1 - part(0.5, 1, t)) * stay,
      );
    }

    for (const speck of specks) {
      const t = (seconds - speck.start) / speck.life;
      if (t <= 0 || t >= 1) continue;
      const way = 0.55 * t + 0.45 * t * t;
      const angle = speck.angle + speck.sweep * way;
      const [x, y] = orbit(mix(speck.from, speck.to, way), angle);
      const [toX, toY] = orbit(mix(speck.from, speck.to, way + 0.01), angle + speck.sweep * 0.01);
      const size = speck.size * (1 + 0.4 * Math.sin(angle));
      const turn = Math.atan2(toY - y, toX - x);
      pen.setTransform(ratio * Math.cos(turn), ratio * Math.sin(turn), -ratio * Math.sin(turn), ratio * Math.cos(turn), ratio * x, ratio * y);
      pen.globalAlpha = 0.85 * part(0, 0.1, t) * (1 - part(0.72, 1, t)) * stay;
      pen.fillStyle = speck.colour;
      pen.beginPath();
      pen.moveTo(size * 2.6, 0);
      pen.lineTo(-size * 1.6, size * 0.55);
      pen.lineTo(-size * 1.6, -size * 0.55);
      pen.fill();
    }

    if (!whole) {
      settle(seconds);
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.globalAlpha = stay;
      pen.drawImage(landed.canvas, 0, 0);
      paint = glass(pen);
      for (const piece of pieces) if (seconds > piece.start && seconds < piece.land) drawPiece(piece, seconds, stay);
    }

    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    for (const sign of signs) {
      const shown = part(sign.start, sign.start + 0.4, seconds);
      const gone = (seconds - sign.leave) / 0.75;
      if (!shown || gone >= 1) continue;
      const pulled = Math.max(0, gone) ** 2.2;
      const wide = width > height;
      const angle = sign.angle + seconds * (wide ? 0.42 : 0.12) + pulled * 0.9;
      const [ox, oy] = orbit(mix(Math.min(half * 1.62, width * 0.48), half * 0.35, pulled), angle, wide ? 0.62 : 1.05);
      const size = mix(1 + 0.16 * Math.sin(angle), 0.35, pulled);
      const [w, h] = [sign.width * size, sign.height * size];
      const x = Math.min(width - w / 2 - 14, Math.max(w / 2 + 14, ox));
      const y = Math.min(height - h / 2 - 10, Math.max(h / 2 + 10, oy));
      pen.globalAlpha = shown * (1 - part(0.55, 1, gone)) * (0.86 + 0.14 * Math.sin(angle)) * stay;
      pen.drawImage(sign.picture, x - w / 2, y - h / 2, w, h);
    }

    for (const each of near) {
      const t = (seconds - each.start) / each.life;
      if (t <= 0 || t >= 1) continue;
      const u = 1 - t;
      const [x, y] = [0, 1].map((k) => u * u * each.from[k] + 2 * u * t * each.by[k] + t * t * each.to[k]);
      const [cos, sin] = [Math.cos(each.turn * t * 2), Math.sin(each.turn * t * 2)];
      pen.setTransform(ratio * cos, ratio * sin, -ratio * sin, ratio * cos, ratio * x, ratio * y);
      pen.globalAlpha = 0.5 * part(0, 0.15, t) * (1 - part(0.85, 1, t)) * stay;
      pen.drawImage(each.picture, -each.size / 2, -each.size / 2, each.size, each.size);
    }

    ring(since, opened);

    if (since > 0) {
      for (const spark of sparks) {
        const t = (since - spark.wait) / spark.life;
        if (t <= 0 || t >= 1) continue;
        const far = spark.far * (1 - (1 - t) ** 3);
        const [cos, sin] = [Math.cos(spark.angle), Math.sin(spark.angle)];
        pen.setTransform(ratio * cos, ratio * sin, -ratio * sin, ratio * cos, ratio * (spark.x + cos * far), ratio * (spark.y + sin * far * 0.7));
        pen.globalAlpha = part(0, 0.08, t) * (1 - part(0.4, 1, t)) * stay;
        pen.fillStyle = spark.colour;
        pen.beginPath();
        pen.ellipse(0, 0, spark.size * (1 + 5 * (1 - t) ** 3), spark.size * 0.6, 0, 0, TURN);
        pen.fill();
      }
    }
    if (opened >= 0) open(opened);
    pen.globalAlpha = 1;
  }

  /** The sweep on top of the logo runs on: once round the logo, and a thin ring stays. */
  function ring(since: number, opened: number) {
    if (since <= -0.12 || opened >= 0) return;
    const t = (since + 0.12) / 1.15;
    const radius = ringed;
    const begin = -0.35;
    const head = begin + TURN * 1.04 * (1 - (1 - Math.min(1, t)) ** 2.2);
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.beginPath();
    const last = Math.min(head, begin + TURN);
    for (let i = 0; i <= 90; i++) pen.lineTo(...orbit(radius, mix(begin, last, i / 90)));
    pen.globalAlpha = 0.8;
    pen.lineWidth = 1.2;
    pen.strokeStyle = rgb(SKY);
    pen.stroke();
    if (t < 1) ribbon(head, Math.max(begin, head - 2.1), () => radius, 9 * Math.max(0.6, Math.min(1, width / 1200)), [SKY, AZURE], 0.9 * part(0, 0.12, t) * (1 - part(0.62, 1, t)));
  }

  /** The ring widens, and inside it the stage is open. */
  function open(opened: number) {
    const t = Math.min(1, opened / OPENING);
    const way = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
    const flat = mix(tilt, 1, part(0, 0.8, t));
    const radius = mix(ringed, reach * 1.5, way);
    const inside = mix(0, 1, part(0, 0.3, t)); // at first the ring is still closed
    const tilted = (r: number) => pen.setTransform(ratio * r * COS, ratio * r * SIN, -ratio * r * flat * SIN, ratio * r * flat * COS, ratio * middle[0], ratio * middle[1]);
    tilted(radius);
    const hole = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (let i = 0; i <= 8; i++) hole.addColorStop(0.62 + (0.38 * i) / 8, `rgb(0 0 0 / ${1 - ease(i / 8)})`);
    pen.globalCompositeOperation = "destination-out";
    pen.globalAlpha = inside;
    pen.fillStyle = hole;
    pen.beginPath();
    pen.arc(0, 0, 1, 0, TURN);
    pen.fill();
    pen.globalCompositeOperation = "source-over";
    for (const [size, wide, alpha] of [[0.985, 1.2, 0.75], [0.93, 14, 0.12]]) {
      pen.beginPath();
      tilted(radius * size);
      pen.arc(0, 0, 1, 0, TURN);
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      pen.globalAlpha = alpha * (1 - part(0.45, 0.95, t));
      pen.lineWidth = wide;
      pen.strokeStyle = rgb(SKY);
      pen.stroke();
    }
  }

  return { fit, draw };
}
