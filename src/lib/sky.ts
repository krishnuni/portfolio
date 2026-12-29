import { random } from './random.ts';

export const perth = -32;
export const duration = 270; // simulated mean solar minutes
// USNO's approximate GMST rate, in sidereal hours per UT1 hour.
const siderealRate = 1.0027379;
const rad = Math.PI / 180;
const colours = ['#f6dfc2', '#ffaf66', '#dcdbfa', '#93bfff', '#ffd294', '#d6e6ff'];

export type Facing = 'south' | 'up' | 'north';

// The tripod stays fixed relative to the local horizon. The 20° shots retain
// the offset crop of the original Perth print. Overhead is a wider, north-up lens.
export function camera(latitude: number, facing: Facing = 'south') {
  const overhead = facing === 'up';
  const pitch = overhead ? 90 : 20;
  const focal = overhead ? 420 : 864;
  const centreY = overhead ? 450 : 432;
  return {
    latitude,
    facing,
    pitch,
    focal,
    centreY,
    centreX: overhead ? 800 : 984,
    horizon: overhead ? Infinity : centreY + focal * Math.tan(pitch * rad),
    right: facing === 'north' ? -1 : 1, // west points right when looking south
    sinPitch: Math.sin(pitch * rad),
    cosPitch: overhead ? 0 : Math.cos(pitch * rad),
    sinLat: Math.sin(latitude * rad),
    cosLat: Math.cos(latitude * rad),
  };
}

export type View = ReturnType<typeof camera>;
// Unit vector (cos δ sin H, cos δ cos H, sin δ). H increases westward.
// All latitudes use the same initial local hour angles and declinations.
type Direction = { x: number; y: number; z: number };
export type Star = Direction & { mag: number; tone: string };

export function skyField() {
  const rng = random(4918);
  const stars: Star[] = [];
  for (let i = 0; i < 12800; i++) {
    const z = 1 - 2 * rng(),
      a = rng() * 2 * Math.PI,
      p = Math.sqrt(1 - z * z);
    const mag = 0.14 + rng() ** 9 * 1.35 + (i % 123 ? 0 : 0.69);
    rng(); // Preserve the original drawing's seeded sequence.
    stars.push({ x: p * Math.cos(a), y: p * Math.sin(a), z, mag, tone: colours[i % 6] });
  }
  return stars;
}

export function rotation(minutes: number) {
  const angle = (minutes * siderealRate * Math.PI) / 720;
  return { cos: Math.cos(angle), sin: Math.sin(angle) };
}

// Rotate by elapsed sidereal time, then resolve into the observer's local
// west, north and up axes before projecting onto the fixed image plane.
export function project(star: Direction, view: View, spin: ReturnType<typeof rotation>) {
  const west = star.x * spin.cos + star.y * spin.sin;
  const meridian = star.y * spin.cos - star.x * spin.sin;
  const north = star.z * view.cosLat - meridian * view.sinLat;
  const up = star.z * view.sinLat + meridian * view.cosLat;
  const forward = -view.right * north;
  const depth = forward * view.cosPitch + up * view.sinPitch;
  if (depth <= 0) return null;
  const scale = view.focal / depth;
  // Retain offscreen points for segments crossing the frame or horizon.
  return {
    x: view.centreX + scale * view.right * west,
    y: view.centreY - scale * (up * view.cosPitch - forward * view.sinPitch),
  };
}

export function inFrame(p: ReturnType<typeof project>, view: View, margin = 0) {
  return (
    p !== null &&
    p.x >= margin &&
    p.x < 1600 - margin &&
    p.y >= margin &&
    p.y < Math.min(view.horizon, 900) - margin
  );
}

// Choose only on request. Prefer a prominent arc near the middle of the
// photograph, with both endpoints visible even at the longest exposure.
export function reference(stars: Star[], view: View) {
  const stops = Array.from({ length: 13 }, (_, i) => rotation((duration * i) / 12));
  let best = Infinity;
  let chosen: Star | undefined;
  for (const star of stars) {
    const p = project(star, view, stops[6]);
    if (!p || !inFrame(p, view, 35)) continue;
    const score = (p.x - 760) ** 2 + (p.y - 325) ** 2;
    if (score >= best || Math.abs(star.z) > 0.99) continue;
    if (!stops.every((spin) => inFrame(project(star, view, spin), view, 35))) continue;
    best = score;
    chosen = star;
  }
  return chosen;
}
