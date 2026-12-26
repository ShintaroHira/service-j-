#!/usr/bin/env node
/*
 * Cuts the photograph of the PRICE section out of the client's design (a
 * mock-up of 1218 × 1292 px):
 *
 *   src/assets/images/price-laptop.webp   the laptop on the monthly panel
 *
 * It is the photograph's bounding box, enlarged with a smooth filter; the page
 * clips it to the design's slanted shape. Better: replace it with the original
 * photograph, at the same proportions.
 *
 * Usage: node scripts/build-price-art.mjs <price.png>
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../src/assets/images");
const [pricePath] = process.argv.slice(2);
if (!pricePath) {
  console.error("Usage: node scripts/build-price-art.mjs <price.png>");
  process.exit(1);
}

/*
 * The laptop's box has a white corner at its lower right, beyond the slanted
 * edge. Smaller screens show that corner: it is filled with the photograph,
 * mirrored at the edge, row by row.
 */
async function fillRight(png, topX, bottomX) {
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  for (let y = 0; y < height; y++) {
    const edge = Math.floor(topX + ((bottomX - topX) * y) / (height - 1)) - 2;
    for (let x = edge + 1; x < width; x++) {
      const from = (y * width + 2 * edge - x) * channels;
      data.copy(data, (y * width + x) * channels, from, from + channels);
    }
  }
  return sharp(data, { raw: { width, height, channels } }).png().toBuffer();
}

/*
 * The laptop's box has a corner of the design's royal-blue panel at its left,
 * under the slanted edge, where it would show as a dark hairline: it takes
 * the panel's light blue.
 */
async function lightenPanel(png, share) {
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  for (let y = 0; y < height; y++) {
    const edge = Math.min(width - 1, Math.floor(width * share * (1 - y / height)) + 12);
    for (let x = 0; x <= edge; x++) {
      const at = (y * width + x) * channels;
      const mix = Math.min(1, Math.max(0, (data[at + 2] - data[at] - 22) / 128));
      [165, 157, 86].forEach((step, i) => {
        data[at + i] = Math.min(255, Math.round(data[at + i] + mix * step));
      });
    }
  }
  return sharp(data, { raw: { width, height, channels } }).png().toBuffer();
}

const SIZE = [1218, 1292];
const BOX = { left: 298, top: 718, width: 215, height: 218 };
const SCALE = 3;

const { width, height } = await sharp(pricePath).metadata();
if (width !== SIZE[0] || height !== SIZE[1]) throw new Error(`${pricePath}: expected ${SIZE.join(" × ")} px, got ${width} × ${height}`);
let cut = await sharp(pricePath).removeAlpha().extract(BOX).png().toBuffer();
cut = await fillRight(cut, 215, 150);
cut = await sharp(cut).resize(BOX.width * SCALE, BOX.height * SCALE, { kernel: "lanczos3" }).png().toBuffer();
cut = await lightenPanel(cut, 0.302);
const info = await sharp(cut).webp({ quality: 88 }).toFile(join(OUT, "price-laptop.webp"));
console.log("price-laptop.webp", `${info.width} × ${info.height}`, `${Math.round(info.size / 1024)} KB`);
