// Count diff pixels outside every image / background-image box of the live spec at that width.
const fs = require('fs');
const { PNG } = require('/home/ari/Documents/service(j)/analysis/tools/node_modules/pngjs');
const [specFile, w, diffPng, grow] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(specFile))[w];
const g = +(grow || 1);
const boxes = spec.filter(e => e.tag === 'img' || /url\(/.test(e.cs.backgroundImage || '') || e.tag === 'svg' || /(^| )image--/.test(e.cls)).map(e => e.box).filter(b => b[2] > 0 && b[3] > 0);
const d = PNG.sync.read(fs.readFileSync(diffPng));
let inside = 0, outside = [];
for (let y = 0; y < d.height; y++) for (let x = 0; x < d.width; x++) {
  const i = (y * d.width + x) * 4;
  if (!(d.data[i] > 200 && d.data[i + 1] < 80 && d.data[i + 2] < 80)) continue;
  if (boxes.some(([bx, by, bw, bh]) => x >= bx - g && x < bx + bw + g && y >= by - g && y < by + bh + g)) inside++; else outside.push(`${x},${y}`);
}
console.log(diffPng.split('/').pop(), 'image boxes', boxes.length, 'inside', inside, 'outside', outside.length, outside.slice(0, 8).join(' '));
