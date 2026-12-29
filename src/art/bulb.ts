import { camera, duration, perth, type Facing, type Star } from '../lib/sky.ts';
import type { Study } from './index.ts';
import { trails } from './trails.ts';

export function mount(root: HTMLElement): Study {
  const canvas = root.querySelector('canvas')!;
  const { render, pick } = trails(canvas);
  const shutter = root.querySelector<HTMLButtonElement>('[data-shutter]')!;
  const label = shutter.querySelector('span')!;
  const trace = root.querySelector<HTMLButtonElement>('[data-star]')!;
  const presets = root.querySelectorAll<HTMLButtonElement>('[data-time]');
  const output = root.querySelector('output')!;
  const slider = root.querySelector('input')!;
  const views = root.querySelectorAll<HTMLButtonElement>('[data-facing]');
  const help = root.querySelector<HTMLElement>('[data-sky-help]')!;
  const offscreen = root.querySelector<HTMLElement>('[data-offscreen]')!;
  const retrace = root.querySelector<HTMLButtonElement>('[data-retrace]')!;
  const degrees = root.querySelector<HTMLElement>('[data-degrees]')!;
  const explanation = root.querySelector<HTMLElement>('[data-pole]')!;
  const progress = root.querySelector<HTMLElement>('.bulb-progress')!;
  const selector = root.closest('[data-sketchbook]')?.querySelector('[data-controls-bulb]');
  const header = document.querySelector('.site-header');

  let time = duration,
    view = camera(perth);
  let chosen: Star | undefined;
  let playing = false,
    started = false,
    visible = false;
  let animation = 0,
    redraw = 0,
    origin = 0,
    last = -1;

  function describe() {
    const { latitude, facing } = view;
    const direction = latitude > 0 ? 'north' : 'south',
      altitude = Math.abs(latitude);
    const home = latitude === perth;
    const value = altitude + '°' + (latitude === 0 ? '' : latitude > 0 ? ' N' : ' S');
    degrees.textContent = value;
    slider.setAttribute(
      'aria-valuetext',
      latitude === 0
        ? 'Equator, 0 degrees'
        : altitude + ' degrees ' + direction + (home ? ', Perth' : ''),
    );
    views.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.facing === facing)));
    const angle = facing === 'up' ? 'straight up' : facing + ', 20° above the horizon';
    canvas.setAttribute('aria-label', 'Simulated star trails at ' + value + ', looking ' + angle);
    if (latitude === 0) {
      explanation.textContent =
        'At the equator both celestial poles sit on the horizon, one due north and one due south.';
      return;
    }
    const where = home ? 'In Perth' : 'At ' + value;
    const position =
      altitude === 90 ? 'is directly overhead' : 'sits ' + altitude + '° above the horizon';
    explanation.textContent =
      where +
      ' the ' +
      direction +
      ' celestial pole ' +
      position +
      '. The stars appear to turn ' +
      (latitude > 0 ? 'anticlockwise' : 'clockwise') +
      ' around it.';
  }
  function draw() {
    const lost = !render(time, view, chosen);
    if (help.hidden !== lost) {
      if (!lost && document.activeElement === retrace) trace.focus({ preventScroll: true });
      help.hidden = lost;
      offscreen.hidden = !lost;
    }
    const m = Math.floor(time);
    if (last !== m) {
      last = m;
      output.value = Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min';
    }
    progress.style.transform = 'scaleX(' + time / duration + ')';
  }
  function controls() {
    shutter.classList.toggle('playing', playing);
    label.textContent = playing
      ? 'Pause exposure'
      : !started
        ? 'Play exposure'
        : time >= duration
          ? 'Replay exposure'
          : 'Resume exposure';
    presets.forEach((b) =>
      b.setAttribute('aria-pressed', String(!playing && Number(b.dataset.time) === time)),
    );
  }
  function pause() {
    playing = false;
    cancelAnimationFrame(animation);
    controls();
  }
  function step(now: number) {
    if (!playing) return;
    time = Math.min(duration, Math.max(time, (now - origin) * 0.03));
    draw();
    if (time === duration) pause();
    else animation = requestAnimationFrame(step);
  }
  function play() {
    if (time >= duration) time = 0;
    playing = started = true;
    origin = performance.now() - time / 0.03;
    controls();
    draw();
    animation = requestAnimationFrame(step);
  }
  function toggle() {
    if (playing) pause();
    else play();
  }
  // A tap leaves the exposure running. A sustained press behaves like a
  // camera release and freezes the result as soon as the finger lifts.
  let pointer: number | undefined,
    pressedAt = 0;
  shutter.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = undefined;
    if (playing) return;
    pointer = e.pointerId;
    shutter.setPointerCapture(pointer);
    pressedAt = performance.now();
    play();
  };
  shutter.onpointerup = (e) => {
    if (pointer !== e.pointerId) return;
    if (performance.now() - pressedAt >= 400) pause();
  };
  shutter.onpointercancel = () => {
    if (pointer !== undefined) pause();
    pointer = undefined;
  };
  shutter.onclick = (e) => {
    if (pointer === undefined || e.detail === 0) toggle();
    pointer = undefined;
  };
  canvas.onclick = toggle;
  trace.onclick = () => {
    chosen = chosen ? undefined : pick(view);
    trace.setAttribute('aria-pressed', String(!!chosen));
    draw();
  };
  retrace.onclick = () => {
    chosen = pick(view);
    draw();
  };
  presets.forEach(
    (b) =>
      (b.onclick = () => {
        time = Number(b.dataset.time);
        started = time < duration;
        pause();
        draw();
      }),
  );
  function move(facing: Facing) {
    view = camera(slider.valueAsNumber, facing);
    describe();
    // Coalesce a burst of range events into a single re-projection.
    if (!playing && !redraw)
      redraw = requestAnimationFrame(() => {
        redraw = 0;
        draw();
      });
  }
  slider.oninput = () => move(view.facing);
  views.forEach((b) => (b.onclick = () => move(b.dataset.facing as Facing)));
  root.querySelector<HTMLButtonElement>('[data-perth]')!.onclick = () => {
    slider.valueAsNumber = perth;
    move(view.facing);
    slider.focus({ preventScroll: true });
  };

  let spaceDown = false;
  function key(e: KeyboardEvent) {
    if (e.code !== 'Space' && e.key !== ' ') return;
    if (e.defaultPrevented || e.isComposing || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey)
      return;
    if (e.repeat) {
      if (spaceDown) e.preventDefault();
      return;
    }
    // Leave all other buttons, fields, links and the rest of the page alone.
    const target = e.target;
    if (
      target !== document.body &&
      target !== document.documentElement &&
      target !== selector &&
      target !== shutter &&
      target !== slider
    )
      return;
    const rect = canvas.getBoundingClientRect();
    const top = header?.getBoundingClientRect().bottom ?? 0;
    if (root.hidden || shutter.getBoundingClientRect().top >= innerHeight || rect.bottom <= top)
      return;
    e.preventDefault();
    spaceDown = true;
    toggle();
  }
  function keyUp(e: KeyboardEvent) {
    if (spaceDown && (e.code === 'Space' || e.key === ' ')) {
      e.preventDefault();
      spaceDown = false;
    }
  }
  function stop() {
    pointer = undefined;
    spaceDown = false;
    if (playing) pause();
  }
  describe();
  controls();
  draw();
  return {
    visible(show) {
      if (show === visible) return;
      visible = show;
      if (show) {
        document.addEventListener('keydown', key);
        document.addEventListener('keyup', keyUp);
        window.addEventListener('blur', stop);
      } else {
        document.removeEventListener('keydown', key);
        document.removeEventListener('keyup', keyUp);
        window.removeEventListener('blur', stop);
        stop();
      }
    },
    motion(enabled) {
      if (!enabled) stop();
    },
  };
}
