#!/usr/bin/env node
/*
 * Builds the pictures of the SUPPORT section from the client's design (a
 * 1568 × 1003 mock-up):
 *
 *   src/assets/images/support-bg.webp       (no longer used by the page: it
 *                                           draws its own ribbons)
 *                                           the background (pale
 *                                           blue ribbons), with the heading
 *                                           and the cards painted out and
 *                                           the cards' shadow taken out
 *   src/assets/images/support-art-01.webp   each card's picture (the right
 *   … support-art-06.webp                   part of the card, inside its
 *                                           white rim), with the design's
 *                                           text painted out, fading out
 *                                           towards the card's text
 *
 * Painted out = filled from the surrounding colours (push–pull), then
 * softened. Everything else on the cards (the number tab, the icons, the
 * type, the rim and the shadow) is drawn by the page itself.
 *
 * Usage: node scripts/build-support-art.mjs <mock-up.png>
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../src/assets/images");

const [mockPath] = process.argv.slice(2);
if (!mockPath) {
  console.error("Usage: node scripts/build-support-art.mjs <mock-up.png>");
  process.exit(1);
}

const DESIGN_W = 1568;
const DESIGN_H = 1003;

/** The cards' outer edges in the design (px), and the width of their white rim. */
const CARDS = [
  { x0: 45.3, y0: 263, x1: 520.3, y1: 567.5 },
  { x0: 548.8, y0: 263, x1: 1024.9, y1: 567.5 },
  { x0: 1052.9, y0: 263, x1: 1528.9, y1: 567.5 },
  { x0: 45.3, y0: 593, x1: 520.3, y1: 918.5 },
  { x0: 548.8, y0: 593, x1: 1024.9, y1: 918.5 },
  { x0: 1052.9, y0: 593, x1: 1528.9, y1: 918.5 },
];
const RIM = 5;
const RADIUS = 22;
/** The block of the six cards, and its anti-aliased edge and pale outline, painted out with it. */
const GRID = { x0: CARDS[0].x0, y0: CARDS[0].y0, x1: CARDS[5].x1, y1: CARDS[5].y1 };
const EDGE = 2.5;

/**
 * The design's shadow around each card, fitted on the plain background next
 * to the cards (to within a grey level on average): about a CSS
 * `box-shadow: 0 12.4px 27.9px -7.2px rgb(7 140 230 / 0.27)`. It is taken
 * out of the background, as the page draws its own.
 */
const SHADOW = { colour: [7, 140, 230], alpha: 0.271, sigma: 13.96, spread: -7.25, offsetY: 12.44 };

/**
 * The design's text on each card (title lines, the yellow rule, body lines):
 * ink boxes in design px.
 */
const TEXT = [
  [[162, 324, 367, 348], [162, 366, 213, 370], [89, 399, 283, 416], [89, 426, 315, 443], [89, 454, 312, 470], [92, 481, 308, 498], [89, 509, 254, 526]],
  [[685, 309, 878, 333], [685, 343, 792, 367], [685, 383, 735, 386], [600, 408, 793, 425], [600, 435, 812, 452], [601, 461, 800, 478], [600, 488, 829, 504], [600, 514, 820, 530]],
  [[1179, 306, 1437, 330], [1178, 340, 1282, 364], [1178, 381, 1228, 385], [1100, 408, 1331, 425], [1099, 436, 1330, 453], [1100, 463, 1293, 479], [1099, 488, 1277, 505], [1101, 514, 1286, 531]],
  [[165, 643, 422, 667], [164, 677, 277, 703], [165, 719, 215, 723], [90, 748, 247, 766], [90, 777, 315, 794], [90, 805, 357, 822], [90, 834, 337, 851], [90, 862, 276, 879]],
  [[686, 641, 911, 666], [686, 676, 827, 701], [686, 718, 737, 722], [600, 748, 835, 766], [600, 777, 850, 796], [600, 805, 846, 822], [604, 834, 790, 851], [600, 862, 684, 879]],
  [[1180, 640, 1397, 665], [1181, 675, 1344, 700], [1181, 718, 1230, 721], [1105, 748, 1375, 766], [1105, 777, 1374, 794], [1101, 805, 1346, 822], [1100, 834, 1373, 851], [1101, 862, 1283, 879]],
];
const TEXT_PAD = 5;

/**
 * The heading block (label with its rules, heading, lead): one area in design
 * px, a box around the label and the heading over a wider one around the lead.
 */
const HEADING = [
  { x0: 474, y0: 28, x1: 1090, y1: 190 },
  { x0: 431, y0: 190, x1: 1137, y1: 235 },
];
const HEADING_RADIUS = 12;

/**
 * Each card's picture starts ART_FROM px right of the card's inner left edge.
 * It is opaque from FADE[1] px (design px from the card's outer left edge)
 * and fades out to the left, reaching 0 at FADE[0], where the card is plain.
 */
const ART_FROM = 150;
const FADE = [
  [176, 236],
  [236, 300],
  [236, 300],
  [250, 316],
  [236, 300],
  [228, 292],
];

/* ------------------------------------------------------------ helpers */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Distance from (x, y) to a rounded rectangle (negative inside). */
function roundRectDistance(r, x, y, radius) {
  const cx = (r.x0 + r.x1) / 2;
  const cy = (r.y0 + r.y1) / 2;
  const hx = (r.x1 - r.x0) / 2 - radius;
  const hy = (r.y1 - r.y0) / 2 - radius;
  const qx = Math.abs(x + 0.5 - cx) - hx;
  const qy = Math.abs(y + 0.5 - cy) - hy;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
}

const inBox = ([x0, y0, x1, y1], x, y, pad) => x >= x0 - pad && x <= x1 + pad && y >= y0 - pad && y <= y1 + pad;

/** The normal distribution's cumulative function (Abramowitz–Stegun 7.1.26 for erf). */
function normalCdf(z) {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return z < 0 ? (1 - erf) / 2 : (1 + erf) / 2;
}

/**
 * The opacity of the design's shadows at pixel (x, y): each card's shadow is
 * a blurred box (the card offset by SHADOW.offsetY and grown by
 * SHADOW.spread); where shadows overlap, they stack.
 */
function shadowAlpha(x, y) {
  const { alpha, sigma, spread, offsetY } = SHADOW;
  const px = x + 0.5;
  const py = y + 0.5;
  let clear = 1;
  for (const card of CARDS) {
    const fx = normalCdf((px - (card.x0 - spread)) / sigma) - normalCdf((px - (card.x1 + spread)) / sigma);
    const fy = normalCdf((py - (card.y0 + offsetY - spread)) / sigma) - normalCdf((py - (card.y1 + offsetY + spread)) / sigma);
    clear *= 1 - alpha * fx * fy;
  }
  return 1 - clear;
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

/**
 * Paints out the pixels whose `known` is 0: fills them from the pixels whose
 * `source` is 1 (by default the known ones), softens the fill (sigma
 * `soften`), and blends the known pixels next to a hole into it (over about
 * 2 × `feather` px).
 */
function paintOut(rgb, known, w, h, soften, source = known, feather = 1.5) {
  const filled = blur(fillHoles(rgb, source, w, h), w, h, 3, soften);
  const edge = blur(known, w, h, 1, feather);
  const out = new Float32Array(rgb.length);
  for (let i = 0; i < w * h; i++) {
    const m = known[i] * edge[i];
    for (let c = 0; c < 3; c++) out[i * 3 + c] = rgb[i * 3 + c] * m + filled[i * 3 + c] * (1 - m);
  }
  return out;
}

/** The known pixels that are near-white (luma above 238). */
function lightOnly(rgb, known, n) {
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const luma = 0.299 * rgb[i * 3] + 0.587 * rgb[i * 3 + 1] + 0.114 * rgb[i * 3 + 2];
    out[i] = known[i] && luma > 238 ? 1 : 0;
  }
  return out;
}

const toBytes = (arr) => Uint8ClampedArray.from(arr, (v) => Math.round(v));

/* --------------------------------------------------------------- read */

const { data: mock, info } = await sharp(mockPath).removeAlpha().raw().toBuffer({ resolveWithObject: true });
if (info.width !== DESIGN_W || info.height !== DESIGN_H) {
  console.error(`Expected a ${DESIGN_W} × ${DESIGN_H} design, got ${info.width} × ${info.height}.`);
  process.exit(1);
}

function region(left, top, width, height) {
  const rgb = new Float32Array(width * height * 3);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      for (let c = 0; c < 3; c++) rgb[(y * width + x) * 3 + c] = mock[((y + top) * DESIGN_W + x + left) * 3 + c];
  return rgb;
}

/* --------------------------------------------------------- background */

async function buildBackground() {
  const w = DESIGN_W;
  const h = DESIGN_H;
  const rgb = region(0, 0, w, h);
  const heading = new Float32Array(w * h);
  const grid = new Float32Array(w * h); // depth inside the cards' block (0 outside)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      heading[i] = HEADING.some((b) => roundRectDistance(b, x, y, HEADING_RADIUS) < 0) ? 1 : 0;
      grid[i] = Math.max(0, EDGE - roundRectDistance(GRID, x, y, RADIUS));
      // Around the cards: take the shadow out (undo its blend), so the
      // ribbons run on up to the cards.
      if (!grid[i]) {
        const a = shadowAlpha(x, y);
        for (let c = 0; c < 3; c++) rgb[i * 3 + c] = (rgb[i * 3 + c] - a * SHADOW.colour[c]) / (1 - a);
      }
    }
  // The cards' block (the cards and the gaps between them) becomes one plain,
  // light area, as the page's cards do not sit exactly where the design's
  // do. Next to its edge it takes the colours around it, so the ribbons run
  // on a little way under the cards.
  const known = Float32Array.from(grid, (v, i) => (v || heading[i] ? 0 : 1));
  const near = paintOut(rgb, known, w, h, 2, known);
  const plain = paintOut(rgb, known, w, h, 14, lightOnly(rgb, known, w * h));
  const behindCards = new Float32Array(rgb.length);
  for (let i = 0; i < w * h; i++) {
    const t = smoothstep(2, 12, grid[i]);
    for (let c = 0; c < 3; c++) behindCards[i * 3 + c] = near[i * 3 + c] * (1 - t) + plain[i * 3 + c] * t;
  }
  // Behind the heading: from the light parts only, as the ribbons in the
  // corners would tint it.
  const notHeading = Float32Array.from(heading, (v) => 1 - v);
  const out = paintOut(behindCards, notHeading, w, h, 14, lightOnly(behindCards, notHeading, w * h), 5);
  await sharp(Buffer.from(toBytes(out).buffer), { raw: { width: w, height: h, channels: 3 } })
    .webp({ quality: 86, effort: 6 })
    .toFile(join(OUT, "support-bg.webp"));
  return { width: w, height: h };
}

/* -------------------------------------------------------------- cards */

async function buildArt(index) {
  const card = CARDS[index];
  const innerLeft = Math.round(card.x0 + RIM);
  const left = innerLeft + ART_FROM;
  const top = Math.round(card.y0 + RIM);
  const right = Math.round(card.x1 - RIM);
  const bottom = Math.round(card.y1 - RIM);
  const w = right - left;
  const h = bottom - top;
  const rgb = region(left, top, w, h);
  const known = new Float32Array(w * h).fill(1);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (TEXT[index].some((b) => inBox(b, x + left, y + top, TEXT_PAD))) known[y * w + x] = 0;
  // Fill from the plain (near-white) parts of the card only, so the pictures
  // next to the text do not tint the fill.
  const clean = paintOut(rgb, known, w, h, 2, lightOnly(rgb, known, w * h));
  const [a0, a1] = FADE[index];
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const fromCardLeft = x + left - card.x0;
      for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.round(clean[i * 3 + c]);
      out[i * 4 + 3] = Math.round(255 * smoothstep(a0, a1, fromCardLeft));
    }
  const name = `support-art-${String(index + 1).padStart(2, "0")}.webp`;
  await sharp(Buffer.from(out.buffer), { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 100, effort: 6 })
    .toFile(join(OUT, name));
  return `${name} ${w}×${h}`;
}

const bg = await buildBackground();
console.log(`support-bg.webp ${bg.width}×${bg.height}`);
for (let i = 0; i < CARDS.length; i++) console.log(await buildArt(i));
