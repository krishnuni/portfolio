// Distance around the circuit in metres. The outer edge is the present.
// Each line is the trajectory of one vehicle, read from the centre out.
const TAU = Math.PI * 2;
export const carCount = 34,
  loop = 715,
  carSize = 4.5,
  dt = 0.05,
  past = 60,
  gap = loop / carCount;
const mod = (x: number, n: number) => ((x % n) + n) % n;
function equilibrium() {
  let v = 12;
  for (let i = 0; i < 50; i++)
    v += 0.3 * (gap - carSize - (2 + v * 1.2) / Math.sqrt(1 - (v / 28) ** 4));
  return v;
}
const cruise = equilibrium();
export class Ring {
  cars: { x: number; v: number; stop: number; next: number; a: number }[];
  focus = 0;
  ticks = 0;
  cursor = 0;
  capacity: number;
  xy: Float64Array;
  constructor() {
    this.cars = Array.from({ length: carCount }, (_, i) => ({
      x: i * gap,
      v: cruise,
      stop: -1,
      a: 0,
      next: cruise,
    }));
    this.focus = 0;
    this.ticks = 0;
    this.cursor = 0;
    this.capacity = past / dt + 2;
    this.xy = new Float64Array(this.capacity * carCount * 2);
    for (let f = -this.capacity; f <= 0; f++) this.log(f);
  }
  log(f: number) {
    for (let j = 0; j < carCount; j++) {
      let k = 2 * (mod(f, this.capacity) * carCount + j),
        c = this.cars[j];
      this.xy[k] = c.x + Math.min(f, 0) * dt * c.v;
      this.xy[k + 1] = c.v;
    }
  }
  brake(i = this.focus) {
    this.focus = i;
    this.cars[i].stop = this.ticks + 90;
  }
  step() {
    const cars = this.cars;
    for (let j = 0; j < carCount; j++) {
      const c = cars[j],
        front = cars[(j + 1) % carCount];
      const d = mod(front.x - c.x, loop) - carSize;
      // Intelligent Driver Model. All cars sample the same instant.
      const desired =
        2 + Math.max(0, c.v * 1.2 + (c.v * (c.v - front.v)) / (2 * Math.sqrt(1.25 * 2)));
      let a = 1.25 * (1 - (c.v / 28) ** 4 - (desired / Math.max(0.05, d)) ** 2);
      if (c.stop > this.ticks) a = Math.min(a, c.stop > this.ticks + 32 ? -4.4 : 0);
      c.next = Math.max(0, Math.min(((d - 0.2) * 2) / dt - c.v, c.v + dt * a));
      c.a = (c.next - c.v) / dt;
    }
    for (let c of cars) {
      c.x += (c.v + c.next) * 0.5 * dt;
      c.v = c.next;
    }
    this.log(++this.ticks);
  }
  advance(time: number) {
    this.cursor += time;
    while ((this.ticks + 1) * dt <= this.cursor + 1e-8) this.step();
  }
  position(c: { x: number; v: number }) {
    return c.x + (this.cursor - this.ticks * dt) * c.v;
  }
  angle(c: { x: number; v: number }) {
    return (this.position(c) / loop) * TAU - 0.46;
  }
}
