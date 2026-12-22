// usage: node tools/zoom.mjs DIR NAME X0 Y0 W H SCALE OUT.png — live | local | diff side by side, nearest-neighbour zoom
import fs from 'node:fs';
import { PNG } from 'pngjs';
const [dir, name, x0s, y0s, ws, hs, ss, out] = process.argv.slice(2);
const [x0, y0, w, h, s] = [x0s, y0s, ws, hs, ss].map(Number);
const imgs = ['live', 'local', 'diff'].map((k) => PNG.sync.read(fs.readFileSync(`${dir}/${name}-${k}.png`)));
const gap = 8, W = (w * s) * 3 + gap * 2, H = h * s;
const o = new PNG({ width: W, height: H }); o.data.fill(0);
imgs.forEach((im, k) => { for (let y = 0; y < H; y++) for (let x = 0; x < w * s; x++) {
  const si = ((y0 + Math.floor(y / s)) * im.width + x0 + Math.floor(x / s)) * 4, di = (y * W + k * (w * s + gap) + x) * 4;
  im.data.copy(o.data, di, si, si + 4); } });
fs.writeFileSync(out, PNG.sync.write(o));
