#!/usr/bin/env node
/*
 * Builds the logo's pictures from the client's logo file (a 2172 × 724
 * transparent PNG):
 *
 *   src/assets/images/logo.png        the whole logo, cropped to its edges
 *   src/assets/images/logo-mark.png   its initial K, for the icons (/share-card)
 *   src/assets/images/logo-white.webp the logo in white light, for the footer
 *   public/logo.png                   the logo on white, for structured data
 *
 * The shapes and colours are the client's. Only the file is cleaned: stray,
 * almost transparent specks around the letters are removed, the inside of the
 * letters (98–99% opaque in the file) is made fully opaque, and the
 * half-transparent edge pixels take the colour of the letter beside them.
 *
 * Usage: node scripts/build-logo.mjs <logo.png>
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [source] = process.argv.slice(2);
if (!source) {
  console.error("Usage: node scripts/build-logo.mjs <logo.png>");
  process.exit(1);
}

/** Opacity up to CLEAR becomes 0 and from SOLID becomes 255; even steps between. */
const CLEAR = 20;
const SOLID = 235;
/** A point inside the initial K. */
const K_SEED = { x: 380, y: 280 };
/** The square cut out for the icon: the K with even margins; its long stroke runs off the right side. */
const K_FRAME = { x: 49, y: 0, size: 780 };
/** The white of the strokes that are light blue in the logo. */
const WHITE_COOL = [231, 246, 255];

const { data, info } = await sharp(source).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const alpha = (i) => data[i * 4 + 3];

const out = Buffer.from(data);
for (let i = 0; i < W * H; i++) {
  const a = alpha(i);
  const clean = Math.round(Math.min(1, Math.max(0, (a - CLEAR) / (SOLID - CLEAR))) * 255);
  out[i * 4 + 3] = clean;
  if (clean === 0) out.fill(0, i * 4, i * 4 + 3);
  if (clean === 0 || clean === 255) continue;
  // An edge pixel: the mean colour of the nearest solid pixels.
  const x = i % W;
  const y = (i - x) / W;
  for (let r = 1; r <= 6; r++) {
    const sum = [0, 0, 0];
    let n = 0;
    for (let v = Math.max(0, y - r); v <= Math.min(H - 1, y + r); v++) {
      for (let u = Math.max(0, x - r); u <= Math.min(W - 1, x + r); u++) {
        const j = v * W + u;
        if (alpha(j) < SOLID) continue;
        for (let c = 0; c < 3; c++) sum[c] += data[j * 4 + c];
        n++;
      }
    }
    if (n === 0) continue;
    for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.round(sum[c] / n);
    break;
  }
}

/** The pixels joined to `start` (including diagonally), as a set of flags. */
function shapeAt(start, seen = new Uint8Array(W * H)) {
  const stack = [start];
  const shape = [];
  seen[start] = 1;
  while (stack.length) {
    const i = stack.pop();
    shape.push(i);
    const x = i % W;
    const y = (i - x) / W;
    for (let v = Math.max(0, y - 1); v <= Math.min(H - 1, y + 1); v++) {
      for (let u = Math.max(0, x - 1); u <= Math.min(W - 1, x + 1); u++) {
        const j = v * W + u;
        if (seen[j] || out[j * 4 + 3] === 0) continue;
        seen[j] = 1;
        stack.push(j);
      }
    }
  }
  return shape;
}

// Specks: shapes far too small to be part of the logo.
const seen = new Uint8Array(W * H);
const shapes = [];
for (let i = 0; i < W * H; i++) {
  if (seen[i] || out[i * 4 + 3] === 0) continue;
  const shape = shapeAt(i, seen);
  if (shape.length < 300) for (const j of shape) out.fill(0, j * 4, j * 4 + 4);
  else shapes.push(shape.length);
}
console.log("shapes kept (px):", shapes.join(", "));

const raw = { raw: { width: W, height: H, channels: 4 } };
let [x0, y0, x1, y1] = [W, H, 0, 0];
for (let i = 0; i < W * H; i++) {
  if (out[i * 4 + 3] === 0) continue;
  const x = i % W;
  const y = (i - x) / W;
  x0 = Math.min(x0, x);
  x1 = Math.max(x1, x);
  y0 = Math.min(y0, y);
  y1 = Math.max(y1, y);
}
const box = { left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 };
console.log("logo", box);
const logo = await sharp(out, raw).extract(box).png({ compressionLevel: 9 }).toBuffer();
await sharp(logo).toFile(join(root, "src/assets/images/logo.png"));

await sharp(logo)
  .resize({ width: 1000 })
  .extend({ top: 64, bottom: 64, left: 64, right: 64, background: "#fff" })
  .flatten({ background: "#fff" })
  .png({ compressionLevel: 9 })
  .toFile(join(root, "public/logo.png"));

// In white. The brush strokes keep the shading of the logo: where it is a light
// blue there, the white is a little cooler here. Twice the footer's 860px.
const white = await sharp(logo).resize({ width: 1720 }).raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < white.data.length; i += 4) {
  const green = Math.min(1, Math.max(0, (white.data[i + 1] - 90) / 85)); // 75 in the letters, 175 in the lightest strokes
  WHITE_COOL.forEach((cool, c) => {
    white.data[i + c] = Math.round(255 + (cool - 255) * green);
  });
}
await sharp(white.data, { raw: white.info })
  .webp({ quality: 88, alphaQuality: 100, effort: 6 })
  .toFile(join(root, "src/assets/images/logo-white.webp"));

const mark = Buffer.alloc(W * H * 4);
for (const i of shapeAt(K_SEED.y * W + K_SEED.x)) out.copy(mark, i * 4, i * 4, i * 4 + 4);
const { x, y, size } = K_FRAME;
const extended = await sharp(mark, raw)
  .extend({ top: -y, bottom: Math.max(0, y + size - H), background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();
await sharp(extended)
  .extract({ left: x, top: 0, width: size, height: size })
  .png({ compressionLevel: 9 })
  .toFile(join(root, "src/assets/images/logo-mark.png"));
