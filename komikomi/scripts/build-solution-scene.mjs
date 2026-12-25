#!/usr/bin/env node
/*
 * Builds the pictures of the SOLUTION section from the client's material:
 *
 *   src/assets/images/solution-man.webp     the supplied photo (cut-out of a man
 *                                           on the phone at a laptop), with
 *                                           his body made fully opaque
 *   src/assets/images/solution-office.webp  the out-of-focus office behind him
 *   src/assets/images/solution-leaves.webp  the out-of-focus leaves in front
 *
 * The office and the leaves come from the client's design (a 1920 × 819
 * mock-up). That design shows a similar man in the same place; he is painted
 * out (filled from the surrounding colours, then softened — it is out of
 * focus), and the supplied photo stands in front instead. The office picture
 * starts at x = 800 of the design (left of the gold line, where the section's
 * light panel covers it) and runs on for EXTEND px past the design's right
 * edge, fading into BASE, for screens wider than 1920px.
 *
 * Usage: node scripts/build-solution-scene.mjs <mock-up.png> <photo.png>
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../src/assets/images");

const [mockPath, photoPath] = process.argv.slice(2);
if (!mockPath || !photoPath) {
  console.error("Usage: node scripts/build-solution-scene.mjs <mock-up.png> <photo.png>");
  process.exit(1);
}

/** Left edge and size of the office picture, in px of the design. */
const OFFICE_X = 800;
const DESIGN_W = 1920;
const DESIGN_H = 819;
const EXTEND = 240;
/** Colour the office fades into on very wide screens (also the CSS fallback). */
const BASE = [43, 48, 52];

/** Where the supplied photo stands in the design (see Solution.module.css). */
const MAN = { x: 847, y: 38, scale: 0.71 };

/** x of the gold line's centre at height y (measured on the design). */
function lineX(y) {
  const bend = y > 770 ? 28 * ((y - 770) / 49) ** 2 : 0;
  return 1202.5 - 0.43125 * y - bend;
}

/* ------------------------------------------------------------ helpers */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Point-in-polygon test (even-odd rule). */
function inside(poly, x, y) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/** Separable Gaussian blur of a planar Float32Array with `ch` channels. */
function blur(src, w, h, ch, sigma) {
  if (sigma <= 0) return src.slice();
  const r = Math.ceil(sigma * 3);
  const k = new Float32Array(2 * r + 1);
  let sum = 0;
  for (let i = -r; i <= r; i++) sum += k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma));
  for (let i = 0; i < k.length; i++) k[i] /= sum;
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (let c = 0; c < ch; c++) {
        let acc = 0;
        for (let i = -r; i <= r; i++) {
          const xx = Math.min(w - 1, Math.max(0, x + i));
          acc += src[(y * w + xx) * ch + c] * k[i + r];
        }
        tmp[(y * w + x) * ch + c] = acc;
      }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (let c = 0; c < ch; c++) {
        let acc = 0;
        for (let i = -r; i <= r; i++) {
          const yy = Math.min(h - 1, Math.max(0, y + i));
          acc += tmp[(yy * w + x) * ch + c] * k[i + r];
        }
        out[(y * w + x) * ch + c] = acc;
      }
  return out;
}

/**
 * Fills the pixels whose weight is 0 from the known ones around them
 * (push–pull: averages over a pyramid, then interpolated back down).
 */
function fillHoles(rgb, weight, w, h) {
  const levels = [];
  let p = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) for (let c = 0; c < 3; c++) p[i * 3 + c] = rgb[i * 3 + c] * weight[i];
  let wt = weight.slice();
  let lw = w;
  let lh = h;
  levels.push({ p, wt, w: lw, h: lh });
  while (lw > 1 || lh > 1) {
    const nw = Math.ceil(lw / 2);
    const nh = Math.ceil(lh / 2);
    const np = new Float32Array(nw * nh * 3);
    const nwt = new Float32Array(nw * nh);
    for (let y = 0; y < nh; y++)
      for (let x = 0; x < nw; x++) {
        let n = 0;
        let s0 = 0;
        let s1 = 0;
        let s2 = 0;
        let sw = 0;
        for (let dy = 0; dy < 2; dy++)
          for (let dx = 0; dx < 2; dx++) {
            const sx = 2 * x + dx;
            const sy = 2 * y + dy;
            if (sx >= lw || sy >= lh) continue;
            const j = sy * lw + sx;
            s0 += p[j * 3];
            s1 += p[j * 3 + 1];
            s2 += p[j * 3 + 2];
            sw += wt[j];
            n++;
          }
        const o = y * nw + x;
        np[o * 3] = s0 / n;
        np[o * 3 + 1] = s1 / n;
        np[o * 3 + 2] = s2 / n;
        nwt[o] = sw / n;
      }
    p = np;
    wt = nwt;
    lw = nw;
    lh = nh;
    levels.push({ p, wt, w: lw, h: lh });
  }
  const top = levels[levels.length - 1];
  let f = new Float32Array(3);
  for (let c = 0; c < 3; c++) f[c] = top.wt[0] > 0 ? top.p[c] / top.wt[0] : 0;
  for (let k = levels.length - 2; k >= 0; k--) {
    const { p: lp, wt: lwt, w: cw, h: ch } = levels[k];
    const { w: uw, h: uh } = levels[k + 1];
    const nf = new Float32Array(cw * ch * 3);
    for (let y = 0; y < ch; y++)
      for (let x = 0; x < cw; x++) {
        const fx = Math.min(uw - 1, Math.max(0, (x + 0.5) / 2 - 0.5));
        const fy = Math.min(uh - 1, Math.max(0, (y + 0.5) / 2 - 0.5));
        const x0 = Math.floor(fx);
        const y0 = Math.floor(fy);
        const x1 = Math.min(uw - 1, x0 + 1);
        const y1 = Math.min(uh - 1, y0 + 1);
        const tx = fx - x0;
        const ty = fy - y0;
        const i = y * cw + x;
        for (let c = 0; c < 3; c++) {
          const u =
            (f[(y0 * uw + x0) * 3 + c] * (1 - tx) + f[(y0 * uw + x1) * 3 + c] * tx) * (1 - ty) +
            (f[(y1 * uw + x0) * 3 + c] * (1 - tx) + f[(y1 * uw + x1) * 3 + c] * tx) * ty;
          nf[i * 3 + c] = lp[i * 3 + c] + (1 - lwt[i]) * u;
        }
      }
    f = nf;
  }
  return f;
}

const toBytes = (arr) => Uint8ClampedArray.from(arr, (v) => Math.round(v));

/* ---------------------------------------------------------------- man */

async function buildMan() {
  const { data, info } = await sharp(photoPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // The body was stored at alpha 253 (99%); make it fully opaque and keep the
  // soft edge in proportion.
  for (let i = 3; i < data.length; i += 4) data[i] = Math.min(255, Math.round((data[i] * 255) / 253));
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .webp({ quality: 86, alphaQuality: 100, effort: 6 })
    .toFile(join(OUT, "solution-man.webp"));
  return info;
}

/* ------------------------------------------------------------- office */

/**
 * Outline of the man in the design (with a margin), in design px. Everything
 * inside is painted out.
 */
const DESIGN_MAN = [
  [858, 498], [1000, 478], [1150, 460], [1203, 448], [1224, 400], [1226, 300],
  [1256, 268], [1282, 244], [1262, 180], [1264, 118], [1290, 58], [1356, 26],
  [1440, 20], [1528, 26], [1596, 76], [1612, 160], [1606, 248], [1620, 280],
  [1708, 306], [1790, 326], [1858, 366], [1890, 418], [1896, 500], [1896, 640],
  [1890, 700], [1890, 776], [846, 778],
];

/**
 * Colour of the painted-out area away from its edge: the dark wall (left of
 * x 1250 the window, but the fill near its edge decides there), and the desk
 * at the bottom.
 */
function behindMan(x, y) {
  const window = [150, 162, 168];
  const wall = [56, 61, 66];
  const desk = [86, 92, 100];
  const tx = smoothstep(1235, 1265, x);
  const ty = smoothstep(690, 770, y);
  return [0, 1, 2].map((c) => (window[c] * (1 - tx) + wall[c] * tx) * (1 - ty) + desk[c] * ty);
}

async function buildOffice() {
  const width = DESIGN_W - OFFICE_X;
  const { data } = await sharp(mockPath)
    .removeAlpha()
    .extract({ left: OFFICE_X, top: 0, width, height: DESIGN_H })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const n = width * DESIGN_H;
  const rgb = new Float32Array(n * 3);
  const known = new Float32Array(n);
  for (let y = 0; y < DESIGN_H; y++)
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const gx = x + OFFICE_X;
      for (let c = 0; c < 3; c++) rgb[i * 3 + c] = data[i * 3 + c];
      // Unknown: the light panel left of the gold line (+4px), and the man.
      known[i] = gx > lineX(y) + 4 && !inside(DESIGN_MAN, gx, y) ? 1 : 0;
    }
  const local = fillHoles(rgb, known, width, DESIGN_H);
  // The fill follows the nearby colours for some 10–60px, then the wall.
  const near = blur(known, width, DESIGN_H, 1, 18);
  for (let y = 0; y < DESIGN_H; y++)
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const t = 1 - smoothstep(0.02, 0.35, near[i]);
      const prior = behindMan(x + OFFICE_X, y);
      for (let c = 0; c < 3; c++) local[i * 3 + c] = local[i * 3 + c] * (1 - t) + prior[c] * t;
    }
  const filled = blur(local, width, DESIGN_H, 3, 10);
  // Known pixels stay as they are; next to a hole they blend into the fill.
  const soft = blur(known, width, DESIGN_H, 1, 3);
  const outW = width + EXTEND;
  const out = new Float32Array(outW * DESIGN_H * 3);
  for (let y = 0; y < DESIGN_H; y++)
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const m = known[i] * soft[i];
      for (let c = 0; c < 3; c++) out[(y * outW + x) * 3 + c] = rgb[i * 3 + c] * m + filled[i * 3 + c] * (1 - m);
    }
  // Past the design's right edge: the colours of its last 16 columns, much
  // blurred and half-way to BASE, fading into BASE.
  const edge = new Float32Array(DESIGN_H * 3);
  for (let y = 0; y < DESIGN_H; y++)
    for (let k = 0; k < 16; k++)
      for (let c = 0; c < 3; c++) edge[y * 3 + c] += out[(y * outW + width - 1 - k) * 3 + c] / 16;
  const edgeBlur = blur(edge, 1, DESIGN_H, 3, 48);
  for (let y = 0; y < DESIGN_H; y++)
    for (let k = 0; k < EXTEND; k++) {
      const s = smoothstep(0, 48, k);
      const t = smoothstep(0, EXTEND * 0.8, k);
      for (let c = 0; c < 3; c++) {
        const far = (edgeBlur[y * 3 + c] + BASE[c]) / 2;
        const seam = out[(y * outW + width - 1) * 3 + c] * (1 - s) + far * s;
        out[(y * outW + width + k) * 3 + c] = seam * (1 - t) + BASE[c] * t;
      }
    }
  await sharp(Buffer.from(toBytes(out).buffer), { raw: { width: outW, height: DESIGN_H, channels: 3 } })
    .webp({ quality: 80, effort: 6 })
    .toFile(join(OUT, "solution-office.webp"));
  return { width: outW, height: DESIGN_H };
}

/* ------------------------------------------------------------- leaves */

/** Where the leaves are (design px); the mug and the pocket square stay out. */
const LEAVES_BOX = { x: 1660, y: 460, w: DESIGN_W - 1660, h: DESIGN_H - 460 };
const LEAVES = [
  [1702, 470], [1920, 462], [1920, 819], [1668, 819], [1668, 704], [1700, 690], [1700, 560],
];
/** Colour behind the leaves in the design (his dark suit). */
const BEHIND = [18, 22, 28];

async function buildLeaves() {
  const { x: bx, y: by, w, h } = LEAVES_BOX;
  const data = await sharp(mockPath).removeAlpha().extract({ left: bx, top: by, width: w, height: h }).raw().toBuffer();
  const region = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) region[y * w + x] = inside(LEAVES, x + bx, y + by) ? 1 : 0;
  const regionSoft = blur(region, w, h, 1, 5);
  const key = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const [r, g, b] = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
    const green = smoothstep(4, 20, g - Math.max(r, b));
    const bright = smoothstep(60, 140, 0.3 * r + 0.59 * g + 0.11 * b);
    key[i] = Math.max(green, bright) * regionSoft[i];
  }
  const alpha = blur(key, w, h, 1, 1.2);
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      // Fade out at the design's right edge (wider screens show past it).
      const a = alpha[i] * smoothstep(0, 28, w - 1 - x);
      for (let c = 0; c < 3; c++) {
        const v = data[i * 3 + c];
        out[i * 4 + c] = a > 0.02 ? (v - (1 - alpha[i]) * BEHIND[c]) / Math.max(alpha[i], 0.02) : v;
      }
      out[i * 4 + 3] = a * 255;
    }
  await sharp(Buffer.from(out.buffer), { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toFile(join(OUT, "solution-leaves.webp"));
  return { width: w, height: h };
}

const man = await buildMan();
const office = await buildOffice();
const leaves = await buildLeaves();
console.log(
  `solution-man.webp ${man.width}×${man.height} (placed at ${MAN.x}, ${MAN.y}, ×${MAN.scale})\n` +
    `solution-office.webp ${office.width}×${office.height} (from x ${OFFICE_X})\n` +
    `solution-leaves.webp ${leaves.width}×${leaves.height} (at ${LEAVES_BOX.x}, ${LEAVES_BOX.y})`,
);
