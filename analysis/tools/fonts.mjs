import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const subsetFont = require('subset-font'); const fontkit = require('fontkit');
const dir = process.argv[2];
const mi = await subsetFont(fs.readFileSync(path.join(dir, 'MaterialIcons-Regular.woff2')), 'arrow_drop_up', { targetFormat: 'woff2' });
fs.writeFileSync(path.join(dir, 'material-icons-subset.woff2'), mi);
// Keep every ASCII glyph the full font maps, not only "?" and the circle: the font has no hinting, so FreeType's
// auto-hinter (Linux, Android) works out its Latin metrics from reference letters such as o, x, H and O. Without
// them "?" is hinted differently (11px instead of 12px wide at 18px, with different pixels at every size).
const faFull = fontkit.create(fs.readFileSync(path.join(dir, 'fa-solid-900.woff2')));
let faText = '\uf111';
for (let c = 0x20; c < 0x7f; c++) if (faFull.hasGlyphForCodePoint(c)) faText += String.fromCodePoint(c);
const fa = await subsetFont(fs.readFileSync(path.join(dir, 'fa-solid-900.woff2')), faText, { targetFormat: 'woff2' });
fs.writeFileSync(path.join(dir, 'fa-solid-subset.woff2'), fa);
for (const f of ['outlined.woff2', 'rounded.woff2', 'material-icons-subset.woff2', 'fa-solid-subset.woff2']) {
  const font = fontkit.openSync(path.join(dir, f));
  const axes = font.variationAxes || {};
  const test = f.startsWith('fa') ? ['\uf111', '?'] : f.startsWith('material-icons') ? ['arrow_drop_up'] : f.startsWith('outlined') ? ['check', 'clear_all', 'file_download'] : ['brightness_1', 'close', 'done', 'navigate_next'];
  const res = test.map(t => { const r = font.layout(t); return `${JSON.stringify(t)}→${r.glyphs.length} glyph(s) adv=${r.advanceWidth}`; });
  console.log(f, fs.statSync(path.join(dir, f)).size, 'bytes, axes:', JSON.stringify(Object.fromEntries(Object.entries(axes).map(([k, v]) => [k, [v.min, v.default, v.max]]))), 'upm', font.unitsPerEm, '|', res.join('; '));
}
