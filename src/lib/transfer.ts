// Planar circular restricted three-body problem, rotating dimensionless units.
// Use the Earth–Moon mass ratio and L1 energy offset from Gateway's first validation case.
export const mu = 0.01215058560962404;
export const moon = 1 - mu;
type State = [number, number, number, number];

function flow([x, y, u, v]: State): State {
  const a = moon / Math.hypot(x + mu, y) ** 3;
  const b = mu / Math.hypot(x - moon, y) ** 3;
  return [u, v, x + 2*v - a*(x+mu) - b*(x-moon), y - 2*u - y*(a+b)];
}
export function jacobi([x, y, u, v]: State) {
  return x*x + y*y + 2*moon / Math.hypot(x+mu, y) + 2*mu / Math.hypot(x-moon, y) - u*u - v*v;
}
function innerPoint() {
  let left = 0, right = moon;
  for (let i = 0; i < 54; i++) {
    const x = (left + right) / 2;
    if (flow([x,0,0,0])[2] > 0) right = x;
    else left = x;
  }
  return (left + right) / 2;
}
export const l1 = innerPoint();
export const energy = jacobi([l1,0,0,0]) - 0.006;

function advance(s: State, dt: number): State {
  const move = (k: State, t: number) => s.map((x,i) => x + k[i]*t) as State;
  const a = flow(s);
  const b = flow(move(a, dt/2));
  const c = flow(move(b, dt/2));
  const d = flow(move(c, dt));
  return s.map((x,i) => x + dt*(a[i] + 2*b[i] + 2*c[i] + d[i])/6) as State;
}

// Parallel launch points through the neck, with equal Jacobi constant. These
// are crossing trajectories, not Gateway's corrected periodic-orbit manifolds.
export function transfer(y: number, sign: -1 | 1 = 1) {
  const v2 = jacobi([l1,y,0,0]) - energy;
  if (!(v2 > 0)) throw new RangeError('Outside the passage');
  let state: State = [l1,y,Math.sqrt(v2),0];
  const path = [state];
  for (let i = 1; i <= 2800; i++) {
    state = advance(state, sign * .001);
    if (Math.hypot(state[0]-moon, state[1]) < .018) break;
    if (i % 8 === 0) path.push(state);
  }
  return path;
}
