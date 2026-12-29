import { basin, side, edge } from '../lib/drainage.ts';
import { clock } from './index.ts';

export function mount(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!,
    ctx = canvas.getContext('2d')!;
  const relief = document.createElement('canvas');
  relief.width = canvas.width = 1600;
  relief.height = canvas.height = 900;
  const pen = relief.getContext('2d')!;
  const { z, down, area, length } = basin();
  const x = new Float32Array(z.length),
    y = x.slice(),
    shade = x.slice(),
    streams: number[] = [];
  const tilt = 0.77 + 0.22 * Math.sin((4.52 * 2 * Math.PI) / 10 - 1.6),
    c = Math.cos(tilt),
    s = Math.sin(tilt);
  for (let i = 0; i < z.length; i++) {
    const u = (i % side) / (side - 1) - 0.5,
      v = Math.floor(i / side) / (side - 1) - 0.5;
    x[i] = 904 + 795 * (c * u - s * v);
    y[i] = 508 + 795 * (s * u + c * v) * 0.445 - z[i] * 350;
    if (edge(i)) continue;
    const dx = (z[i + 1] - z[i - 1]) * side * 0.34,
      dy = (z[i + side] - z[i - side]) * side * 0.34;
    shade[i] = Math.min(
      1,
      Math.max(0, 0.5 + (0.53 * (dx * 0.88 - dy * 0.15 + 0.25)) / Math.hypot(1, dx, dy)),
    );
  }
  function paintTerrain() {
    pen.lineJoin = 'round';
    for (const stride of [1, side]) {
      const b = z.length - 1,
        a = b - (side - 1) * stride;
      pen.fillStyle = stride === 1 ? '#0d2673' : '#12399a';
      pen.beginPath();
      pen.moveTo(x[a], y[a]);
      pen.lineTo(x[b], y[b]);
      pen.lineTo(x[b], y[b] + 76);
      pen.lineTo(x[a], y[a] + 76);
      pen.fill();
      pen.strokeStyle = stride === 1 ? '#305ae4' : '#426fff';
      for (let k = 1; k < 11; k++) {
        pen.beginPath();
        pen.moveTo(x[a], y[a] + 7 * k);
        pen.lineTo(x[b], y[b] + 7 * k);
        pen.stroke();
      }
    }
    // Painter's order follows the two increasing axes of the projection.
    // As each row is painted, mask streams on the far side of this ridge.
    const skyline = new Float32Array(1600).fill(900);
    const visible = new Set<number>();
    for (let i = z.length - 1; i >= 0; i--) {
      const j = Math.round(x[i]);
      if (y[i] < skyline[j] + 3) visible.add(i);
      for (let d = -2; d <= 2; d++) skyline[j + d] = Math.min(skyline[j + d], y[i]);
    }
    for (let i = 0; i < z.length - side; i++) {
      if (i % side === side - 1) continue;
      const ids = [i, i + 1, i + side + 1, i + side, i];
      const h = Math.floor((z[i] + z[i + 1] + z[i + side] + z[i + side + 1]) * 6.75) / 27;
      const r = (shade[i] + shade[i + 1] + shade[i + side] + shade[i + side + 1]) / 4;
      const snow = Math.max(0, h - 0.75) * 3 * r;
      pen.fillStyle =
        pen.strokeStyle = `rgb(${13 + 28 * r + 90 * h * r + 85 * snow} ${33 + 53 * r + 92 * h * r + 47 * snow} ${105 + 132 * r + 51 * h * (1 - r) + 16 * snow})`;
      pen.beginPath();
      for (const v of ids) pen.lineTo(x[v], y[v]);
      pen.lineWidth = 1.25;
      pen.stroke();
      pen.fill();
      const heights = ids.map((k) => z[k] * 28);
      for (let h = Math.floor(Math.min(...heights)) + 1; h <= Math.max(...heights); h++) {
        pen.beginPath();
        let first = true;
        for (let j = 0; j < 4; j++) {
          const a = ids[j],
            b = ids[j + 1];
          if (heights[j] > h === heights[j + 1] > h) continue;
          const k = (h - heights[j]) / (heights[j + 1] - heights[j]);
          const X = x[a] + k * (x[b] - x[a]),
            Y = y[a] + k * (y[b] - y[a]);
          if (first) pen.moveTo(X, Y);
          else pen.lineTo(X, Y);
          first = !first;
        }
        pen.strokeStyle = '#bce9ff99';
        pen.lineWidth = 0.76;
        pen.stroke();
      }
      if (area[i] < 34 || down[i] < 0) continue;
      if (visible.has(i)) streams.push(i);
      pen.lineCap = 'round';
      pen.beginPath();
      pen.moveTo(x[i], y[i]);
      pen.lineTo(x[down[i]], y[down[i]]);
      pen.lineWidth = 0.68 + 0.14 * Math.sqrt(area[i]);
      pen.strokeStyle = '#75e2ec';
      pen.stroke();
    }
  }
  paintTerrain();
  const initial = [16156, 15988],
    starts = [...initial],
    colors = ['#ffe388', '#ff987f'];
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-drop]')];
  let selected = 1,
    t = 0;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  function draw(dt = 0) {
    t += dt;
    ctx.clearRect(0, 0, 1600, 900);
    ctx.drawImage(relief, 0, 0);
    ctx.fillStyle = '#fff2b9';
    for (const i of streams) {
      const a = (length[i] * 0.009 + t * 0.295) % 1;
      if (a < 0.085) {
        ctx.globalAlpha = 1 - a / 0.085;
        ctx.beginPath();
        ctx.arc(x[i], y[i], 1 + 0.1 * Math.sqrt(area[i]), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (const j of [1 - selected, selected]) {
      let i = starts[j];
      ctx.beginPath();
      ctx.moveTo(x[i], y[i]);
      while (down[i] !== -1) {
        i = down[i];
        ctx.lineTo(x[i], y[i]);
      }
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#081d54';
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.strokeStyle = colors[j];
      ctx.stroke();
      for (const [k, r] of [
        [i, 25],
        [starts[j], j === selected ? 9 : 6],
      ]) {
        ctx.fillStyle = colors[j];
        ctx.beginPath();
        ctx.arc(x[k], y[k], r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#071435';
      ctx.font = '800 30px Figtree, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(j ? 'B' : 'A', x[i], y[i] + 10);
    }
  }
  function choose(i: number) {
    selected = i;
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    draw();
  }
  buttons.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        choose(i);
        canvas.focus({ preventScroll: true });
      }),
  );
  root.querySelector<HTMLButtonElement>('[data-reset]')!.onclick = () => {
    starts.splice(0, 2, ...initial);
    choose(1);
  };
  canvas.onclick = (e) => {
    const b = canvas.getBoundingClientRect(),
      px = ((e.clientX - b.left) * 1600) / b.width,
      py = ((e.clientY - b.top) * 900) / b.height;
    let best = 450;
    for (let i = z.length - 1; i >= 0; i--) {
      const distance = (x[i] - px) ** 2 + (y[i] - py) ** 2;
      if (distance < best) {
        starts[selected] = i;
        best = distance;
      }
    }
    draw();
  };
  canvas.onkeydown = (e) => {
    const dir: Record<string, number> = {
      ArrowDown: side,
      ArrowUp: -side,
      ArrowLeft: -1,
      ArrowRight: 1,
    };
    if (!dir[e.key]) return;
    e.preventDefault();
    const i = starts[selected],
      n = i + dir[e.key];
    if (n >= 0 && n < z.length && Math.abs((n % side) - (i % side)) <= 1) starts[selected] = n;
    draw();
  };
  draw();
  return clock(root, draw);
}
