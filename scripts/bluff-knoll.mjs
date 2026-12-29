// Rebuild with node scripts/bluff-knoll.mjs path/to/S35E118.hgt.gz
// Mapzen Terrain Tiles, Skadi S35E118. See docs/CONTENT.md for source and credit.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const source = gunzipSync(readFileSync(process.argv[2]));
if (
  createHash('sha256').update(source).digest('hex') !==
  'a398df6ebaf1d14d0b1435c60e6c38dacfb8b1ac82ed400fb6bd9aaa966af5a4'
)
  throw Error('Unexpected elevation tile');
const width = 225,
  height = 161;
const tile = Buffer.alloc(width * height * 2);
for (let y = 0; y < height; y++) {
  const i = 2 * ((1278 + y) * 3601 + 800);
  source.copy(tile, y * width * 2, i, i + 2 * width);
}
writeFileSync(new URL('../src/lib/bluff-knoll.bin', import.meta.url), tile);
