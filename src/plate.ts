import { orbitPhase, projectOrbit } from './lib/orbit.ts';

export function mountPlate(root: HTMLElement) {
  const svg = root.querySelector<SVGSVGElement>('[data-orbit]')!;
  const control = root.querySelector<HTMLInputElement>('[data-phase]')!;
  const play = root.querySelector<HTMLButtonElement>('[data-play]')!;
  const front = root.querySelector<SVGGElement>('[data-near]')!;
  const back = root.querySelector<SVGGElement>('[data-far]')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let moving = !reduced.matches;
  let visible = true;
  let angle = 0;
  let previous = 0;
  let frame = 0;

  function draw() {
    const { x, y, near } = projectOrbit(angle);
    (near ? front : back).setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    front.setAttribute('visibility', near ? 'visible' : 'hidden');
    back.setAttribute('visibility', near ? 'hidden' : 'visible');
    control.value = String(Math.round(angle));
  }

  function tick(now: number) {
    if (previous) angle = (angle + Math.min(now - previous, 100) / 100) % 360;
    previous = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    play.setAttribute('aria-pressed', String(moving));
    play.setAttribute('aria-label', moving ? 'Pause orbit' : 'Play orbit');
    if (moving && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function seek(value: number) {
    if (moving) {
      moving = false;
      sync();
    }
    angle = value;
    draw();
  }

  function drag(event: PointerEvent) {
    if (!svg.hasPointerCapture(event.pointerId)) return;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    seek(orbitPhase(x, y));
  }

  svg.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    svg.setPointerCapture(event.pointerId);
    drag(event);
  });
  svg.addEventListener('pointermove', drag);
  control.addEventListener('input', () => seek(control.valueAsNumber));
  play.addEventListener('click', () => {
    moving = !moving;
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', () => {
    if (reduced.matches) seek(angle);
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(root);
  }
  root.querySelector<HTMLElement>('.orbit-controls')!.hidden = false;
  draw();
  sync();
}
