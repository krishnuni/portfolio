import { Ring, carCount, loop, gap, dt, past } from '../lib/traffic.ts';
import { clock } from './index.ts';
const TAU = Math.PI * 2,
  clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n)),
  mod = (x: number, n: number) => ((x % n) + n) % n;
const ink = '#161224',
  pearl = '#fff3da',
  lilac = '#bbb0ff',
  taxi = '#ffdb57',
  ember = '#ff5235';
function shape(ctx: CanvasRenderingContext2D, pts: number[], color: string, w = 0) {
  ctx.beginPath();
  for (let j = 0; j < pts.length; j += 2)
    j ? ctx.lineTo(pts[j], pts[j + 1]) : ctx.moveTo(pts[j], pts[j + 1]);
  if (w) {
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.stroke();
  } else {
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
}
function box(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function arc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  start: number,
  end: number,
  col: string,
  w: number,
) {
  ctx.beginPath();
  ctx.arc(x, y, r, start, end);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.stroke();
}
function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = col;
  ctx.fill();
}
function lettering(
  ctx: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  size: number,
  weight: number,
  color: string,
  tracking = 0,
  kind = 'fill',
) {
  ctx.font = weight + ' ' + size + 'px "Figtree",sans-serif';
  ctx.letterSpacing = tracking + 'px';
  if (kind === 'outline') {
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = color;
    ctx.strokeText(s, x, y);
  } else {
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  }
  ctx.letterSpacing = '0px';
}
function topCar(
  ctx: CanvasRenderingContext2D,
  angle: number,
  r: number,
  body: string,
  lit: boolean,
) {
  ctx.save();
  ctx.rotate(angle);
  ctx.translate(r, 0);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = ink;
  ctx.fillRect(-8.6, -4.65, 17.2, 9.3);
  box(ctx, -7.9, -4.1, 14.45, 8.2, body);
  shape(ctx, [5, -4.1, 8, -2.9, 8, 2.9, 5, 4.1], body);
  shape(ctx, [1, -3.36, 4.15, -2.9, 4.15, 2.9, 1, 3.36], ink);
  shape(ctx, [-3, -3.35, -5.65, -3, -5.65, 3, -3, 3.35], ink);
  box(ctx, -8.65, -3.8, lit ? 3 : 1.3, 2.3, lit ? '#ffd69a' : ember);
  box(ctx, -8.65, 1.5, lit ? 3 : 1.3, 2.3, lit ? '#ffd69a' : ember);
  ctx.restore();
}
const bands: [string, number][] = [
  ['#ff4e2a', 5.6],
  ['#ff6037', 5.2],
  ['#ff7143', 4.65],
  ['#ff8b60', 4.1],
  ['#ffac75', 3.6],
  ['#ffcea0', 3.1],
  ['#ead0fd', 2.7],
  ['#c0b4ff', 2.4],
  ['#a496fc', 2.1],
  ['#897aed', 1.95],
  ['#7061c6', 1.82],
  ['#6558b8', 1.57],
  ['#5448a0', 1.42],
];
function printTraffic(ctx: CanvasRenderingContext2D, m: Ring) {
  const rMin = 54,
    rMax = 375,
    orbit = 395;
  // Elliptical dashes on the inner and outer verges mark fixed road positions.
  ctx.save();
  ctx.lineCap = 'butt';
  arc(ctx, 0, 0, orbit, 0, TAU, '#302846', 32);
  arc(ctx, 0, 0, 379, 0, TAU, '#978acd', 1.5);
  arc(ctx, 0, 0, 410, 0, TAU, '#9387b9', 1.5);
  for (let i = 0; i < 143; i++) {
    const a = (TAU * i) / 143;
    arc(ctx, 0, 0, 404.5, a, a + 0.0212, '#77649d', 2.15);
    if (i % 13 === 0) {
      arc(ctx, 0, 0, 416, a, a + 0.075, pearl, 5);
      arc(ctx, 0, 0, 416, a + 0.075, a + 0.15, ember, 5);
    }
  }
  // Quantise to ink bands, then stroke a single path per ink for fluid redraws.
  const groups: number[][] = bands.map(() => []),
    marked: number[] = [],
    buffer = m.xy;
  let phase = m.cursor - m.ticks * dt;
  for (let j = 0; j < carCount; j++) {
    let px = 0,
      py = 0;
    for (let i = 0; i <= past / dt; i += 5) {
      const k = 2 * (mod(m.ticks - i, m.capacity) * carCount + j);
      let x = buffer[k],
        speed = buffer[k + 1];
      const angle = ((x + speed * phase) / loop) * TAU - 0.46;
      const r = rMax - (rMax - rMin) * ((i * dt) / past);
      const qx = r * Math.cos(angle),
        qy = r * Math.sin(angle);
      if (i) {
        if (j === m.focus) marked.push(px, py, qx, qy);
        else groups[clamp(Math.floor(speed * 0.77), 0, bands.length - 1)].push(px, py, qx, qy);
      }
      px = qx;
      py = qy;
    }
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  function trace(arr: number[], c: string, w: number) {
    ctx.beginPath();
    for (let p = 0; p < arr.length; p += 4) {
      ctx.moveTo(arr[p], arr[p + 1]);
      ctx.lineTo(arr[p + 2], arr[p + 3]);
    }
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.stroke();
  }
  for (let b = groups.length - 1; b >= 0; b--) trace(groups[b], bands[b][0], bands[b][1]);
  trace(marked, ink, 7.3);
  trace(marked, taxi, 3.4);
  // Road and projected vehicle footprint are to scale around the ring.
  for (let j = 0; j < carCount; j++) {
    const c = m.cars[j],
      a = m.angle(c);
    const colour = j === m.focus ? taxi : c.v < 8 ? ember : pearl;
    if (j === m.focus) {
      ctx.save();
      ctx.rotate(a);
      shape(ctx, [417, 0, 435, -9, 435, 9], taxi);
      ctx.restore();
    }
    topCar(ctx, a, orbit, colour, c.a < -0.65);
  }
  ctx.restore();
}
function sideCar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  col: string,
  light: boolean,
  dist: number,
  model: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  const cabin =
    model % 2
      ? [-46, -29, -33, -36, 5, -36, 25, -23, 47, -19, 51, -14, 51, -5, 45, -3, -49, -3, -51, -17]
      : [
          -49, -22, -34, -24, -13, -34, 8, -34, 29, -22, 48, -17, 51, -12, 51, -5, 46, -4, -48, -4,
          -51, -10,
        ];
  shape(ctx, cabin, col);
  if (model % 2) {
    shape(ctx, [-39, -25, -31, -33, -12, -33, -12, -25], ink);
    shape(ctx, [-9, -25, -9, -33, 4, -33, 19, -25], ink);
  } else {
    shape(ctx, [-28, -24, -12, -31, -8, -31, -7, -24], ink);
    shape(ctx, [-4, -24, -5, -31, 7, -31, 21, -24], ink);
  }
  box(ctx, -49, -11, 99, 2, ink);
  box(ctx, -45, -6, 92, 1.5, ink);
  box(ctx, -4, -20, 7, 1.6, ink);
  box(ctx, 22, -23, 5, 3, ink);
  box(ctx, 43, -16, 7, 4, pearl);
  box(ctx, -51, -19, 8, 5, light ? '#ff381f' : '#b5344f');
  if (light) {
    box(ctx, -65, -18, 19, 3, ember);
    box(ctx, -73, -18, 6, 3, ember);
  }
  for (let w of [-32, 32]) {
    dot(ctx, w, -8, 10, ink);
    dot(ctx, w, -8, 6, col);
    dot(ctx, w, -8, 3.5, ink);
    const a = (dist * 22) / 9;
    shape(
      ctx,
      [w + Math.cos(a) * 3, -8 + Math.sin(a) * 3, w + Math.cos(a) * 6, -8 + Math.sin(a) * 6],
      ink,
      1.6,
    );
  }
  ctx.restore();
}
function riverside(ctx: CanvasRenderingContext2D, m: Ring, wide: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 483, wide, 417);
  ctx.clip();
  let car = m.cars[m.focus],
    s = m.position(car);
  // Two speeds of parallax. Buildings repeat along the circular road.
  const periodic = (offset: number, k: number, t: number) => mod(offset - s * k, loop * k * t);
  box(ctx, 0, 618, wide, 148, '#211942');
  for (let i = 0; i < 64; i++) {
    const x = periodic(i * 22, 0.985, 2) - 40;
    const height = 18 + Math.floor((1 + Math.sin(i * 324.34)) * 38);
    box(ctx, x, 723 - height, 23, height + 28, '#382b61');
  }
  const towers = [
    [0, 68, 61],
    [55, 34, 89],
    [96, 35, 55],
    [123, 33, 39],
    [160, 34, 108],
    [200, 45, 78],
    [250, 49, 46],
    [299, 32, 53],
    [332, 58, 101],
    [387, 48, 168],
    [438, 42, 117],
    [481, 46, 134],
    [543, 56, 57],
    [602, 37, 76],
    [652, 51, 26],
    [699, 36, 52],
    [750, 47, 70],
    [796, 45, 115],
    [862, 58, 88],
    [922, 44, 31],
    [959, 34, 73],
    [1002, 49, 75],
  ];
  for (let [i, [x, w, h]] of towers.entries()) {
    x = periodic(x, 1.48, 1) - 70;
    let top = 721 - h;
    let col = i % 2 ? '#494082' : '#564196';
    if (h > 115) {
      box(ctx, x + w * 0.12, top - 12, w * 0.76, 16, col);
      if (h > 137) {
        box(ctx, x + w * 0.27, top - 24, w * 0.46, 14, col);
        box(ctx, x + w * 0.5, top - 49, 1.8, 26, col);
        dot(ctx, x + w * 0.5, top - 49, 2, ember);
      }
    }
    box(ctx, x, top, w, h, col);
    box(ctx, x, top, 9, h, '#372b6b');
    for (let j = 1; j * 8 < h; j++)
      for (let k = 2; k * 7 < w - 1; k++) {
        let q = Math.sin(j * 236 + i * 7 + k * k * 1.52);
        if (q > 0.03) box(ctx, x + k * 7, top + 8 * j, 3.5, 2.3, q > 0.98 ? '#ff998a' : '#8b71d9');
      }
  }
  box(ctx, 0, 710, wide, 45, '#342355');
  for (let j = 0; j < 10; j++) box(ctx, 0, 710 + j * 4.6, wide, 1.3, '#6553a9');
  for (let i = 0; i < 12; i++) {
    const x = mod(i * gap * 15 - s * 4.5, gap * 15 * 12) - 122;
    if (x >= wide + 80) continue;
    box(ctx, x, 620, 4, 132, ink);
    shape(ctx, [x + 2, 632, x + 19, 615, x + 55, 615], ink, 4);
    box(ctx, x + 33, 617, 24, 3, pearl);
  }
  box(ctx, 0, 752, wide, 148, ink);
  box(ctx, 0, 746, wide, 4, '#a08beb');
  box(ctx, 0, 755, wide, 3, '#9988ed');
  for (let i = 0; i < 55; i++) {
    const x = mod(i * (loop / 55) * 22 - s * 22, loop * 22) - 162;
    if (x < wide) box(ctx, x, 817, 147, 4, '#aa9fc9');
  }
  const x0 = 359;
  for (let j = 0; j < carCount; j++) {
    const c = m.cars[j],
      x = x0 + (mod(m.position(c) - s + loop * 0.5, loop) - loop * 0.5) * 22;
    if (x > -90 && x < wide + 80)
      sideCar(
        ctx,
        x,
        797,
        1,
        j === m.focus ? taxi : c.v < 8 ? ember : pearl,
        c.a < -0.9,
        m.position(c),
        j,
      );
  }
  box(ctx, 0, 838, wide, 1.7, '#ad9afb');
  box(ctx, 0, 847, wide, 4, '#ad9afb');
  ctx.restore();
}
function title(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.lineJoin = 'round';
  for (let i = 3; i > 0; i--) {
    const col = ['', '#7965c6', '#55438b', '#3a2c62'][i];
    lettering(ctx, 'Phantom', x + i * 7, y - i * 11, size, 900, col, -size * 0.058, 'outline');
    lettering(
      ctx,
      'jam',
      x + i * 7,
      y - i * 11 + size * 0.817,
      size,
      900,
      col,
      -size * 0.058,
      'outline',
    );
  }
  lettering(ctx, 'Phantom', x, y, size, 900, lilac, -size * 0.058);
  lettering(ctx, 'jam', x, y + size * 0.817, size, 900, lilac, -size * 0.058);
  ctx.restore();
}
function dial(ctx: CanvasRenderingContext2D, m: Ring) {
  ctx.textAlign = 'center';
  lettering(ctx, String(Math.round(m.cars[m.focus].v * 3.6)), 0, 7, 49, 800, taxi, -1.6);
  lettering(ctx, 'km/h', 0, 30, 17, 600, pearl);
  ctx.textAlign = 'left';
}
function drawJam(ctx: CanvasRenderingContext2D, m: Ring, portrait = false) {
  ctx.save();
  if (portrait) {
    box(ctx, 0, 0, 900, 1270, ink);
    lettering(ctx, 'Phantom jam', 40, 118, 111, 900, lilac, -5.6);
    ctx.save();
    ctx.translate(0, 360);
    riverside(ctx, m, 900);
    ctx.restore();
    ctx.translate(450, 589);
    dot(ctx, 0, 0, 437, ink);
    printTraffic(ctx, m);
    dial(ctx, m);
  } else {
    box(ctx, 0, 0, 1600, 900, ink);
    riverside(ctx, m, 976);
    title(ctx, 55, 215, 156);
    lettering(ctx, 'One driver brakes.', 62, 428, 38, 600, pearl, -0.9);
    lettering(ctx, 'The queue moves backwards.', 62, 475, 38, 600, pearl, -0.9);
    ctx.translate(1136, 450);
    dot(ctx, 0, 0, 439, ink);
    printTraffic(ctx, m);
    dial(ctx, m);
  }
  ctx.restore();
}
export function mount(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const narrow = matchMedia('(max-width: 660px)');
  let model = new Ring();
  model.advance(4);
  model.brake();
  model.advance(53);
  function draw(dt = 0) {
    if (dt) model.advance(dt * 3);
    drawJam(ctx, model, narrow.matches);
  }
  function resize() {
    canvas.width = narrow.matches ? 900 : 1600;
    canvas.height = narrow.matches ? 1270 : 900;
    draw();
  }
  resize();
  narrow.addEventListener('change', resize);
  const study = clock(root, draw);
  function brake(i: number) {
    model.brake(i);
    if (root.querySelector('[data-animate]')?.textContent === 'Play') model.advance(3);
    draw();
  }
  root.querySelector<HTMLButtonElement>('[data-brake]')!.onclick = () => brake(model.focus);
  root.querySelector<HTMLButtonElement>('[data-next]')!.onclick = () => {
    model.focus = (model.focus + 1) % carCount;
    draw();
  };
  root.querySelector<HTMLButtonElement>('[data-reset]')!.onclick = () => {
    model = new Ring();
    draw();
  };
  canvas.onclick = (e) => {
    const b = canvas.getBoundingClientRect();
    const x = ((e.clientX - b.left) * canvas.width) / b.width - (narrow.matches ? 450 : 1136);
    const y = ((e.clientY - b.top) * canvas.height) / b.height - (narrow.matches ? 589 : 450);
    if (Math.abs(Math.hypot(x, y) - 395) > 74) return;
    const a = Math.atan2(y, x);
    let best = -2,
      idx = 0;
    model.cars.forEach((c, j) => {
      const q = Math.cos(a - model.angle(c));
      if (q > best) {
        best = q;
        idx = j;
      }
    });
    brake(idx);
  };
  return study;
}
