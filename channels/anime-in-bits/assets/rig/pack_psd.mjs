// Packs same-canvas rig layers (parts/<name>.rgba + parts.json order) into a layered PSD for
// Rigby2D AutoRig. Uses ag-psd from the pinned Rigby install (no repo dependency).
// Usage: node pack_psd.mjs <rigby-install-dir> <rig-dir> <out.psd>
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const [rigbyDir, rigDir, out] = process.argv.slice(2);
if (!rigbyDir || !rigDir || !out) throw Error('usage: pack_psd.mjs <rigby-dir> <rig-dir> <out.psd>');
if (out.replace(/\\/g, '/').toLowerCase().startsWith('d:/creator-studio-media')) throw Error('forbidden path');
if (existsSync(out)) throw Error('output exists: ' + out);
const { writePsd } = createRequire(join(rigbyDir, 'package.json'))('ag-psd');
const meta = JSON.parse(readFileSync(join(rigDir, 'parts.json'), 'utf8'));
const [width, height] = meta.canvas;
const children = meta.order.map((name) => ({
  name, top: 0, left: 0,
  imageData: { width, height, data: new Uint8ClampedArray(readFileSync(join(rigDir, 'parts', name + '.rgba'))) },
}));
writeFileSync(out, Buffer.from(writePsd({ width, height, children }, { generateThumbnail: false })));
console.log(JSON.stringify({ out, layers: children.length, width, height }));
