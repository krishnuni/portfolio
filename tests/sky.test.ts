import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  camera,
  duration,
  inFrame,
  perth,
  project,
  reference,
  rotation,
  skyField,
  type Facing,
} from '../src/lib/sky.ts';

const rad = Math.PI / 180;
const shots = ['south', 'up', 'north'] as const;
const sky = skyField();
const pole = (z: number) => ({ x: 0, y: 0, z });

test('a fixed south shot follows the pole to the horizon and below it without a camera change', () => {
  const home = camera(perth);
  const spin = rotation(0);
  const south = pole(-1);
  assert.ok(Math.abs(project(south, home, spin)!.y - 248.35) < 0.1);
  let y = -Infinity;
  for (let latitude = -90; latitude <= 90; latitude++) {
    const view = camera(latitude);
    assert.equal(view.facing, 'south');
    assert.equal(view.pitch, 20);
    assert.equal(view.horizon, home.horizon);
    const p = project(south, view, spin);
    if (latitude >= 70) continue; // behind the lens
    assert.ok(p && p.y > y);
    assert.equal(p.x, home.centreX);
    const altitude = Math.atan((view.centreY - p.y) / view.focal) / rad + view.pitch;
    assert.ok(Math.abs(altitude + latitude) < 1e-10);
    if (!latitude) assert.ok(Math.abs(p.y - view.horizon) < 1e-10);
    if (latitude > 0) assert.ok(p.y > view.horizon);
    y = p.y;
  }
  assert.equal(project(south, camera(90), spin), null);
});

test('one sidereal turn returns to the same sky, with opposite apparent motion around the poles', () => {
  const fullTurn = rotation(86164.09 / 60);
  assert.ok(Math.abs(fullTurn.sin) < 1e-6 && fullTurn.cos > 0);
  const spin = rotation(duration);
  assert.ok(Math.abs(Math.atan2(spin.sin, spin.cos) / rad - 67.6848) < 0.0001);
  for (const z of [-1, 1]) {
    const view = camera(z * 90, 'up');
    const centre = project(pole(z), view, spin)!;
    assert.ok(Math.hypot(centre.x - 800, centre.y - 450) < 1e-9);
    const start = { x: 0.2, y: 0, z: z * Math.sqrt(0.96) };
    const a = project(start, view, rotation(0))!;
    const b = project(start, view, spin)!;
    assert.ok(a.x > centre.x);
    assert.equal(b.y > centre.y, z < 0);
    assert.ok(Math.abs(a.x - centre.x - Math.hypot(b.x - centre.x, b.y - centre.y)) < 1e-8);
  }
});

// Compare the rendered gnomonic coordinates with a separate calculation
// via altitude and azimuth. USNO https://aa.usno.navy.mil/faq/alt_az
function expected(latitude: number, facing: Facing, declination: number, hourAngle: number) {
  const phi = latitude * rad;
  const altitude = Math.asin(
    Math.cos(hourAngle) * Math.cos(declination) * Math.cos(phi) +
      Math.sin(declination) * Math.sin(phi),
  );
  const azimuth = Math.atan2(
    -Math.sin(hourAngle),
    Math.tan(declination) * Math.cos(phi) - Math.sin(phi) * Math.cos(hourAngle),
  );
  const da = azimuth - (facing === 'north' ? 0 : Math.PI);
  const tilt = (facing === 'up' ? 90 : 20) * rad;
  const cosDistance =
    Math.sin(altitude) * Math.sin(tilt) + Math.cos(altitude) * Math.cos(tilt) * Math.cos(da);
  if (cosDistance <= 0.4) return null;
  const x = (Math.cos(altitude) * Math.sin(da)) / cosDistance;
  const y =
    (Math.sin(altitude) * Math.cos(tilt) - Math.cos(altitude) * Math.sin(tilt) * Math.cos(da)) /
    cosDistance;
  return { x, y, altitude };
}

test('every camera agrees with independently computed altitude and azimuth across the slider', () => {
  let comparisons = 0;
  for (const facing of shots) {
    for (let lat = -90; lat <= 90; lat++) {
      const view = camera(lat, facing);
      for (const deg of [-85, -45, -5, 0, 5, 45, 85]) {
        const d = deg * rad;
        for (const hour of [-140, -57, 17, 72, 126]) {
          const h = hour * rad;
          const star = {
            x: Math.cos(d) * Math.sin(h),
            y: Math.cos(d) * Math.cos(h),
            z: Math.sin(d),
          };
          for (const minutes of [0, 15, 270]) {
            const point = expected(lat, facing, d, h + (2 * Math.PI * minutes * 60) / 86164.09);
            if (!point) continue;
            const p = project(star, view, rotation(minutes));
            assert.ok(p);
            assert.ok(Math.abs((p.x - view.centreX) / view.focal - point.x) < 1e-6);
            assert.ok(Math.abs((view.centreY - p.y) / view.focal - point.y) < 1e-6);
            if (Math.abs(point.altitude) > 1e-6)
              assert.equal(p.y < view.horizon, point.altitude > 0);
            comparisons++;
          }
        }
      }
    }
  }
  assert.ok(comparisons > 15000);
});

test('the equatorial band is populated and a full comparison arc can be selected in every view', () => {
  assert.ok(sky.some((s) => Math.abs(s.z) < 0.001));
  for (const facing of shots) {
    for (let latitude = -90; latitude <= 90; latitude++) {
      const view = camera(latitude, facing);
      const star = reference(sky, view);
      assert.ok(star);
      for (let t = 0; t <= duration; t += 5)
        assert.ok(inFrame(project(star, view, rotation(t)), view, 25));
    }
  }
});
