import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { replay, type Pattern, type Point } from '../src/lib/fold.ts';

const pattern: Pattern = JSON.parse(
  readFileSync(new URL('../src/content/fold.json', import.meta.url), 'utf8'),
);
const { turns, faces } = pattern;
const pose = replay(pattern);
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('the camera blank keeps the studio dimensions, slot count and distinct hinges', () => {
  const points = faces.flat();
  assert.ok(points.every(([, , z]) => z === 0));
  const spans = [0, 1].map((i) => {
    const coords = points.map((p) => p[i]);
    return Math.max(...coords) - Math.min(...coords);
  });
  assert.deepEqual(spans, [376.36, 341.96]);
  assert.deepEqual(spans, [pattern.width, pattern.height]);
  assert.equal(pattern.slots.length, 6);
  assert.equal(turns.length, 18);
  assert.equal(new Set(turns.map((t) => t.face)).size, 18);
});

test('each moving subtree is rigid, pivots on its crease and leaves siblings in place', () => {
  for (const [i, { face, moved }] of turns.entries()) {
    const start = pose(i);
    const before = moved.flatMap((j) => start[j]);
    for (const fraction of [0.25, 0.5, 0.75, 1]) {
      const current = pose(i + fraction);
      for (const j of [0, 1]) assert.ok(distance(start[face][j], current[face][j]) < 1e-8);
      assert.ok(distance(start[face][2], current[face][2]) > 0.01);
      for (const j of start.keys()) if (!moved.includes(j)) assert.deepEqual(start[j], current[j]);
      const after = moved.flatMap((j) => current[j]);
      for (let a = 0; a < before.length; a++) {
        for (let b = 0; b < a; b++) {
          assert.ok(Math.abs(distance(before[a], before[b]) - distance(after[a], after[b])) < 1e-8);
        }
      }
    }
  }
});

test('all six locking tabs finish one sheet thickness below the floor', () => {
  const locks = turns.filter((t) => t.sign > 0);
  assert.equal(locks.length, 6);
  const final = pose(turns.length);
  for (const { face } of locks) assert.ok(final[face].every((p) => Math.abs(p[2] + 0.8) < 1e-8));
  assert.deepEqual(pose(19), final);
  assert.deepEqual(pose(-1), faces);
});
