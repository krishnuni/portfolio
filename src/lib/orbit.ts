// Orthographic projection of the circular track in the illustration.
// Coordinates match the 720 × 540 plate. This is a drawing, not an ephemeris.
const tilt = (-24 * Math.PI) / 180;
const cos = Math.cos(tilt);
const sin = Math.sin(tilt);

export function projectOrbit(degrees: number) {
  const angle = (degrees * Math.PI) / 180;
  const x = 318 * Math.cos(angle);
  const y = 97 * Math.sin(angle);
  return { x: 360 + x * cos - y * sin, y: 270 + x * sin + y * cos, near: y >= 0 };
}

export function orbitPhase(x: number, y: number) {
  const u = ((x - 360) * cos + (y - 270) * sin) / 318;
  const v = ((y - 270) * cos - (x - 360) * sin) / 97;
  return ((Math.atan2(v, u) * 180) / Math.PI + 360) % 360;
}
