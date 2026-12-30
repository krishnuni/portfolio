// A compact replay of one solved blank. Vertices are in millimetres, +Z up.
export type Point = [number, number, number];
export type Panel = Point[];
export type Turn = { face: number; moved: number[]; sign: number; title: string };
export type Pattern = {
  faces: Panel[];
  slots: [number, number][][];
  turns: Turn[];
  width: number;
  height: number;
};
export function sub(a: Point, b: Point): Point {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
export function dot(a: Point, b: Point) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
export function cross([x, y, z]: Point, [u, v, w]: Point): Point {
  return [y * w - z * v, z * u - x * w, x * v - y * u];
}
export function unit(v: Point): Point {
  const d = Math.hypot(...v);
  if (d < 1e-9) throw new RangeError('Degenerate crease');
  return [v[0] / d, v[1] / d, v[2] / d];
}
export function advance(panels: Panel[], turn: Turn, fraction: number): Panel[] {
  const [a, b] = panels[turn.face];
  const axis = unit(sub(b, a));
  const angle = (turn.sign * fraction * Math.PI) / 2;
  const c = Math.cos(angle),
    s = Math.sin(angle);
  // Rodrigues rotation about the crease in its current world position.
  function rotate(p: Point): Point {
    const r = sub(p, a),
      q = cross(axis, r),
      along = dot(axis, r) * (1 - c);
    return a.map((v, i) => v + c * r[i] + s * q[i] + axis[i] * along) as Point;
  }
  const next = panels.slice();
  for (const i of turn.moved) next[i] = panels[i].map(rotate);
  return next;
}
export function replay({ faces, turns }: Pattern) {
  const poses = [faces];
  for (const turn of turns) poses.push(advance(poses.at(-1)!, turn, 1));
  return (progress: number) => {
    const t = Math.min(turns.length, Math.max(0, progress)),
      i = Math.floor(t);
    return t === i ? poses[i] : advance(poses[i], turns[i], t - i);
  };
}
