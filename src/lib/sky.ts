import { random } from './random.ts';

export const perth = -32;
export const duration = 270; // simulated minutes
const rad = Math.PI / 180,
  focal = 864,
  centreY = 432;
const colours = ['#f6dfc2', '#ffaf66', '#dcdbfa', '#93bfff', '#ffd294', '#d6e6ff'];

// The lens looks towards the nearer celestial pole. Keep the original Perth
// composition at low latitudes, then tilt up to keep the pole in frame.
export function camera(latitude: number) {
  const altitude = Math.abs(latitude);
  const upward = Math.max(0, (altitude - Math.abs(perth)) / (90 - Math.abs(perth)));
  const pitch = 20 + upward * 70;
  const delta = (altitude - pitch) * rad;
  const south = latitude <= 0;
  return {
    pitch,
    south,
    altitude,
    centreX: 984 - upward * 184,
    poleY: centreY - focal * Math.tan(delta),
    horizon: pitch === 90 ? Infinity : centreY + focal * Math.tan(pitch * rad),
    cos: Math.cos(delta),
    sin: Math.sin(delta),
  };
}

export type View = ReturnType<typeof camera>;
type Star = { x: number; y: number; z: number; mag: number; tone: string };

// Both hemispheres come from the same synthetic celestial sphere. Turning
// the camera around flips the horizontal and polar axes.
export function skyField() {
  const rng = random(4918);
  const north: Star[] = [],
    south: Star[] = [];
  for (let i = 0; i < 12800; i++) {
    const z = 2 * rng() - 1,
      a = rng() * 2 * Math.PI,
      p = Math.sqrt(1 - z * z);
    const mag = 0.14 + rng() ** 9 * 1.35 + (i % 123 ? 0 : 0.69);
    rng(); // Preserve the original drawing's seeded sequence.
    if (Math.abs(z) < 0.18) continue;
    const x = p * Math.cos(a),
      y = p * Math.sin(a);
    (z > 0 ? south : north).push({
      x: z > 0 ? x : -x,
      y,
      z: Math.abs(z),
      mag,
      tone: colours[i % 6],
    });
  }
  return { north, south };
}

export function rotation(view: View, minutes: number) {
  const angle = ((view.south ? -1 : 1) * minutes * Math.PI) / 720;
  return { cos: Math.cos(angle), sin: Math.sin(angle) };
}
export function project(
  star: Pick<Star, 'x' | 'y' | 'z'>,
  view: View,
  spin: ReturnType<typeof rotation>,
) {
  const u = star.x * spin.cos - star.y * spin.sin;
  const v = star.x * spin.sin + star.y * spin.cos;
  const depth = star.z * view.cos - v * view.sin;
  if (depth < 0.4) return null;
  return {
    x: view.centreX + (focal * u) / depth,
    y: centreY - (focal * (v * view.cos + star.z * view.sin)) / depth,
  };
}

// Pick once per hemisphere, close to the meridian at mid-exposure and
// about 12° from the pole. The entire arc stays in the crop as the lens tilts.
export function reference(stars: Star[], south: boolean) {
  const mid = (duration * Math.PI) / 1440;
  const x = (south ? -1 : 1) * 0.2 * Math.sin(mid);
  const y = 0.2 * Math.cos(mid);
  const distance = (s: Star) => (s.x - x) ** 2 + (s.y - y) ** 2;
  return stars.reduce((a, b) => (distance(a) < distance(b) ? a : b));
}
