import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Ring, loop, carSize, carCount } from '../src/lib/traffic.ts';
import { basin, side, edge } from '../src/lib/drainage.ts';

test('all 28,561 drops reach the boundary, with the original ridge draining to two different edges', () => {
  const { down, area, length } = basin();
  let total = 0;
  for (let i = 0; i < down.length; i++) {
    if (edge(i)) {
      assert.equal(down[i], -1);
      total += area[i];
      continue;
    }
    assert.ok(length[down[i]] < length[i]);
    assert.ok(area[down[i]] > area[i]);
  }
  assert.equal(total, side * side);
  const outlet = (id: number) => {
    while (down[id] !== -1) id = down[id];
    return id;
  };
  assert.equal(outlet(16156), 28463);
  assert.equal(outlet(15988), 21124);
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
