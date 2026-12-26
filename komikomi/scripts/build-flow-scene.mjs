#!/usr/bin/env node
/*
 * Renders the pictures of the FLOW section (ご利用の流れ): six stairs with an
 * object on each, in one light.
 *
 *   src/assets/images/flow-stairs.webp         the whole flight (wide screens)
 *   src/assets/images/flow-object-01…06.webp   each object on its own slab
 *
 * The scene is modelled here as signed distance fields and drawn by a small
 * ray marcher, so it needs nothing but Node and sharp.
 *
 * Usage: node scripts/build-flow-scene.mjs [stairs|objects|all] [samples] [out-dir]
 *   samples per pixel: 48 for the real files (some minutes), 8 for a quick look.
 *
 * Units are CSS pixels at the section's full width (1160px). x runs right, y
 * up, z towards the viewer; the stairs' fronts stand at z = 0, so that their
 * edges fall exactly on the columns of the text (Flow.module.css).
 */
import { mkdir } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";

const { abs, atan2, cos, exp, floor, max, min, PI, round, sin, sqrt } = Math;

/* ------------------------------------------------------------------ measures */

const STAIRS = { width: 1160 / 6, first: 62, rise: 25, depth: 176 };
const SLAB = { width: 148, height: 17, depth: 118 };
const EYE = [0, 1180, 2700]; // at the foot of the stairs, looking up the flight
const NEAR = 90; // nothing stands closer to the viewer than this

/** What is drawn: `only` is -1 for the flight, or an object's index. */
const STAIRS_VIEW = { x0: 0, x1: 1160, y0: 0, y1: 392, scale: 2 };
const OBJECT_VIEW = { x0: -4, x1: 152, y0: -2, y1: 170, scale: 2 };

const treadAt = (step) => STAIRS.first + step * STAIRS.rise;

/* ------------------------------------------------------------------- colours */

/** "#rrggbb" → linear light. */
const linear = (hex) =>
  [1, 3, 5].map((at) => {
    const v = parseInt(hex.slice(at, at + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });

const WHITE = linear("#fcfeff");
const PALE = linear("#cdeafd");
const MIST = linear("#e8f4fd");
const SKY = linear("#58bdf5");
const MID = linear("#0e97e2");
const DEEP = linear("#0874bd");
const DARK = linear("#0a63a4");
const PAGE = linear("#f7fcff");
/** The steps, from the first to the last. */
const STONE = ["#e4f3ff", "#d3ecfe", "#bfe4fe", "#a8dbfd", "#90d1fc", "#78c7fb"].map(linear);

/** The objects' blue, lighter towards the top (t from 0 to 1). */
const BLUES = Array.from({ length: 33 }, (_, k) => {
  const [low, high] = [linear("#0a86d4"), linear("#35b0f4")];
  return low.map((v, i) => v + ((high[i] - v) * k) / 32);
});
const blue = (t) => BLUES[(max(0, min(1, t)) * 32 + 0.5) | 0];

/* -------------------------------------------------------------------- shapes */

const len2 = (x, y) => sqrt(x * x + y * y);
const len3 = (x, y, z) => sqrt(x * x + y * y + z * z);

/** A box of half sizes a, b, c with edges rounded by r. */
function box(x, y, z, a, b, c, r) {
  const u = abs(x) - a + r;
  const v = abs(y) - b + r;
  const w = abs(z) - c + r;
  return len3(max(u, 0), max(v, 0), max(w, 0)) + min(max(u, v, w), 0) - r;
}

/** A rectangle of half sizes a, b with corners rounded by r. */
function rect(x, y, a, b, r) {
  const u = abs(x) - a + r;
  const v = abs(y) - b + r;
  return len2(max(u, 0), max(v, 0)) + min(max(u, v), 0) - r;
}

/** A flat shape at distance d, made 2h thick along z, its edges rounded by r. */
function solid(d, z, h, r) {
  const u = d + r;
  const w = abs(z) - h + r;
  return min(max(u, w), 0) + len2(max(u, 0), max(w, 0)) - r;
}

const polygon = (points) => (x, y) => {
  let d = Infinity;
  let sign = 1;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i++) {
    const px = points[i][0];
    const py = points[i][1];
    const ex = points[j][0] - px;
    const ey = points[j][1] - py;
    const wx = x - px;
    const wy = y - py;
    const t = max(0, min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    const bx = wx - ex * t;
    const by = wy - ey * t;
    d = min(d, bx * bx + by * by);
    const above = y >= py;
    const below = y < points[j][1];
    const left = ex * wy > ey * wx;
    if (above === below && below === left) sign = -sign;
  }
  return sign * sqrt(d);
};

/** The distance to a stroke from a to b. */
function stroke(x, y, ax, ay, bx, by) {
  const px = x - ax;
  const py = y - ay;
  const qx = bx - ax;
  const qy = by - ay;
  const t = max(0, min(1, (px * qx + py * qy) / (qx * qx + qy * qy)));
  return len2(px - qx * t, py - qy * t);
}

/** A rod with round ends. */
function rod(x, y, z, a, b, r) {
  const px = x - a[0];
  const py = y - a[1];
  const pz = z - a[2];
  const qx = b[0] - a[0];
  const qy = b[1] - a[1];
  const qz = b[2] - a[2];
  const t = max(0, min(1, (px * qx + py * qy + pz * qz) / (qx * qx + qy * qy + qz * qz)));
  return len3(px - qx * t, py - qy * t, pz - qz * t) - r;
}

/** Joins two shapes with a soft fillet. */
function blend(a, b, k) {
  const h = max(k - abs(a - b), 0) / k;
  return min(a, b) - h * h * k * 0.25;
}

/* ------------------------------------------------------------------- objects */

/** The colour and gloss of the nearest surface, left by the last look at the scene. */
const surface = { colour: WHITE, gloss: 1 };

/** Keeps the nearer of two parts, and its colour. */
function nearer(d, best, colour, gloss = 1) {
  if (d >= best) return best;
  surface.colour = colour;
  surface.gloss = gloss;
  return d;
}

/*
 * Each object stands with its foot at the origin and faces z. It returns the
 * distance to its nearest part.
 */

const FLAP = polygon([[-58, 43], [58, 43], [6, -7], [0, -9.5], [-6, -7]]);

function envelope(x, y0, z) {
  const y = y0 - 46;
  const fold = z > 9 && y < 6 && min(stroke(x, y, -58, -40, -10, 2), stroke(x, y, 58, -40, 10, 2)) < 1.3;
  const d = nearer(solid(rect(x, y, 64, 45, 10), z, 12, 5), Infinity, fold ? DEEP : blue((y + 40) / 85));
  return nearer(solid(FLAP(x, y) - 3, z - 12, 4.5, 2.6), d, WHITE);
}

const TAIL_LEFT = polygon([[-26, -20], [2, -20], [-24, -46]]);
const TAIL_RIGHT = polygon([[4, -14], [26, -14], [24, -36]]);

function speech(x, y, z) {
  // The bubble behind.
  const bx = x - 24;
  const by = y - 82;
  const bz = z + 17;
  const text = bz > 8 && min(stroke(bx, by, -20, 8, 20, 8), stroke(bx, by, -20, -6, 6, -6)) < 3;
  const back = blend(rect(bx, by, 42, 29, 15), TAIL_RIGHT(bx, by) - 2, 8);
  let d = nearer(solid(back, bz, 11, 5), Infinity, text ? SKY : WHITE);
  // The one in front.
  const fx = x + 16;
  const fy = y - 49;
  const fz = z - 13;
  const front = blend(rect(fx, fy, 47, 31, 16), TAIL_LEFT(fx, fy) - 2, 8);
  d = nearer(solid(front, fz, 12, 5.5), d, blue((fy + 34) / 66));
  const dot = min(abs(fx), abs(fx - 19), abs(fx + 19));
  return nearer(len3(dot, fy, fz - 7.5) - 8.2, d, WHITE);
}

const SHEET = polygon([[-40, -57], [40, -57], [40, 30], [15, 57], [-40, 57]]);
const CORNER = polygon([[15, 56], [15, 30], [40, 30]]);
const TICK = [[-10, 0, 9], [-3, -7, 9], [10.5, 7.5, 9]];

function proposal(x, y0, z) {
  const y = y0 - 62;
  let colour = WHITE;
  if (z > 5) {
    const lines = min(
      stroke(x, y, -26, 14, 25, 14),
      stroke(x, y, -26, -1, 25, -1),
      stroke(x, y, -26, -16, 8, -16),
      stroke(x, y, -26, -31, -2, -31),
    );
    if (stroke(x, y, -26, 34, -4, 34) < 3.6) colour = MID;
    else if (lines < 2.5) colour = SKY;
  }
  let d = nearer(solid(SHEET(x, y) - 5, z, 9, 4), Infinity, colour);
  d = nearer(solid(CORNER(x, y) - 2.5, z - 9, 3.4, 2), d, SKY);
  // The badge, with its tick.
  const bx = x - 36;
  const by = y + 34;
  const bz = z - 17;
  d = nearer(solid(len2(bx, by) - 24, bz, 9, 4.5), d, blue((by + 24) / 48));
  const tick = min(rod(bx, by, bz, TICK[0], TICK[1], 3.4), rod(bx, by, bz, TICK[1], TICK[2], 3.4));
  return nearer(tick, d, WHITE);
}

const LEAN = [cos(0.2), sin(0.2)]; // the screen leans back

/** The website on the laptop's screen. */
function website(x, y) {
  if (y > 29) {
    if (rect(x + 48, y - 34.5, 6, 2, 2) < 0) return MID;
    return rect(x - 32, y - 34.5, 20, 1.6, 1.6) < 0 ? PALE : WHITE;
  }
  if (y > -6) {
    if (min(stroke(x, y, -46, 17, -8, 17), stroke(x, y, -46, 7, -18, 7)) < 2.8) return WHITE;
    const hills = max(24 - abs(x - 32) * 0.95, 15 - abs(x - 8) * 0.8);
    return y + 6 < hills ? MIST : SKY;
  }
  for (const card of [-37, 0, 37]) if (rect(x - card, y + 21, 15.5, 9.5, 2) < 0) return card ? PALE : SKY;
  return WHITE;
}

const wrap = (v, period) => v - floor(v / period) * period;

function laptop(x, y, z0) {
  const z = z0 - 6;
  let colour = WHITE;
  if (y > 6) {
    if (rect(x, z + 11, 54, 19, 3) < 0) colour = wrap(x + 54, 9.8) > 1.8 && wrap(z + 30, 9.6) > 1.8 ? SKY : PALE;
    else if (rect(x, z - 23, 19, 9.5, 3) < 0) colour = PALE;
  }
  const d = nearer(box(x, y - 4.5, z, 70, 4.5, 42, 4), Infinity, colour);
  // The screen, turned about its hinge.
  const sy = (y - 7) * LEAN[0] - (z + 40) * LEAN[1] - 46;
  const sz = (y - 7) * LEAN[1] + (z + 40) * LEAN[0];
  const lit = sz > 1 && rect(x, sy, 61, 39.5, 3) < 0;
  return nearer(box(x, sy, sz, 66, 44.5, 3.6, 3.4), d, lit ? website(x, sy) : blue((sy + 40) / 85), lit ? 0.35 : 1);
}

const POINTER = polygon([[-20, 24], [-20, -20], [-9.5, -10.5], [-3.5, -24], [5, -20.2], [-1, -7], [13, -6.5]]);
const AXIS = [cos(0.32), sin(0.32)];
const TURN = [cos(0.1), sin(0.1)];

function globe(x, y, z) {
  const radius = 53;
  const h = y - radius - 1;
  const r = len3(x, h, z);
  let colour = blue((h + 44) / 96);
  if (abs(r - radius) < 3) {
    const u = x * AXIS[0] + h * AXIS[1];
    const v = h * AXIS[0] - x * AXIS[1];
    const angle = atan2(z, u) + 0.32;
    const off = angle - round(angle / (PI / 4)) * (PI / 4);
    const grid = min(abs(v), abs(v - 26), abs(v + 26), abs(sin(off)) * len2(u, z));
    if (grid < 1.7) colour = WHITE;
  }
  const d = nearer(r - radius, Infinity, colour);
  const px = x - 41;
  const py = y - 27;
  const pointer = POINTER(px * TURN[0] + py * TURN[1], py * TURN[0] - px * TURN[1]) - 3;
  return nearer(solid(pointer, z - 50, 6.5, 3), d, WHITE);
}

const BOOM = [[51, 16, 12], [38, 6.5, 40], [22, 6.5, 47], [20, 7, 47.5], [6, 7, 49]];

function headset(x, y, z) {
  const h = y - 53;
  const band = abs(h > 0 ? len2(x, h) - 46 : abs(x) - 46);
  let d =
    h > -16
      ? nearer(solid(band - 4.2, z, 9, 3.6), Infinity, WHITE)
      : nearer(len3(max(band - 1, 0), h + 16, max(abs(z) - 6, 0)) - 3, Infinity, WHITE);
  const cup = rect(y - 34, z, 27, 19, 17);
  d = nearer(solid(cup, abs(x) - 53, 10.5, 6), d, blue((y - 10) / 50));
  d = nearer(solid(cup + 2.5, abs(x) - 40, 7, 5), d, DARK);
  d = nearer(min(rod(x, y, z, BOOM[0], BOOM[1], 2.6), rod(x, y, z, BOOM[1], BOOM[2], 2.6)), d, DEEP);
  return nearer(rod(x, y, z, BOOM[3], BOOM[4], 6.6), d, MID);
}

/** The model, its turn in degrees, its shift from the step's middle, its size on the stairs and on a slab. */
const OBJECTS = [
  [envelope, 14, 0, 1.06, 0.98],
  [speech, 12, 2, 1.08, 1.02],
  [proposal, 14, -4, 1.06, 1.02],
  [laptop, 15, 0, 1.06, 0.94],
  [globe, 0, -6, 1.06, 1.02],
  [headset, 20, 0, 1.2, 1.04],
].map(([model, turn, shift, size, soloSize]) => ({
  model,
  turn: [cos((turn * PI) / 180), sin((turn * PI) / 180)],
  shift,
  size,
  soloSize,
}));

/* --------------------------------------------------------------------- scene */

/** The distance to an object standing at (x, y, z), or `best` if that is nearer. */
function object({ model, turn }, x, y, z, size, best) {
  const far = len3(x, y - 60, z) - 100;
  if (far > 14) return min(far, best); // too far off for its details to matter
  const colour = surface.colour;
  const gloss = surface.gloss;
  const d = model((x * turn[0] - z * turn[1]) / size, y / size, (x * turn[1] + z * turn[0]) / size) * size;
  if (d < best) return d;
  surface.colour = colour;
  surface.gloss = gloss;
  return best;
}

function flight(x, y, z) {
  const { width, depth } = STAIRS;
  const here = floor(x / width);
  let d = Infinity;
  for (let i = max(0, min(5, here - 1)); i <= max(0, min(5, here + 1)); i++) {
    const half = (treadAt(i) + 60) / 2;
    const step = box(x - (i + 0.5) * width, y - treadAt(i) + half, z + depth / 2, width / 2, half, depth / 2, 4.5);
    d = nearer(step, d, STONE[i], 0.55);
  }
  for (let i = 0; i < 6; i++) {
    const o = OBJECTS[i];
    d = object(o, x - (i + 0.5) * width - o.shift, y - treadAt(i), z + depth * 0.47, o.size, d);
  }
  return d;
}

function alone(i, x, y, z) {
  const { width, height, depth } = SLAB;
  const slab = box(x - width / 2, y - height / 2, z + depth / 2, width / 2, height / 2, depth / 2, 5);
  const d = nearer(slab, Infinity, STONE[i], 0.55);
  return object(OBJECTS[i], x - width / 2, y - height, z + depth * 0.47, OBJECTS[i].soloSize, d);
}

/* --------------------------------------------------------------------- light */

function unit(x, y, z) {
  const l = len3(x, y, z);
  return [x / l, y / l, z / l];
}
const KEY = unit(-0.52, 0.9, 0.88); // a window at the upper left

/** The bright room around the scene; `mirrored` shows its window, for reflections. */
function room(x, y, z, mirrored, out) {
  const t = y * 0.5 + 0.5;
  const up = t * t * (3 - 2 * t);
  let lamp = 0;
  if (mirrored) {
    const near = max(0, min(1, (x * KEY[0] + y * KEY[1] + z * KEY[2] - 0.86) / 0.07));
    lamp = near * near * (3 - 2 * near) * 3.4;
    lamp += max(0, min(1, (x - 0.55) * 10, (0.92 - x) * 10, (y + 0.1) * 6.7)) * 0.9; // a strip at the right
  }
  out[0] = 0.6 + 0.26 * up + lamp;
  out[1] = 0.76 + 0.17 * up + lamp;
  out[2] = 0.92 + 0.1 * up + lamp;
}

/* ------------------------------------------------------------------ renderer */

function draw({ view, only, samples, buffer, counter, seed }) {
  const scene = only < 0 ? flight : (x, y, z) => alone(only, x, y, z);
  const [width, height] = sizeOf(view);
  const pixels = new Float32Array(buffer);
  const rows = new Int32Array(counter);

  let state = seed;
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // Evenly spread samples in eight dimensions, shifted from pixel to pixel.
  const steps = Array.from({ length: 8 }, (_, i) => 1 / 1.0850702 ** (i + 1));
  const shift = new Float64Array(8);
  let sample = 0;
  const even = (dimension) => (shift[dimension] + steps[dimension] * sample) % 1;

  /** How far a ray gets before it meets something; -1 if it doesn't. */
  const march = (ox, oy, oz, dx, dy, dz, reach, tries) => {
    let t = 0;
    for (let i = 0; i < tries && t < reach; i++) {
      const d = scene(ox + dx * t, oy + dy * t, oz + dz * t);
      if (d < 0.04) return t;
      t += d;
    }
    return t < reach ? t : -1;
  };

  const light = [0, 0, 0];
  const sum = [0, 0, 0];
  for (let row = Atomics.add(rows, 0, 1); row < height; row = Atomics.add(rows, 0, 1)) {
    for (let column = 0; column < width; column++) {
      let hits = 0;
      sum.fill(0);
      for (let i = 0; i < 8; i++) shift[i] = random();
      for (sample = 0; sample < samples; sample++) {
        if (sample === 16 && hits === 0) break; // empty
        const [dx, dy, dz] = unit(
          view.x0 + (column + even(0)) / view.scale - EYE[0],
          view.y1 - (row + even(1)) / view.scale - EYE[1],
          -EYE[2],
        );
        const start = (NEAR - EYE[2]) / dz;
        const t = march(EYE[0] + dx * start, EYE[1] + dy * start, NEAR, dx, dy, dz, 480, 110);
        if (t < 0) continue;
        hits++;

        let x = EYE[0] + dx * (start + t);
        let y = EYE[1] + dy * (start + t);
        let z = NEAR + dz * t;
        scene(x, y, z);
        let { colour } = surface;
        const { gloss } = surface;
        const e = 0.12;
        const a = scene(x + e, y - e, z - e);
        const b = scene(x - e, y - e, z + e);
        const c = scene(x - e, y + e, z - e);
        const d = scene(x + e, y + e, z + e);
        const [nx, ny, nz] = unit(a - b - c + d, c + d - a - b, b + d - a - c);
        // The stairs' fronts melt into the white sheet below them.
        if (only < 0 && nz > 0.7 && STONE.includes(colour)) {
          const fade = 0.72 * max(0, min(1, 1 - y / 130)) ** 1.3;
          colour = colour.map((v, i) => v + (PAGE[i] - v) * fade);
        }
        x += nx * 0.25;
        y += ny * 0.25;
        z += nz * 0.25;
        let [red, green, blueLight] = [0, 0, 0];

        // The window's light, with soft shadows.
        {
          const [angle, spread] = [2 * PI * even(2), 0.3 * sqrt(even(3))];
          const [lx, ly, lz] = unit(
            KEY[0] + cos(angle) * spread,
            KEY[1] + sin(angle) * spread * 0.6,
            KEY[2] + sin(angle) * spread * 0.8,
          );
          const facing = nx * lx + ny * ly + nz * lz;
          if (facing > 0 && march(x, y, z, lx, ly, lz, 420, 60) < 0) {
            red += facing * 0.66;
            green += facing * 0.675;
            blueLight += facing * 0.68;
          }
        }
        // The room's light, or the colour of what stands in its way.
        {
          const [angle, h] = [2 * PI * even(4), 1 - 2 * even(5)];
          const flat = sqrt(1 - h * h);
          const [lx, ly, lz] = unit(nx + flat * cos(angle), ny + flat * sin(angle), nz + h);
          const reach = march(x, y, z, lx, ly, lz, 260, 40);
          if (reach < 0) {
            room(lx, ly, lz, false, light);
            red += light[0] * 0.72;
            green += light[1] * 0.72;
            blueLight += light[2] * 0.72;
          } else {
            scene(x + lx * reach, y + ly * reach, z + lz * reach);
            red += surface.colour[0] * 0.4;
            green += surface.colour[1] * 0.45;
            blueLight += surface.colour[2] * 0.5;
          }
        }
        red *= colour[0];
        green *= colour[1];
        blueLight *= colour[2];

        // The clear coat.
        const facing = max(0, -(nx * dx + ny * dy + nz * dz));
        const coat = (0.055 + 0.55 * (1 - facing) ** 5) * gloss;
        const [rx, ry, rz] = unit(
          dx + 2 * facing * nx + (even(6) - 0.5) * 0.07,
          dy + 2 * facing * ny + (even(7) - 0.5) * 0.07,
          dz + 2 * facing * nz + (random() - 0.5) * 0.07,
        );
        const reach = march(x, y, z, rx, ry, rz, 260, 40);
        if (reach < 0) room(rx, ry, rz, true, light);
        else {
          scene(x + rx * reach, y + ry * reach, z + rz * reach);
          light[0] = surface.colour[0] * 0.75;
          light[1] = surface.colour[1] * 0.78;
          light[2] = surface.colour[2] * 0.82;
        }
        sum[0] += min(1.6, red + (light[0] - red) * coat);
        sum[1] += min(1.6, green + (light[1] - green) * coat);
        sum[2] += min(1.6, blueLight + (light[2] - blueLight) * coat);
      }
      if (hits) pixels.set([sum[0] / hits, sum[1] / hits, sum[2] / hits, hits / samples], (row * width + column) * 4);
    }
  }
}

const sizeOf = (view) => [round((view.x1 - view.x0) * view.scale), round((view.y1 - view.y0) * view.scale)];

/** Linear light → 0–255, with a soft shoulder so that the whites don't burn out. */
function tone(light) {
  const v = light > 0.8 ? 0.8 + 0.2 * (1 - exp(-(light - 0.8) / 0.2)) : light;
  return round(255 * min(1, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
}

async function render(file, view, only, samples) {
  const { default: sharp } = await import("sharp");
  const [width, height] = sizeOf(view);
  const buffer = new SharedArrayBuffer(width * height * 16);
  const counter = new SharedArrayBuffer(4);
  const workers = max(1, availableParallelism() - 1);
  await Promise.all(
    Array.from({ length: workers }, (_, i) => {
      const worker = new Worker(fileURLToPath(import.meta.url), {
        workerData: { view, only, samples, buffer, counter, seed: (i + 1) * 7919 },
      });
      return new Promise((resolve, reject) => worker.once("exit", resolve).once("error", reject));
    }),
  );
  const pixels = new Float32Array(buffer);
  const bytes = Buffer.alloc(width * height * 4);
  for (let i = 0; i < bytes.length; i++) bytes[i] = i % 4 === 3 ? round(255 * pixels[i]) : tone(pixels[i]);
  const image = sharp(bytes, { raw: { width, height, channels: 4 } });
  const { size } = await image.webp({ quality: 90, alphaQuality: 90, effort: 6 }).toFile(file);
  console.log(`${file}  ${width} × ${height}  ${round(size / 1024)} KB`);
}

if (isMainThread) {
  const [, , what = "all", samples = "48", dir] = process.argv;
  const out = dir ?? join(dirname(fileURLToPath(import.meta.url)), "../src/assets/images");
  await mkdir(out, { recursive: true });
  if (what !== "stairs") {
    for (let i = 0; i < 6; i++) await render(join(out, `flow-object-0${i + 1}.webp`), OBJECT_VIEW, i, +samples);
  }
  if (what !== "objects") await render(join(out, "flow-stairs.webp"), STAIRS_VIEW, -1, +samples);
} else {
  draw(workerData);
  parentPort?.close();
}
