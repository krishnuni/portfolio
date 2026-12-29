import { random } from '../lib/random.ts';
import { camera, perth, project, reference, rotation, skyField } from '../lib/sky.ts';

// The second canvas acts as the long exposure. Only add the newest part of
// each trail while playing. The visible canvas also holds the live star tips.
export function trails(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const exposure = document.createElement('canvas');
  exposure.width = canvas.width;
  exposure.height = canvas.height;
  const lights = exposure.getContext('2d')!;
  const sky = skyField();
  let latitude = perth,
    view = camera(latitude),
    stars = sky.south;
  const southernStar = reference(sky.south, true);
  const northernStar = reference(sky.north, false);
  let time = -1;
  function backdrop() {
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
  function addTrails(next: number) {
    lights.save();
    lights.beginPath();
    lights.rect(0, 0, 1600, Math.min(900, view.horizon));
    lights.clip();
    const count = Math.max(1, Math.ceil((next - time) / 5));
    const frames = Array.from({ length: count + 1 }, (_, i) =>
      rotation(view, time + ((next - time) * i) / count),
    );
    for (const star of stars) {
      let move = true,
        started = false;
      for (const spin of frames) {
        const p = project(star, view, spin);
        if (!p || p.x < -40 || p.x > 1640 || p.y < -40 || p.y > 940) {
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
      lights.globalAlpha = 0.28 + 0.54 * Math.min(1, star.mag);
      lights.strokeStyle = star.tone;
      lights.stroke();
    }
    lights.restore();
  }
  function trace() {
    const chosen = view.south ? southernStar : northernStar;
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const p = project(chosen, view, rotation(view, (i * time) / 120));
      if (p) ctx.lineTo(p.x, p.y);
    }
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ffdd78';
    ctx.stroke();
    for (const t of [0, time]) {
      const p = project(chosen, view, rotation(view, t));
      if (!p) continue;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = t ? '#ffdd78' : '#0c1123';
      ctx.fill();
      ctx.stroke();
    }
    const x = view.centreX,
      y = view.poleY;
    ctx.fillStyle = '#fff';
    ctx.font = '600 36px Figtree,sans-serif';
    ctx.textAlign = 'right';
    ctx.shadowColor = '#060a21';
    ctx.shadowBlur = 9;
    ctx.fillText((view.south ? 'South' : 'North') + ' celestial pole', x - 22, y - 18);
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  return function render(next: number, degrees: number, highlight: boolean) {
    if (degrees !== latitude) {
      latitude = degrees;
      view = camera(latitude);
      stars = view.south ? sky.south : sky.north;
      time = -1;
    }
    if (time < 0 || next < time) {
      backdrop();
      time = 0;
    }
    if (next > time) addTrails(next);
    time = next;
    ctx.drawImage(exposure, 0, 0);
    const spin = rotation(view, time);
    for (const star of stars) {
      const p = project(star, view, spin);
      if (!p || p.y < 0 || p.y >= view.horizon || p.y >= 900 || p.x < 0 || p.x >= 1600) continue;
      const r = Math.max(0.48, star.mag * 1.22);
      ctx.fillStyle = star.tone;
      ctx.fillRect(p.x - r, p.y - r, 2 * r, 2 * r);
    }
    if (highlight) trace();
  };
}
