// Removes tables from a WOFF2 font and writes a new WOFF2.
// usage: node tools/droptable.cjs IN.woff2 OUT.woff2 prep [fpgm ...]
// (run with NODE_PATH=tools/node_modules)
const fs = require('fs');
const wawoff2 = require('wawoff2');

const [inFile, outFile, ...drop] = process.argv.slice(2);

const checksum = (buf) => {
  let sum = 0;
  const padded = Buffer.concat([buf, Buffer.alloc((4 - (buf.length % 4)) % 4)]);
  for (let i = 0; i < padded.length; i += 4) sum = (sum + padded.readUInt32BE(i)) >>> 0;
  return sum;
};

(async () => {
  const ttf = Buffer.from(await wawoff2.decompress(fs.readFileSync(inFile)));
  const sfntVersion = ttf.readUInt32BE(0);
  const numTables = ttf.readUInt16BE(4);
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const rec = 12 + i * 16;
    const tag = ttf.toString('latin1', rec, rec + 4);
    const offset = ttf.readUInt32BE(rec + 8);
    const length = ttf.readUInt32BE(rec + 12);
    tables.push({ tag, data: Buffer.from(ttf.subarray(offset, offset + length)) });
  }
  const kept = tables.filter((t) => !drop.includes(t.tag)).sort((a, b) => (a.tag < b.tag ? -1 : 1));
  const removed = tables.filter((t) => drop.includes(t.tag)).map((t) => t.tag);

  const n = kept.length;
  const entrySelector = Math.floor(Math.log2(n));
  const searchRange = 2 ** entrySelector * 16;
  const header = Buffer.alloc(12 + n * 16);
  header.writeUInt32BE(sfntVersion, 0);
  header.writeUInt16BE(n, 4);
  header.writeUInt16BE(searchRange, 6);
  header.writeUInt16BE(entrySelector, 8);
  header.writeUInt16BE(n * 16 - searchRange, 10);

  const head = kept.find((t) => t.tag === 'head');
  head.data.writeUInt32BE(0, 8); // checkSumAdjustment, recomputed below

  let offset = header.length;
  const bodies = [];
  kept.forEach((t, i) => {
    const rec = 12 + i * 16;
    header.write(t.tag, rec, 'latin1');
    header.writeUInt32BE(checksum(t.data), rec + 4);
    header.writeUInt32BE(offset, rec + 8);
    header.writeUInt32BE(t.data.length, rec + 12);
    const pad = Buffer.alloc((4 - (t.data.length % 4)) % 4);
    bodies.push(t.data, pad);
    offset += t.data.length + pad.length;
  });
  const font = Buffer.concat([header, ...bodies]);
  const headOffset = header.readUInt32BE(12 + kept.indexOf(head) * 16 + 8);
  font.writeUInt32BE((0xb1b0afba - checksum(font)) >>> 0, headOffset + 8);

  fs.writeFileSync(outFile, Buffer.from(await wawoff2.compress(font)));
  console.log(`${outFile}: removed ${removed.join(', ') || 'nothing'}; tables now ${kept.map((t) => t.tag).join(' ')}`);
})().catch((e) => { console.error(e); process.exit(1); });
