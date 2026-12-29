// 1 arc second at Bluff Knoll, WA. The grid is north up. Coordinates and
// slope calculations use metres before any vertical exaggeration for display.
export const cols = 225,
  rows = 161,
  size = cols * rows;
export const east = 25.55,
  south = 30.82;
export const edge = (i: number) =>
  i % cols === 0 || i % cols === cols - 1 || i < cols || i >= size - cols;

const neighbours = [1, -1, cols, -cols, cols + 1, cols - 1, -cols - 1, -cols + 1];
const diag = Math.hypot(east, south);
const run = [east, east, south, south, diag, diag, diag, diag];

export type Basin = ReturnType<typeof basin>;
export function basin(data: Uint8Array) {
  if (data.byteLength !== size * 2) throw Error('Incomplete elevation grid');
  const raw = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const z = Float64Array.from({ length: size }, (_, i) => raw.getInt16(i * 2));
  if (z.includes(-32768)) throw Error('Missing elevation');
  const level = new Float64Array(size).fill(Infinity);
  const down = new Int32Array(size).fill(-1);
  const area = new Uint32Array(size).fill(1);
  const length = new Float64Array(size);
  const outlet = new Uint32Array(size);
  // Priority-Flood, starting at the surveyed heights on the open boundary.
  // The small increment breaks ties across flats on the routing surface.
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
      level[i] = z[i];
      outlet[i] = i;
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
    for (const d of neighbours) {
      const n = i + d;
      if (level[n] === Infinity && Math.abs((i % cols) - (n % cols)) <= 1) {
        level[n] = Math.max(z[n], level[i] + 0.001);
        push(n);
      }
    }
    if (edge(i)) continue;
    let best = 0;
    for (let k = 0; k < 8; k++) {
      const j = i + neighbours[k],
        slope = (level[i] - level[j]) / run[k];
      if (slope > best) {
        down[i] = j;
        length[i] = length[j] + run[k];
        outlet[i] = outlet[j];
        best = slope;
      }
    }
  }
  for (let j = order.length - 1; j >= 0; j--) {
    const i = order[j];
    if (down[i] >= 0) area[down[i]] += area[i];
  }
  return { z, level, down, area, length, outlet };
}
