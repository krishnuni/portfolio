import { strands, strand } from './lib/ribbon.ts';
import { l1, moon, transfer } from './lib/transfer.ts';

// Cache the trails at screen resolution. Only the moving samples need to be
// composited each frame. The rotating frame is tilted to fit the passage.
async function crossing(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const still = document.createElement('canvas');
  const lines = still.getContext('2d')!;
  // Yield between batches so the integrator never monopolises a scroll.
  const paths: ReturnType<typeof transfer>[] = [];
  let started = performance.now();
  for (let i = 0; i < 33; i++) {
    const y = -0.027 + (0.054 * i) / 32;
    paths.push([...transfer(y, -1).reverse().slice(0, -1), ...transfer(y, 1)]);
    if (performance.now() - started >= 4) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      started = performance.now();
    }
  }
  const dot = (x: number, y: number, r: number, colour: string, layer = ctx) => {
    layer.fillStyle = colour;
    layer.beginPath();
    layer.arc(x, y, r, 0, Math.PI * 2);
    layer.fill();
  };
  const project = (x: number, y: number) => {
    const k = canvas.width,
      a = 0.48;
    return [
      k * (0.715 + Math.cos(a) * (x - l1) + Math.sin(a) * y),
      canvas.height * (canvas.clientWidth <= 740 ? 0.249 : 0.41) +
        k * (Math.sin(a) * (x - l1) - Math.cos(a) * y),
    ];
  };
  const root = canvas.closest('figure')!;
  const follow = root.querySelector<HTMLButtonElement>('[data-follow]')!;
  const all = root.querySelector<HTMLButtonElement>('[data-all]')!;
  const slider = root.querySelector<HTMLInputElement>('input')!;
  const picker = root.querySelector('select')!;
  let chosen = paths[12];
  picker.selectedIndex = 12;
  picker.onchange = () => {
    chosen = paths[picker.selectedIndex];
    resize();
  };
  const zoom = 3.6;
  const detailTop = 0.56;
  let time = 0,
    following = false;
  function setMode(value: boolean) {
    following = value;
    slider.parentElement!.hidden = picker.hidden = !value;
    follow.setAttribute('aria-pressed', String(value));
    all.setAttribute('aria-pressed', String(!value));
    resize();
  }
  follow.onclick = () => setMode(true);
  all.onclick = () => setMode(false);
  slider.oninput = () => paint(time);
  function seek(e: PointerEvent, pick = false) {
    const box = canvas.getBoundingClientRect();
    let px = ((e.clientX - box.left) * canvas.width) / box.width,
      py = ((e.clientY - box.top) * canvas.height) / box.height;
    if (canvas.clientWidth <= 740 && py > canvas.height * detailTop) {
      px = (px - canvas.width * 0.5) / zoom + canvas.width * 0.715;
      py = (py - canvas.height * 0.8) / zoom + canvas.height * 0.249;
    }
    let best = Infinity,
      index = 0;
    let closest = chosen;
    for (const path of pick ? paths : [chosen]) {
      path.forEach(([x, y], i) => {
        const [u, v] = project(x, y);
        const distance = (u - px) ** 2 + (v - py) ** 2;
        if (distance < best) {
          index = i;
          best = distance;
          closest = path;
        }
      });
    }
    if (pick) {
      chosen = closest;
      picker.selectedIndex = paths.indexOf(chosen);
      setMode(true);
    }
    slider.value = String((1000 * index) / (chosen.length - 1));
    paint(time);
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    seek(e, !following);
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) seek(e);
  };
  // Project the detail from the same data, keeping the strokes crisp at both scales.
  function magnify(layer: CanvasRenderingContext2D) {
    const { width: w, height: h } = canvas;
    layer.beginPath();
    layer.rect(0, h * detailTop, w, h * (1 - detailTop));
    layer.clip();
    layer.translate(w * 0.5, h * 0.8);
    layer.scale(zoom, zoom);
    layer.translate(-w * 0.715, -h * 0.249);
  }
  function marker(x: number, y: number, radius: number, colour: string) {
    dot(x, y, radius, colour);
    if (canvas.clientWidth > 740) return;
    ctx.save();
    magnify(ctx);
    dot(x, y, (radius * 1.45) / zoom, colour);
    ctx.restore();
  }
  function paint(now: number) {
    time = now;
    const unit = Math.max(1, canvas.width / 1250);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(still, 0, 0);
    if (following) {
      const [x, y] = chosen[Math.round((+slider.value / 1000) * (chosen.length - 1))];
      const [a, b] = project(x, y);
      marker(a, b, 5 * unit, '#fff');
      return;
    }
    for (let i = 0; i < paths.length; i += 4) {
      const path = paths[i];
      const u = (now * 45 + 228 + i * 87) % (path.length - 1);
      const j = Math.floor(u),
        t = u - j;
      const [x, y] = project(
        path[j][0] * (1 - t) + path[j + 1][0] * t,
        path[j][1] * (1 - t) + path[j + 1][1] * t,
      );
      marker(x, y, 3.3 * unit, i % 8 === 0 ? '#aaa6ff' : '#e5e9ff');
    }
  }
  function resize() {
    const dpr = Math.min(2, devicePixelRatio);
    canvas.width = still.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = still.height = Math.round(canvas.clientHeight * dpr);
    const unit = Math.max(1, canvas.width / 1250);
    const strokes = paths.map((path) => {
      const stroke = new Path2D();
      for (const [x, y] of path) {
        const [a, b] = project(x, y);
        stroke.lineTo(a, b);
      }
      return stroke;
    });
    function drawLines(scale: number) {
      const pen = unit / scale;
      strokes.forEach((stroke, i) => {
        if (following && paths[i] === chosen) return;
        lines.strokeStyle = following ? '#7971a87a' : i < 16 ? '#9791f7aa' : '#aabef4b0';
        lines.lineWidth = pen * 0.95;
        lines.stroke(stroke);
      });
      if (following) {
        lines.strokeStyle = '#fff';
        lines.lineWidth = pen * 2.2;
        lines.stroke(strokes[picker.selectedIndex]);
      }
    }
    drawLines(1);
    const [x, y] = project(moon, 0);
    dot(x, y, 8 * unit, '#d9dbef', lines);
    const [a, b] = project(l1, 0);
    dot(a, b, 3.8 * unit, '#ff795f', lines);
    if (canvas.clientWidth <= 740) {
      lines.save();
      magnify(lines);
      drawLines(zoom / 1.35);
      dot(a, b, (5.5 * unit) / zoom, '#ff795f', lines);
      lines.restore();
    }
    lines.fillStyle = '#f6f6fc';
    lines.font = `${Math.max(11 * dpr, 15 * unit)}px Figtree,sans-serif`;
    lines.fillText('L1', a - 9 * unit, Math.max(15 * dpr, b - 49 * unit));
    paint(time);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  return paint;
}

export function motion(button: HTMLButtonElement) {
  const print = document.querySelector<SVGSVGElement>('.print')!;
  const paths = Array.from(print.querySelectorAll<SVGPathElement>('#current path'));
  const bead = print.querySelector<SVGCircleElement>('.bead')!;
  const behind = print.querySelector<SVGCircleElement>('.behind')!;
  const satellite = print.querySelector<SVGGElement>('.moon')!;
  const fan = document.querySelector<SVGSVGElement>('.fan')!;
  const study = document.querySelector<HTMLElement>('[data-crossing]')!;
  const canvas = study.querySelector('canvas')!;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set<Element>();
  let paused = reducedMotion.matches;
  let rerender: ((time: number) => void) | undefined;
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    vx = 0,
    vy = 0;
  let frame = 0,
    last = 0,
    time = 0,
    previous = -1;
  button.hidden = false;
  if (canvas.getContext('2d')) {
    study.hidden = false;
    const warmup = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        warmup.disconnect();
        crossing(canvas)
          .then((render) => {
            rerender = render;
            canvas.dataset.ready = 'true';
          })
          .catch(() => {
            study.hidden = true;
          });
      },
      { rootMargin: '480px 0px' },
    );
    warmup.observe(study);
  }
  print.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const bounds = print.getBoundingClientRect();
    tx = ((e.clientX - bounds.left) / bounds.width) * 2 - 1;
    ty = ((e.clientY - bounds.top) / bounds.height) * 2 - 1;
  });
  print.addEventListener('pointerleave', () => {
    tx = ty = 0;
  });
  const poster = (t: number) => {
    const a = 0.52 + t * 0.34;
    const near = Math.sin(a) >= 0;
    const marker = near ? bead : behind;
    marker.setAttribute('cx', String(310 * Math.cos(a)));
    marker.setAttribute('cy', String(85 * Math.sin(a)));
    marker.style.visibility = 'visible';
    (near ? behind : bead).style.visibility = 'hidden';
    satellite.setAttribute('transform', `translate(${x * 27},${y * 16 + 5 * Math.sin(t * 0.57)})`);
    if (t - previous > 1 / 32 || !t) {
      paths.forEach((p, i) => p.setAttribute('d', strand(i / (strands - 1), t, x, y)));
      previous = t;
    }
  };
  function tick(ms: number) {
    const dt = last ? Math.min((ms - last) / 1000, 0.04) : 0;
    last = ms;
    time += dt;
    if (visible.has(print)) {
      const loss = Math.exp(-13 * dt);
      vx = (vx + (tx - x) * 146 * dt) * loss;
      vy = (vy + (ty - y) * 146 * dt) * loss;
      x += vx * dt;
      y += vy * dt;
      poster(time);
    }
    if (visible.has(fan)) {
      const ratio = Math.max(0, Math.min(1, 1 - fan.getBoundingClientRect().top / innerHeight));
      fan.style.setProperty(
        '--opening',
        `${(4.3 + 3.8 * ratio + 0.3 * Math.sin(time * 1.8)).toFixed(2)}deg`,
      );
    }
    if (
      visible.has(study) &&
      study.querySelector('[data-all]')?.getAttribute('aria-pressed') === 'true'
    )
      rerender?.(time);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    button.setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion');
    button.title = paused ? 'Play motion' : 'Pause motion';
    button.classList.toggle('is-paused', paused);
    document.documentElement.classList.toggle('still', paused);
    if (document.documentElement.dataset.paused !== String(paused)) {
      document.documentElement.dataset.paused = String(paused);
      document.dispatchEvent(new Event('motionchange'));
    }
    cancelAnimationFrame(frame);
    last = 0;
    if (!paused && !document.hidden && visible.size) frame = requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        visible.add(entry.target);
      } else visible.delete(entry.target);
    }
    sync();
  });
  [print, fan, study].forEach((el) => observer.observe(el));
  button.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  reducedMotion.addEventListener('change', () => {
    paused = reducedMotion.matches;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  sync();
}
