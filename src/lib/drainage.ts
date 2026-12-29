import { random } from './random.ts';
export const side = 169;
const size = side * side;
const adj = [1, -1, side, -side, side + 1, side - 1, -side - 1, -side + 1];
export const edge = (i: number) =>
  i % side === 0 || i % side === side - 1 || i < side || i >= size - side;
function hills() {
  const rand = random(226),
    grid = Float64Array.from({ length: 65536 }, () => 2 * rand() - 1);
  const noise = (x: number, y: number) => {
    x += 300;
    y += 300;
    const i = Math.floor(x),
      j = Math.floor(y);
    const smooth = (q: number) => q * q * (3 - 2 * q),
      a = smooth(x - i),
      b = smooth(y - j);
    const at = (i: number, j: number) => grid[(i % 256) * 256 + (j % 256)];
    return (
      (1 - a) * ((1 - b) * at(i, j) + b * at(i, j + 1)) +
      a * ((1 - b) * at(i + 1, j) + b * at(i + 1, j + 1))
    );
  };
  const z = new Float64Array(size);
  let max = 0;
  for (let i = 0; i < size; i++) {
    let x = (i % side) / (side - 1),
      y = Math.floor(i / side) / (side - 1);
    const u = x * 2 - 1,
      v = y * 2 - 1,
      c = Math.cos(0.6),
      s = Math.sin(0.6);
    const radial = Math.exp(-1.9 * (u * c + v * s) ** 2 - 2.6 * (u * s - v * c) ** 2);
    x += 0.09 * noise(4 * x, -4 * y);
    y += 0.07 * noise(3 * y, -3 * x);
    let top = 0;
    for (let k = 0; k < 6; k++) {
      const f = 2 ** k * 2.45;
      top += (0.86 - Math.abs(noise(f * x + 13, f * y - 12))) * 0.54 ** k;
    }
    const h =
      radial * (0.48 + 0.9 * top) +
      0.23 * (1 - Math.abs(noise(x * 3 + 8, 4 * y - 6))) +
      0.11 * noise(x * 9, y * 7) +
      0.064 * noise(x * 14, y * 15) +
      0.029 * noise(x * 32, y * 28);
    z[i] = Math.max(0.015, h) * ((1 - Math.abs(u) ** 5) * (1 - Math.abs(v) ** 5)) ** 0.65;
    max = Math.max(max, z[i]);
  }
  return z.map((h) => h / max);
}
export function basin() {
  const z = hills(),
    level = new Float64Array(size).fill(Infinity),
    down = new Int32Array(size).fill(-1);
  const area = new Uint32Array(size).fill(1),
    length = new Float32Array(size);
  // Priority flood from open edges. A tiny slope through a depression
  // guarantees that a drop always reaches an outlet, including over flats.
  const heap: number[] = [],
    order: number[] = [];
  function push(i: number) {
    let j = heap.length;
    while (j > 0) {
      const p = (j - 1) >> 1;
      if (level[heap[p]] <= level[i]) break;
      heap[j] = heap[p];
      j = p;
    }
    heap[j] = i;
  }
  for (let i = 0; i < size; i++)
    if (edge(i)) {
      level[i] = 0;
      push(i);
    }
  while (heap.length) {
    const i = heap[0],
      tail = heap.pop()!;
    if (heap.length) {
      let k = 0;
      while (2 * k + 1 < heap.length) {
        let j = k * 2 + 1;
        if (j + 1 < heap.length && level[heap[j + 1]] < level[heap[j]]) j++;
        if (level[tail] <= level[heap[j]]) break;
        heap[k] = heap[j];
        k = j;
      }
      heap[k] = tail;
    }
    order.push(i);
    for (const d of adj) {
      const n = i + d;
      if (level[n] === Infinity && Math.abs((i % side) - (n % side)) <= 1) {
        level[n] = Math.max(z[n], level[i] + 0.00007);
        push(n);
      }
    }
    if (edge(i)) continue;
    let best = 0;
    for (let k = 0; k < 8; k++) {
      const j = i + adj[k],
        slope = (level[i] - level[j]) * (k >= 4 ? 0.707 : 1);
      if (slope > best) {
        down[i] = j;
        best = slope;
      }
    }
    const d = down[i];
    length[i] =
      length[d] + Math.hypot((i % side) - (d % side), Math.floor(i / side) - Math.floor(d / side));
  }
  for (const i of order.reverse()) if (down[i] >= 0) area[down[i]] += area[i];
  return { z, down, area, length };
}
