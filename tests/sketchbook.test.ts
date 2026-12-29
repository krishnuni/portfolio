import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Ring, loop, carSize, carCount } from '../src/lib/traffic.ts';
import { basin, cols, size, edge } from '../src/lib/drainage.ts';
import { relief, initialView } from '../src/art/relief.ts';
import { readFileSync } from 'node:fs';

const tile = readFileSync(new URL('../src/lib/bluff-knoll.bin', import.meta.url));
const model = basin(tile);
test('all 36,225 cells have a downhill route to the edge of the mapped area', () => {
  const { down, area, length, level, z, outlet } = model;
  assert.equal(size, 36225);
  assert.throws(() => basin(tile.subarray(1)), /Incomplete/);
  assert.equal(Math.max(...z), 1090);
  let total = 0;
  for (let i = 0; i < size; i++) {
    if (edge(i)) {
      assert.equal(down[i], -1);
      assert.equal(outlet[i], i);
      total += area[i];
    } else {
      const j = down[i];
      assert.ok(Math.abs((i % cols) - (j % cols)) <= 1 && Math.abs(j - i) <= cols + 1);
      assert.ok(level[j] < level[i]);
      assert.ok(length[j] < length[i]);
      assert.ok(area[j] > area[i]);
      assert.equal(outlet[i], outlet[j]);
    }
  }
  assert.equal(total, size);
  assert.equal(outlet[17441], 23);
  assert.equal(outlet[17442], 160 * cols + 174);
  assert.equal(Math.round(length[17441]), 4078);
  assert.equal(Math.round(length[17442]), 3369);
});

test('picking uses the nearest terrain face and follows the rotated map', () => {
  const renderer = relief(model);
  const pixels = {
    width: 762,
    height: 512,
    data: new Uint8ClampedArray(762 * 512 * 4),
  } as ImageData;
  for (const yaw of [initialView.yaw, 0, Math.PI / 2, Math.PI]) {
    renderer.render(pixels, { yaw, tilt: Math.PI / 2 }, 1);
    for (const i of [17441, 17442, 10070, 12511]) {
      assert.equal(renderer.pick(renderer.x[i], renderer.y[i]), i);
    }
    assert.equal(renderer.pick(2, 2), -1);
  }
  renderer.render(pixels, { yaw: 0, tilt: 0.28 }, 1);
  let hidden = 0;
  for (let i = 0; i < size; i += 19) {
    const near = renderer.pick(renderer.x[i], renderer.y[i]);
    if (near >= 0 && !renderer.visible(i)) {
      assert.notEqual(near, i);
      hidden++;
    }
  }
  assert.ok(hidden > 40);
});

test('a single disturbance moves against traffic while vehicles keep positive gaps', () => {
  const m = new Ring();
  m.advance(4);
  m.brake();
  for (let second = 0; second < 150; second++) {
    m.advance(1);
    for (let i = 0; i < carCount; i++) {
      const car = m.cars[i],
        leader = m.cars[(i + 1) % carCount];
      assert.ok(car.v >= 0);
      assert.ok((leader.x - car.x + loop) % loop > carSize);
    }
    if (second === 20) {
      assert.ok(m.cars[0].v > 16);
      assert.ok(m.cars[23].v < 6);
    }
  }
});
