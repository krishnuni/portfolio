import { random } from '../lib/random.ts';
import {
  inFrame,
  project,
  reference,
  rotation,
  skyField,
  type Star,
  type View,
} from '../lib/sky.ts';

// The second canvas acts as the long exposure. Only add the newest part of
// each trail while playing. The visible canvas also holds the live star tips.
export function trails(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const exposure = document.createElement('canvas');
  exposure.width = canvas.width;
  exposure.height = canvas.height;
  const lights = exposure.getContext('2d')!;
  const stars = skyField();
  let previous: View | undefined;
  let time = -1;
  function backdrop(view: View) {
    const horizon = Math.min(view.horizon, 3100);
    const wash = lights.createLinearGradient(0, 0, 0, horizon);
    for (const [p, col] of [
      [0, '#080f21'],
      [0.5, '#16172f'],
      [0.75, '#382642'],
      [0.91, '#804035'],
      [1, '#fa8847'],
    ] as const)
      wash.addColorStop(p, col);
    lights.fillStyle = wash;
    lights.fillRect(0, 0, 1600, 900);
    if (horizon >= 900) return;
    lights.fillStyle = '#111123';
    lights.fillRect(0, horizon, 1600, 900 - horizon);
    const rng = random(5515);
    for (let i = 0; i < 1450; i++) {
      const x = rng() * 1600,
        d = rng(),
        y = horizon + d * d * 156;
      lights.fillStyle = i % 4 ? '#8a4c55' : '#ff9c55';
      lights.globalAlpha = 0.04 + 0.4 * rng() * (1 - d);
      lights.fillRect(x, y, (0.1 + d) * (7 + rng() * 65), rng() * 1.7);
    }
    lights.globalAlpha = 1;
  }
  function addTrails(next: number, view: View) {
    lights.save();
    lights.beginPath();
    lights.rect(0, 0, 1600, Math.min(900, view.horizon));
    lights.clip();
    const count = Math.max(1, Math.ceil((next - time) / 5));
    const frames = Array.from({ length: count + 1 }, (_, i) =>
      rotation(time + ((next - time) * i) / count),
    );
    // A wider lens puts more trails into the same film area.
    const weight = view.facing === 'up' ? 0.62 : 1;
    for (const star of stars) {
      let move = true,
        started = false;
      for (const spin of frames) {
        const p = project(star, view, spin);
        if (!p || !inFrame(p, view, -90)) {
          move = true;
          continue;
        }
        if (!started) {
          lights.beginPath();
          started = true;
        }
        if (move) lights.moveTo(p.x, p.y);
        else lights.lineTo(p.x, p.y);
        move = false;
      }
      if (!started) continue;
      lights.lineWidth = Math.max(0.54, star.mag * 0.9);
      lights.globalAlpha = weight * (0.28 + 0.54 * Math.min(1, star.mag));
      lights.strokeStyle = star.tone;
      lights.stroke();
    }
    lights.restore();
  }
  function trace(chosen: Star, view: View) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 1600, Math.min(900, view.horizon));
    ctx.clip();
    ctx.beginPath();
    let move = true,
      visible = false;
    for (let i = 0; i <= 120; i++) {
      const p = project(chosen, view, rotation((i * time) / 120));
      if (!p || !inFrame(p, view, -40)) {
        move = true;
        continue;
      }
      if (inFrame(p, view)) visible = true;
      if (move) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
      move = false;
    }
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffdd78';
    ctx.stroke();
    for (const t of [0, time]) {
      const p = project(chosen, view, rotation(t));
      if (!p || !inFrame(p, view)) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = t ? '#ffdd78' : '#0c1123';
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return visible;
  }
  function markPole(view: View) {
    // At the equator both poles are on the horizon. Only the one in
    // front of the lens can be drawn.
    const south = view.latitude < 0 || (view.latitude === 0 && view.facing === 'south');
    const p = project({ x: 0, y: 0, z: south ? -1 : 1 }, view, rotation(0));
    if (!p || p.y < 0 || p.y >= 900 || p.y > view.horizon + 1e-6) return;
    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.font = '600 46px Figtree,sans-serif';
    ctx.shadowColor = '#060a21';
    ctx.shadowBlur = 9;
    ctx.fillText(
      (south ? 'South' : 'North') + ' celestial pole',
      p.x + 22,
      Math.min(view.horizon - 24, 880, Math.max(50, p.y + 14)),
    );
    ctx.beginPath();
    ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function render(next: number, view: View, chosen?: Star) {
    if (view.latitude !== previous?.latitude || view.facing !== previous.facing) {
      previous = view;
      time = -1;
    }
    if (time < 0 || next < time) {
      backdrop(view);
      time = 0;
    }
    if (next > time) addTrails(next, view);
    time = next;
    ctx.drawImage(exposure, 0, 0);
    const spin = rotation(time);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 1600, Math.min(900, view.horizon));
    ctx.clip();
    for (const star of stars) {
      const p = project(star, view, spin);
      if (!p || !inFrame(p, view)) continue;
      const r = Math.max(0.48, star.mag * 1.22);
      ctx.fillStyle = star.tone;
      ctx.fillRect(p.x - r, p.y - r, 2 * r, 2 * r);
    }
    ctx.restore();
    if (!chosen) return true;
    markPole(view);
    return trace(chosen, view);
  }
  return { render, pick: (view: View) => reference(stars, view) };
}
