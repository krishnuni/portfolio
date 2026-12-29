import './gallery.css';

export type Study = { visible: (active: boolean) => void; motion?: (enabled: boolean) => void };
const loaders = [
  () => import('./watershed.ts'),
  () => import('./traffic.ts'),
  () => import('./bulb.ts'),
];

export function sketchbook(root: HTMLElement) {
  const pages = [...root.querySelectorAll<HTMLElement>('[data-art]')];
  const switches = [...root.querySelectorAll<HTMLButtonElement>('[data-choice]')];
  const parts = [...root.querySelectorAll<HTMLButtonElement>('[data-part]')];
  const overlays = root.querySelectorAll('.overlay g');
  parts.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        const opening = btn.getAttribute('aria-pressed') === 'false';
        parts.forEach((other, j) => {
          other.setAttribute('aria-pressed', String(opening && i === j));
          overlays[j].classList.toggle('chosen', opening && i === j);
        });
      }),
  );
  const studies = new Map<number, Study>();
  const loading = new Set<number>();
  let active = 0,
    inView = false;
  function sync() {
    studies.forEach((piece, i) => piece.visible(inView && !document.hidden && active === i));
  }
  async function select(i: number) {
    active = i;
    pages.forEach((p, j) => {
      p.hidden = i !== j;
      switches[j].setAttribute('aria-pressed', String(i === j));
    });
    root.dataset.display = pages[i].dataset.art;
    sync();
    if (!i || studies.has(i) || loading.has(i)) return;
    loading.add(i);
    const panel = pages[i];
    try {
      const module = await loaders[i - 1]();
      const study: Study = module.mount(panel);
      studies.set(i, study);
      study.motion?.(!document.documentElement.classList.contains('still'));
      panel.dataset.ready = 'true';
      sync();
    } catch {
      panel.querySelector('canvas')?.setAttribute('aria-label', 'Artwork unavailable');
      panel.querySelector('.art-keys')?.setAttribute('hidden', '');
      panel.insertAdjacentHTML(
        'beforeend',
        '<p>Couldn’t load this piece. Reload the page to try again.</p>',
      );
    } finally {
      loading.delete(i);
    }
  }
  switches.forEach((btn, i) => (btn.onclick = () => void select(i)));
  document.addEventListener('motionchange', () =>
    studies.forEach((s) => s.motion?.(!document.documentElement.classList.contains('still'))),
  );
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(root);
  document.addEventListener('visibilitychange', sync);
}

// One animation loop per mounted study. Its clock stops between views.
export function clock(root: HTMLElement, paint: (elapsed: number) => void): Study {
  const toggle = root.querySelector<HTMLButtonElement>('[data-animate]')!;
  let shown = false,
    play = false,
    id = 0,
    prev = 0;
  function frame(t: number) {
    if (!prev || t - prev >= 1000 / 32) {
      paint(prev ? Math.min((t - prev) / 1000, 0.09) : 0);
      prev = t;
    }
    id = requestAnimationFrame(frame);
  }
  function sync() {
    cancelAnimationFrame(id);
    prev = 0;
    toggle.textContent = play ? 'Pause' : 'Play';
    if (shown && play) id = requestAnimationFrame(frame);
    else if (shown) paint(0);
  }
  toggle.onclick = () => {
    play = !play;
    sync();
  };
  return {
    visible(v) {
      shown = v;
      sync();
    },
    motion(v) {
      play = v;
      sync();
    },
  };
}
