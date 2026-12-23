import { test } from 'node:test';
import assert from 'node:assert/strict';
import { energy, jacobi, l1, moon, transfer } from '../src/lib/transfer.ts';

test('the passage sits between the Earth and Moon at the collinear equilibrium', () => {
  assert.ok(l1 > 0 && l1 < moon);
  assert.ok(Math.abs(l1 - 0.83691512577) < 1e-10);
  assert.throws(() => transfer(.08), RangeError);
});
test('all displayed trajectories join at the launch point and conserve the Jacobi integral', () => {
  for (let i = 0; i < 33; i++) {
    const y = -.027 + .054 * i / 32;
    const past = transfer(y, -1);
    const future = transfer(y);
    assert.deepEqual(past[0], future[0]);
    assert.ok(past[1][0] < l1 && future[1][0] > l1);
    for (const point of [...past, ...future]) {
      assert.ok(Math.abs(jacobi(point) - energy) < 3e-8);
    }
  }
});
