import { basin, cols, size } from '../lib/drainage.ts';
import { clock } from './index.ts';
import { initialView, pi, relief } from './relief.ts';

const ridge = [17441, 17442];
const colour = ['#ffe388', '#ff9375'];
const plan = pi / 2;
const angleStep = pi / 8;
const clampTilt = (a: number) => Math.min(plan, Math.max(0.19, a));

export async function mount(root: HTMLElement) {
  const response = await fetch(new URL('../lib/bluff-knoll.bin', import.meta.url));
  if (!response.ok) throw Error('Terrain unavailable');
  const model = basin(new Uint8Array(await response.arrayBuffer()));
  const { down, area, length, outlet, z } = model;
  const { render, pick, visible, x, y } = relief(model);
  const canvas = root.querySelector('canvas')!,
    ctx = canvas.getContext('2d')!;
  const base = document.createElement('canvas'),
    pen = base.getContext('2d')!;
  const north = root.querySelector<SVGElement>('.north')!;
  const map = root.querySelector<HTMLButtonElement>('[data-map]')!;
  const report = root.querySelector<HTMLElement>('[data-result]')!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-drop]')];
  const view = { ...initialView },
    starts = [...ridge];
  const channels: number[] = [];
  const flow: number[] = [];
  for (let i = 0; i < size; i++) if (down[i] !== -1 && area[i] >= 39) channels.push(i);
  const shown = new Uint8Array(size);
  let selected = 1,
    elapsed = 0,
    dpr = 1,
    dirty = true;
  let surface: ImageData;
  const radius = (i: number) => Math.min(3.7, 0.38 + Math.sqrt(area[i]) * 0.046);

  // Only redraw the solid mesh after a camera or viewport change.
  function rebuild(dragging: boolean) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    dpr = Math.min(dragging ? 0.9 : Math.max(devicePixelRatio, 1.35), (dragging ? 780 : 1930) / w);
    const width = Math.round(w * dpr),
      height = Math.round(h * dpr);
    if (!surface || width !== canvas.width || height !== canvas.height) {
      base.width = canvas.width = width;
      base.height = canvas.height = height;
      surface = pen.createImageData(width, height);
    }
    render(surface, view, dpr);
    pen.putImageData(surface, 0, 0);
    for (let i = 0; i < size; i++) shown[i] = +visible(i);
    flow.length = 0;
    pen.lineCap = 'round';
    for (const i of channels) {
      const j = down[i];
      if (!shown[i] || !shown[j]) continue;
      flow.push(i);
      pen.lineWidth = radius(i) * dpr;
      pen.strokeStyle = area[i] > 480 ? '#81f4ed' : '#68dbffbf';
      pen.beginPath();
      pen.moveTo(x[i], y[i]);
      pen.lineTo(x[j], y[j]);
      pen.stroke();
    }
    north.style.transform = 'rotate(' + view.yaw + 'rad)';
    map.textContent = view.tilt === plan ? '3D view' : 'Top view';
    dirty = false;
  }
  function circle(i: number, r: number, ink: string) {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(x[i], y[i], r * dpr, 0, pi * 2);
    ctx.fill();
  }
  function draw(dt = 0, dragging = false) {
    elapsed += dt;
    if (dirty) rebuild(dragging);
    if (dirty) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(base, 0, 0);
    for (const i of flow) {
      const phase = (length[i] / 550 + elapsed * 0.39) % 1;
      if (phase < 0.092) circle(i, radius(i) * 0.83, '#defbff');
    }
    ctx.lineJoin = ctx.lineCap = 'round';
    for (const n of [1 - selected, selected]) {
      const start = starts[n];
      let fresh = true;
      ctx.beginPath();
      for (let i = start; i !== -1; i = down[i]) {
        if (!shown[i]) {
          fresh = true;
          continue;
        }
        if (fresh) ctx.moveTo(x[i], y[i]);
        else ctx.lineTo(x[i], y[i]);
        fresh = false;
      }
      ctx.strokeStyle = '#061331';
      ctx.lineWidth = dpr * (canvas.clientWidth < 600 ? 4 : 6);
      ctx.stroke();
      ctx.lineWidth *= 0.59;
      ctx.strokeStyle = colour[n];
      ctx.stroke();
      if (shown[start]) {
        circle(start, n === selected ? 7 : 5, '#081635');
        circle(start, n === selected ? 5 : 3, colour[n]);
      }
    }
    ctx.font = '800 ' + 13 * dpr + 'px Figtree,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const joined = outlet[starts[0]] === outlet[starts[1]];
    for (const n of joined ? [selected] : [1 - selected, selected]) {
      const i = outlet[starts[n]];
      if (!shown[i]) continue;
      const r = joined ? 16 : 11;
      circle(i, r + 2, '#091432');
      circle(i, r, colour[n]);
      ctx.fillStyle = '#091432';
      ctx.fillText(joined ? 'AB' : n ? 'B' : 'A', x[i], y[i] + 0.5 * dpr);
    }
  }
  function update() {
    buttons.forEach((b, j) => {
      b.setAttribute('aria-pressed', String(selected === j));
      b.querySelector('span')!.textContent = (length[starts[j]] / 1000).toFixed(2) + ' km';
    });
    report.textContent =
      'Drop ' +
      (selected ? 'B' : 'A') +
      ' starts at ' +
      z[starts[selected]] +
      ' metres. ' +
      (outlet[starts[0]] === outlet[starts[1]]
        ? 'The routes meet.'
        : 'The routes reach different outlets.');
    draw();
  }
  buttons.forEach(
    (b, j) =>
      (b.onclick = () => {
        selected = j;
        update();
        canvas.focus({ preventScroll: true });
      }),
  );
  function orient(yaw: number, tilt: number) {
    view.yaw = yaw % (pi * 2);
    view.tilt = clampTilt(tilt);
    dirty = true;
  }
  function turn(a: number, t = 0) {
    orient(view.yaw + a, view.tilt + t);
    draw();
  }
  root
    .querySelectorAll<HTMLButtonElement>('[data-turn]')
    .forEach((b) => (b.onclick = () => turn(Number(b.dataset.turn) * angleStep)));
  const previous = { ...initialView };
  map.onclick = () => {
    if (view.tilt === plan) orient(previous.yaw, previous.tilt);
    else {
      Object.assign(previous, view);
      orient(0, plan);
    }
    draw();
  };
  root.querySelector<HTMLButtonElement>('[data-reset]')!.onclick = () => {
    starts.splice(0, 2, ...ridge);
    selected = 1;
    orient(initialView.yaw, initialView.tilt);
    update();
  };
  let drag:
    { id: number; x: number; y: number; yaw: number; tilt: number; moved: boolean } | undefined;
  let pending = 0;
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ...view, moved: false };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    canvas.classList.add('turning');
    orient(
      drag.yaw + (dx * pi * 1.5) / canvas.clientWidth,
      drag.tilt + (e.pointerType === 'touch' ? 0 : (dy * 1.65) / canvas.clientHeight),
    );
    if (!pending)
      pending = requestAnimationFrame(() => {
        pending = 0;
        if (dirty) draw(0, true);
      });
  };
  function release(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const wasDrag = drag.moved;
    drag = undefined;
    canvas.classList.remove('turning');
    if (wasDrag) {
      cancelAnimationFrame(pending);
      pending = 0;
      dirty = true;
      draw();
    } else if (e.type === 'pointerup') {
      const box = canvas.getBoundingClientRect();
      const i = pick(
        ((e.clientX - box.left) * canvas.width) / box.width,
        ((e.clientY - box.top) * canvas.height) / box.height,
      );
      if (i >= 0) {
        starts[selected] = i;
        update();
      }
    }
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = release;
  canvas.onkeydown = (e) => {
    const directions: Record<string, number> = {
      ArrowUp: -cols,
      ArrowDown: cols,
      ArrowLeft: -1,
      ArrowRight: 1,
    };
    const d = directions[e.key];
    if (!d) return;
    e.preventDefault();
    if (e.shiftKey) {
      if (Math.abs(d) === 1) turn(d * angleStep);
      else turn(0, -Math.sign(d) * 0.14);
      return;
    }
    const i = starts[selected],
      n = i + d;
    if (n >= 0 && n < size && Math.abs((n % cols) - (i % cols)) <= 1) {
      starts[selected] = n;
      update();
    }
  };
  new ResizeObserver(() => {
    dirty = true;
    if (canvas.clientWidth) draw();
  }).observe(canvas);
  update();
  return clock(root, (dt) => {
    if (!drag?.moved) draw(dt);
  });
}
