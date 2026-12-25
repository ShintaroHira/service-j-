#!/usr/bin/env node
/*
 * Cuts the photographs of the PRICE and FLOW sections out of the client's
 * designs (mock-ups of 1218 × 1292 and 1536 × 1024 px):
 *
 *   src/assets/images/price-laptop.webp   the laptop on the monthly panel
 *   src/assets/images/flow-building.webp  the glass building at the lower left
 *
 * The building's picture goes on 38px below the design's lower edge
 * (mirrored foliage, in the corner), so that its arrow shape is complete.
 *
 * Each is the photograph's bounding box, enlarged with a smooth filter; the
 * page clips it to the design's slanted shape. Better: replace both with the
 * original photographs, at the same proportions.
 *
 * Usage: node scripts/build-price-flow-art.mjs <price.png> <flow.png>
 */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../src/assets/images");
const [pricePath, flowPath] = process.argv.slice(2);
if (!pricePath || !flowPath) {
  console.error("Usage: node scripts/build-price-flow-art.mjs <price.png> <flow.png>");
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

const CUTS = [
  { from: pricePath, size: [1218, 1292], box: { left: 298, top: 718, width: 215, height: 218 }, below: 0, slant: [215, 150], out: "price-laptop.webp", scale: 3 },
  { from: flowPath, size: [1536, 1024], box: { left: 0, top: 581, width: 373, height: 443 }, below: 38, out: "flow-building.webp", scale: 2.5 },
];

for (const { from, size, box, below, slant, out, scale } of CUTS) {
  const { width, height } = await sharp(from).metadata();
  if (width !== size[0] || height !== size[1]) throw new Error(`${from}: expected ${size.join(" × ")} px, got ${width} × ${height}`);
  let cut = await sharp(from).removeAlpha().extract(box).extend({ bottom: below, extendWith: "mirror" }).png().toBuffer();
  if (slant) cut = await fillRight(cut, ...slant);
  cut = await sharp(cut)
    .resize(Math.round(box.width * scale), Math.round((box.height + below) * scale), { kernel: "lanczos3" })
    .png()
    .toBuffer();
  if (slant) cut = await lightenPanel(cut, 0.302);
  const info = await sharp(cut)
    .webp({ quality: 88 })
    .toFile(join(OUT, out));
  console.log(out, `${info.width} × ${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
