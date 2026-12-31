import assert from 'node:assert/strict';
import test from 'node:test';
import { rankTracks, sleeveRows } from '../src/lib/needle.ts';

test('a listen loses half its influence every three weeks', () => {
  const input = [
    {
      title: 'One',
      runs: [
        [0, 1],
        [21, 1],
        [42, 1],
      ] as [number, number][],
    },
  ];
  assert.equal(rankTracks(false, input)[0].score, 3);
  assert.equal(rankTracks(true, input)[0].score, 1.75);
});

test('both sides rank the same songs and preserve their original counts', () => {
  const total = sleeveRows(false);
  const recent = sleeveRows(true);
  assert.deepEqual(total[0], { title: 'Static Bloom', value: '28' });
  assert.deepEqual(recent[0], { title: 'Sea Glass', value: '11.14' });
  assert.deepEqual(
    total.map((t) => t.title).reverse(),
    recent.map((t) => t.title),
  );
  assert.deepEqual(sleeveRows(false), total);
});
