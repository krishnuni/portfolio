import { test } from 'node:test';
import assert from 'node:assert/strict';
import { orbitPhase, projectOrbit } from '../src/lib/orbit.ts';

test('pointer positions recover the displayed phase around the tilted ellipse', () => {
  for (let i = 0; i < 360; i++) {
    const { x, y, near } = projectOrbit(i);
    assert.ok(x > 0 && x < 720 && y > 0 && y < 540);
    assert.ok(Math.abs(orbitPhase(x, y) - i) < 1e-8);
    assert.equal(near, i <= 180);
  }
});

test('opposite points are centred on the moon and switch depth', () => {
  const a = projectOrbit(90);
  const b = projectOrbit(270);
  assert.ok(Math.abs(a.x + b.x - 720) < 1e-8);
  assert.ok(Math.abs(a.y + b.y - 540) < 1e-8);
  assert.notEqual(a.near, b.near);
});
