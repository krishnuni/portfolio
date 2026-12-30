// Optional refresh from a neighbouring checkout of krishnuni/Fold. The site builds
// from the checked-in result and never loads the studio or Three.js.
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { advance } from '../src/lib/fold.ts';

const root = resolve(process.argv[2] ?? '../Fold');
const source = (file) => import(pathToFileURL(resolve(root, 'src', file)).href);
const { makeObject } = await source('view/objects.js');
const { orient } = await source('engine/geometry.ts');
const { initial, solve } = await source('engine/solve.ts');
const { pose } = await source('engine/fold.ts');
const { makeGuide } = await source('engine/guide.ts');

// The camera label is a texture. Its text does not contribute to the mesh.
globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {} }) }) };
const mesh = orient(makeObject(0, [95, 64, 38]).raw, [0, 0, 0]);
const { blank } = solve(mesh, initial)[0];
const plan = makeGuide(blank);
const angles = [];
const faces = pose(blank, { angles });
const turns = [];
let current = faces;
function error(a, b) {
  return Math.max(...a.map((p, i) => Math.hypot(...p.map((c, k) => c - b[i][k]))));
}
for (const { face, title, direction } of plan.steps) {
  if (direction === 'Load') break;
  assert.ok(blank.faces[face].hinge);
  angles[face] = 1;
  const after = pose(blank, { angles });
  const moved = after.flatMap((p, i) => (error(p, current[i]) > 1e-6 ? [i] : []));
  const step = { face, moved, title, sign: direction === 'Mountain' ? 1 : -1 };
  for (const fraction of [0.25, 0.5, 0.75, 1]) {
    angles[face] = fraction;
    const expected = pose(blank, { angles });
    const actual = advance(current, step, fraction);
    assert.ok(
      actual.every((panel, i) => error(panel, expected[i]) < 1e-6),
      'Crease ' + face,
    );
  }
  current = advance(current, step, 1);
  turns.push(step);
}
const data = { faces, slots: blank.holes, turns, width: blank.box.w, height: blank.box.h };
await writeFile(
  'src/content/fold.json',
  JSON.stringify(data, (_, v) => (typeof v === 'number' ? Number(v.toFixed(5)) : v)) + '\n',
);
console.log(turns.length + ' hinges checked against the studio at four angles each.');
