// usage: node tools/strip.mjs DIR NAME Y0 Y1 [X0 X1] OUT.png — live | local | diff stacked vertically
import fs from 'node:fs';
import { PNG } from 'pngjs';
const [dir, name, y0s, y1s, x0s, x1s, out] = process.argv.slice(2);
const read = (k) => PNG.sync.read(fs.readFileSync(`${dir}/${name}-${k}.png`));
const imgs = ['live', 'local', 'diff'].map(read);
const y0 = +y0s, y1 = Math.min(+y1s, imgs[0].height), x0 = +(x0s || 0), x1 = Math.min(+(x1s || imgs[0].width), imgs[0].width);
const w = x1 - x0, h = y1 - y0, gap = 6;
const o = new PNG({ width: w, height: h * 3 + gap * 2 });
o.data.fill(0);
imgs.forEach((im, k) => { for (let y = 0; y < h; y++) im.data.copy(o.data, ((k * (h + gap)) + y) * w * 4, ((y0 + y) * im.width + x0) * 4, ((y0 + y) * im.width + x1) * 4); });
fs.writeFileSync(out, PNG.sync.write(o));
