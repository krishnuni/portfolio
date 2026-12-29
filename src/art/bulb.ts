import { random } from '../lib/random.ts';
import type { Study } from './index.ts';

const rad = Math.PI / 180,
  axis = 12 * rad,
  f = 864,
  horizon = 432 + f * Math.tan(20 * rad);
const cos = Math.cos(axis),
  sin = Math.sin(axis);
const colours = ['#f6dfc2', '#ffaf66', '#dcdbfa', '#93bfff', '#ffd294', '#d6e6ff'];
function field() {
  const rng = random(4918),
    stars = [];
  for (let i = 0; i < 12800; i++) {
    const z = 2 * rng() - 1,
      a = rng() * 2 * Math.PI,
      p = Math.sqrt(1 - z * z);
    const mag = 0.14 + rng() ** 9 * 1.35 + (i % 123 ? 0 : 0.69),
      offset = rng();
    if (z > 0.35)
      stars.push({ x: p * Math.cos(a), y: p * Math.sin(a), z, mag, offset, tone: colours[i % 6] });
  }
  return stars;
}
type Star = ReturnType<typeof field>[number];
// A rectilinear lens pointing 20 degrees above the horizon, 12 below the pole.
function project(star: Star, minutes: number) {
  const a = (-minutes * Math.PI) / 720,
    u = star.x * Math.cos(a) - star.y * Math.sin(a),
    v = star.x * Math.sin(a) + star.y * Math.cos(a);
  const depth = star.z * cos - v * sin;
  if (depth < 0.4) return [-9999, -9999];
  return [984 + (f * u) / depth, 432 - (f * (v * cos + star.z * sin)) / depth];
}
export function mount(root: HTMLElement): Study {
  const canvas = root.querySelector('canvas')!,
    ctx = canvas.getContext('2d')!;
  const output = root.querySelector('output')!;
  const shutter = root.querySelector<HTMLButtonElement>('[data-shutter]')!;
  const trace = root.querySelector<HTMLButtonElement>('[data-star]')!;
  const stars = field();
  const reference = stars.find((star) => {
    const [x, y] = project(star, 0);
    return Math.abs(x - 1073) < 1 && Math.abs(y - 596.66) < 1;
  })!;
  let time = 270,
    held = false,
    start = 0,
    frame = 0,
    highlight = false;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  for (const [p, col] of [
    [0, '#080f21'],
    [0.5, '#16172f'],
    [0.75, '#382642'],
    [0.91, '#804035'],
    [1, '#fa8847'],
  ] as const)
    sky.addColorStop(p, col);
  // Accumulate just the arcs since the last frame. Compare repeatable presets
  // by resetting the exposure, keeping every star and the camera fixed.
  const exposure = document.createElement('canvas');
  exposure.width = 1600;
  exposure.height = 900;
  const lights = exposure.getContext('2d')!;
  function draw(next: number, clear = false) {
    if (clear) {
      lights.fillStyle = sky;
      lights.fillRect(0, 0, 1600, horizon);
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
      time = 0;
    }
    if (next > time) {
      lights.save();
      lights.beginPath();
      lights.rect(0, 0, 1600, horizon);
      lights.clip();
      const count = Math.max(1, Math.ceil((next - time) / 5));
      for (const star of stars) {
        lights.lineWidth = Math.max(0.54, star.mag * 0.9);
        lights.globalAlpha = 0.28 + 0.54 * Math.min(1, star.mag);
        lights.strokeStyle = star.tone;
        lights.beginPath();
        let move = true;
        for (let i = 0; i <= count; i++) {
          const [x, y] = project(star, time + ((next - time) * i) / count);
          if (x < -40 || x > 1640 || y < -40 || y > horizon + 40) {
            move = true;
            continue;
          }
          if (move) lights.moveTo(x, y);
          else lights.lineTo(x, y);
          move = false;
        }
        lights.stroke();
      }
      lights.restore();
    }
    time = next;
    ctx.drawImage(exposure, 0, 0);
    for (const star of stars) {
      const [x, y] = project(star, time);
      if (y < 0 || y >= horizon || x < 0 || x >= 1600) continue;
      const r = Math.max(0.48, star.mag * 1.22);
      ctx.fillStyle = star.tone;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    if (highlight) {
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const [x, y] = project(reference, (i / 120) * time);
        ctx.lineTo(x, y);
      }
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#ffdd78';
      ctx.stroke();
      for (const t of [0, time]) {
        const [x, y] = project(reference, t);
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fillStyle = t ? '#ffdd78' : '#0c1123';
        ctx.fill();
        ctx.stroke();
      }
      const px = 984,
        py = 432 - f * Math.tan(axis);
      ctx.fillStyle = '#fff';
      ctx.font = '600 34px Figtree, sans-serif';
      ctx.fillText('South celestial pole', px - 337, py - 60);
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    const m = Math.floor(time);
    output.value = Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min';
  }
  function release() {
    if (!held) return;
    held = false;
    cancelAnimationFrame(frame);
    shutter.textContent = 'Hold shutter';
  }
  function expose() {
    if (held) return;
    held = true;
    shutter.textContent = 'Release';
    start = performance.now();
    draw(0, true);
    function step(now: number) {
      draw(Math.min(270, Math.max(0, now - start) * 0.03));
      if (time >= 270) release();
      else frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }
  shutter.onpointerdown = (e) => {
    if (e.button === 0) {
      shutter.setPointerCapture(e.pointerId);
      expose();
    }
  };
  shutter.onlostpointercapture = shutter.onpointercancel = shutter.onpointerup = release;
  shutter.onkeydown = (e) => {
    if (e.code === 'Space' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) expose();
    }
  };
  shutter.onkeyup = (e) => {
    if (e.code === 'Space' || e.key === 'Enter') release();
  };
  shutter.onblur = release;
  trace.onclick = () => {
    highlight = !highlight;
    trace.setAttribute('aria-pressed', String(highlight));
    draw(time);
  };
  root.querySelectorAll<HTMLButtonElement>('[data-time]').forEach(
    (b) =>
      (b.onclick = () => {
        release();
        draw(Number(b.dataset.time), true);
      }),
  );
  draw(270, true);
  return {
    visible(yes) {
      if (!yes) release();
    },
  };
}
