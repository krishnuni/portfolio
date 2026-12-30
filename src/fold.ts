import model from './content/fold.json';
import { cross, dot, sub, unit, replay, type Pattern, type Point, type Panel } from './lib/fold.ts';

const pattern = model as Pattern;
const { turns } = pattern;
const pose = replay(pattern);
const count = turns.length;
const lock = turns.findIndex((t) => t.sign === 1);
const end = count + 1;
// At an exact stop, label and highlight the crease that just moved.
const activeStep = (t: number) => Math.ceil(t) - 1;
const smooth = (t: number) => {
  t = Math.max(0, Math.min(t, 1));
  return t * t * (3 - 2 * t);
};
const angle = 0.58,
  c = Math.cos(angle),
  s = Math.sin(angle);
const sun = unit([-0.48, -0.56, 1]);

// Paint the two halves of each rail back to front. Prefer a separating panel
// plane, e.g. the bridge between a raised wall and its return.
function paintOrder(items: number[], panels: Panel[], normals: Point[], eye: Point): number[] {
  if (items.length < 2) return items;
  for (const i of items) {
    const n = normals[i],
      sign = dot(n, eye) > 0 ? 1 : -1;
    const back: number[] = [],
      front: number[] = [];
    for (const j of items) {
      if (i === j) continue;
      const ds = panels[j].map((p) => sign * dot(sub(p, panels[i][0]), n));
      if (Math.max(...ds) < 1e-6) back.push(j);
      else if (Math.min(...ds) > -1e-6) front.push(j);
      else break;
    }
    if (back.length + front.length === items.length - 1)
      return [
        ...paintOrder(back, panels, normals, eye),
        i,
        ...paintOrder(front, panels, normals, eye),
      ];
  }
  return items.sort((a, b) => dot(sub(panels[a][0], panels[b][0]), eye));
}

const walls = turns.filter((t) => t.title === 'Raise walls');
const tabs = turns.filter((t) => t.sign > 0).map((t) => t.face);
// Trace the actual outside edges of the two short rails during the wall lift.
const trails = walls
  .filter((_, i) => i % 2 === 0)
  .flatMap((turn) => {
    const k = turns.indexOf(turn);
    return Array.from({ length: 18 }, (_, i) => pose(k + 0.18 + i * 0.045)[turn.face]);
  });

function render(ctx: CanvasRenderingContext2D, camera: HTMLImageElement, t: number) {
  const { width: w, height: h } = ctx.canvas;
  const stage = Math.floor(t);
  const flip = smooth((t - lock) / 0.54) - smooth((t - count) / 0.4);
  const load = smooth((t - count - 0.42) / 0.58);
  const lift = stage === lock ? smooth((t - stage - 0.55) / 0.45) : smooth(t - stage);
  const panels = pose(stage + lift);
  const pitch = 0.93 - 1.96 * flip,
    up = Math.sin(pitch),
    side = Math.cos(pitch);
  const eye: Point = [s * side, -c * side, up];
  const project = ([x, y, z]: Point) => [x * c + y * s, (x * s - y * c) * up - z * side] as const;
  const points = panels.flat().map(project);
  const extent = (i: number) => Math.max(...points.map((p) => Math.abs(p[i])));
  // Track the changing footprint without cropping a last, still-flat flap.
  const margin = 10 + 12 * smooth((t - 8) / 4);
  const centre = -14 * side * smooth((t - 2) / 8);
  const scale = Math.min(
    w / (2 * (extent(0) + margin)),
    h / (2 * (Math.max(...points.map((p) => Math.abs(p[1] - centre)), 78) + 9)),
  );
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.setTransform(scale, 0, 0, scale, w / 2, h / 2 - centre * scale);
  const px = w / 720 / scale;
  ctx.lineJoin = 'round';
  const polygon = (poly: Panel) => {
    ctx.beginPath();
    for (const p of poly) ctx.lineTo(...project(p));
    ctx.closePath();
  };
  const sweep = smooth((t - count - 0.18) / 0.6);
  if (sweep) {
    ctx.strokeStyle = '#ff592e';
    ctx.lineWidth = 0.95 * px;
    trails.forEach((poly, i) => {
      ctx.globalAlpha = (0.32 + 0.037 * (i % 18)) * sweep;
      polygon(poly);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }
  const normals = panels.map(([a, b, d]) => unit(cross(sub(b, a), sub(d, a))));
  function draw(i: number) {
    const n = normals[i];
    const light = dot(n, sun) * Math.sign(dot(n, eye));
    const active = i === turns[activeStep(t)]?.face;
    const shade = Math.min(1, 0.79 + 0.27 * light);
    const tone = active ? [255, 110, 55] : [255, 245, 222];
    polygon(panels[i]);
    ctx.fillStyle = 'rgb(' + tone.map((k) => Math.round(k * shade)).join(',') + ')';
    ctx.fill();
    ctx.lineWidth = px * 1.15;
    ctx.strokeStyle = '#51391d85';
    ctx.stroke();
    if (i === 0) {
      ctx.fillStyle = '#2a201c';
      for (const slot of pattern.slots) {
        polygon(slot.map(([x, y]) => [x, y, 0]));
        ctx.fill();
      }
    }
    if (active || (t === 0 && turns.some((turn) => turn.face === i))) {
      const [a, b] = panels[i];
      ctx.beginPath();
      ctx.moveTo(...project(a));
      ctx.lineTo(...project(b));
      ctx.setLineDash([4 * px, 3 * px]);
      ctx.lineWidth = px * 2;
      ctx.strokeStyle = tabs.includes(i) ? '#7255cc' : '#d0441b';
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  function rails(near: boolean) {
    const faces = walls.flatMap(({ moved }, i) => {
      const close = i === 0 || i === 3;
      return close === near ? moved.filter((j) => t < lock || !tabs.includes(j)) : [];
    });
    paintOrder(faces, panels, normals, eye).forEach(draw);
  }
  if (up >= 0) draw(0);
  rails(false);
  if (load > 0) {
    // The object has a fixed orthographic view and translates vertically.
    ctx.save();
    ctx.globalAlpha = Math.min(1, load * 4);
    ctx.shadowBlur = w * 0.024;
    ctx.shadowColor = '#421c1399';
    ctx.shadowOffsetY = w * 0.014;
    ctx.drawImage(camera, -75, -57 - 110 * (1 - load), 150, 150);
    ctx.restore();
  }
  rails(true);
  if (up < 0) {
    draw(0);
    tabs.forEach(draw);
  }
}

export function mount(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const camera = new Image();
  const slider = root.querySelector('input')!;
  const player = root.querySelector<HTMLButtonElement>('[data-fold-play]')!;
  const status = root.querySelector<HTMLElement>('[data-fold-status]')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let position = end,
    playing = false,
    frame = 0,
    previous = 0;

  function draw() {
    const visible = reduced.matches ? Math.floor(position) : position;
    const step = activeStep(visible);
    const label =
      visible === 0
        ? 'Flat pattern'
        : visible === end
          ? 'Camera seated'
          : step === count
            ? 'Load camera'
            : turns[step].title + ' · ' + (step + 1) + ' / ' + count;
    status.textContent = label;
    slider.value = String(position);
    slider.setAttribute('aria-valuetext', label);
    slider.style.setProperty('--progress', (position / end) * 100 + '%');
    render(ctx!, camera, visible);
  }
  function resize() {
    const width = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
    if (!width) return;
    canvas.width = width;
    canvas.height = Math.round(width * 0.7);
    draw();
  }
  function pause() {
    cancelAnimationFrame(frame);
    playing = false;
    player.textContent = 'Play folds';
    player.dataset.playing = 'false';
  }
  function tick(now: number) {
    const dt = Math.min(64, now - previous);
    previous = now;
    const step = Math.floor(position);
    const duration = step === count ? 1950 : step === lock ? 1280 : step < lock ? 540 : 425;
    position = Math.min(end, position + dt / duration);
    draw();
    if (position === end) pause();
    else frame = requestAnimationFrame(tick);
  }
  function seek(t: number) {
    pause();
    position = Math.max(0, Math.min(end, t));
    draw();
  }
  player.addEventListener('click', () => {
    if (playing) return pause();
    if (position === end) seek(0);
    playing = true;
    player.textContent = 'Pause';
    player.dataset.playing = 'true';
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  });
  slider.max = String(end);
  slider.addEventListener('input', () => seek(slider.valueAsNumber));
  slider.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    seek(
      ['ArrowRight', 'ArrowUp'].includes(event.key)
        ? Math.floor(position) + 1
        : Math.ceil(position) - 1,
    );
  });
  root.querySelector('[data-fold-start]')!.addEventListener('click', () => seek(0));
  root.querySelector('[data-fold-end]')!.addEventListener('click', () => seek(end));
  document.addEventListener('motionchange', () => {
    if (document.documentElement.dataset.paused === 'true') pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  reduced.addEventListener('change', () => seek(Math.round(position)));
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) pause();
  }).observe(root);
  camera.onload = () => {
    root.classList.add('fold-ready');
    resize();
    new ResizeObserver(resize).observe(canvas);
  };
  camera.src = root.dataset.fold!;
}
