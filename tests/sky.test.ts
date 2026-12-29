import { test } from 'node:test';
import assert from 'node:assert/strict';
import { camera, duration, perth, project, reference, rotation, skyField } from '../src/lib/sky.ts';

test('the pole is on the horizon at the equator, 32° up in Perth and overhead at either pole', () => {
  const equator = camera(0);
  assert.equal(equator.poleY, equator.horizon);
  const here = camera(perth);
  assert.equal(here.altitude, 32);
  assert.equal(here.south, true);
  assert.ok(Math.abs(here.poleY - 248.35) < 0.1);
  for (const latitude of [-90, 90]) {
    const view = camera(latitude);
    assert.equal(view.pitch, 90);
    assert.equal(view.horizon, Infinity);
    assert.equal(view.poleY, 432);
    assert.equal(view.centreX, 800);
  }
});

test('a 4½ hour exposure turns 67.5° in opposite directions on either side of the equator', () => {
  assert.equal(duration, 270);
  for (const latitude of [-32, 32]) {
    const view = camera(latitude);
    const spin = rotation(view, duration);
    const degrees = (Math.atan2(spin.sin, spin.cos) * 180) / Math.PI;
    assert.ok(Math.abs(degrees - Math.sign(latitude) * 67.5) < 1e-9);
    const pole = project({ x: 0, y: 0, z: 1 }, view, spin)!;
    assert.equal(pole.x, view.centreX);
    assert.ok(Math.abs(pole.y - view.poleY) < 1e-9);
    const start = { x: 0.2, y: 0, z: Math.sqrt(0.96) };
    assert.equal(project(start, view, spin)!.y > pole.y, latitude < 0);
  }
});

test('one reference star per hemisphere stays in frame throughout every latitude and exposure', () => {
  const sky = skyField();
  const south = reference(sky.south, true);
  const north = reference(sky.north, false);
  for (let latitude = -90; latitude <= 90; latitude++) {
    const view = camera(latitude);
    const star = view.south ? south : north;
    const at = (minutes: number) => project(star, view, rotation(view, minutes))!;
    for (let t = 0; t <= duration; t += 5) {
      const p = at(t);
      assert.ok(p && p.x > 35 && p.x < 1565 && p.y > 35 && p.y < Math.min(view.horizon, 900) - 35);
    }
    assert.ok(Math.abs(at(0).x - at(duration).x) > 180);
  }
});
