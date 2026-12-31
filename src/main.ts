import { mountNeedle } from './needle.ts';
import { preview } from './voices.ts';
import { sketchbook } from './art/index.ts';
import { motion } from './motion.ts';
import { sampleTerrain, solve } from './lib/search.ts';
import type { Algorithm, Terrain, SearchResult } from './lib/search.ts';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const navigation = document.querySelector<HTMLElement>('#site-navigation');
function closeMenu() {
  menuButton?.setAttribute('aria-expanded', 'false');
  navigation?.classList.remove('is-open');
}
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation?.classList.toggle('is-open', open);
});
navigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});

// Announce copy only after the browser confirms it. The email link always works.
document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((button) => {
  button.hidden = !navigator.clipboard;
  button.addEventListener('click', async () => {
    const status = document.querySelector<HTMLElement>('[data-copy-status]');
    try {
      await navigator.clipboard.writeText('vaikrish8@gmail.com');
      button.textContent = 'Email copied';
      if (status) status.textContent = 'Email address copied to clipboard.';
    } catch {
      if (status) status.textContent = 'Please use the email link or select vaikrish8@gmail.com.';
    }
  });
});

document.addEventListener('click', (event) => {
  if (event.target instanceof Element && !event.target.closest('.site-header')) closeMenu();
});
navigation?.addEventListener('focusout', (event) => {
  const target = event.relatedTarget;
  if (target instanceof Node && !navigation.contains(target) && target !== menuButton) closeMenu();
});
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-section-link]')];
if (links.length) {
  const sections = links.map((link) => document.getElementById(link.hash.slice(1))!);
  let pending = false;
  function highlight() {
    pending = false;
    const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const current = end
      ? sections.length - 1
      : sections.reduce(
          (last, section, i) =>
            section.getBoundingClientRect().top <= innerHeight * 0.35 ? i : last,
          -1,
        );
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  const queue = () => {
    if (!pending) requestAnimationFrame(highlight);
    pending = true;
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  highlight();
}

document.querySelectorAll<HTMLElement>('[data-needle]').forEach(mountNeedle);
document.querySelectorAll<HTMLElement>('#hush').forEach(preview);
document.querySelectorAll<HTMLElement>('[data-sketchbook]').forEach(sketchbook);

// A lightweight reading interaction; this is a portfolio excerpt, not Hush's engine.
document.querySelectorAll<HTMLElement>('[data-reading-study]').forEach((root) => {
  const range = root.querySelector<HTMLInputElement>('input[type=range]')!;
  const output = root.querySelector<HTMLOutputElement>('output')!;
  range.addEventListener('input', () => {
    root.style.setProperty('--reading-size', `${range.value}px`);
    output.value = range.value + ' px';
  });
  root.querySelectorAll<HTMLButtonElement>('[data-reading-theme]').forEach((b) =>
    b.addEventListener('click', () => {
      const dark = b.dataset.readingTheme === 'night';
      root.classList.toggle('reading-night', dark);
      root
        .querySelectorAll<HTMLButtonElement>('[data-reading-theme]')
        .forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }),
  );
});

function mountSearchStudy(root: HTMLElement) {
  let terrain: Terrain = sampleTerrain(),
    result: SearchResult | null = null,
    cursor = 0,
    playing = false,
    timer = 0,
    focused = terrain.start;
  const grid = root.querySelector<HTMLElement>('[data-search-grid]')!;
  const select = root.querySelector<HTMLSelectElement>('[data-search-algorithm]')!;
  const run = root.querySelector<HTMLButtonElement>('[data-search-run]')!;
  const progress = root.querySelector<HTMLInputElement>('[data-search-progress]')!;
  const status = root.querySelector<HTMLElement>('[data-search-status]')!;
  const expanded = root.querySelector<HTMLElement>('[data-search-visited]')!;
  const cost = root.querySelector<HTMLElement>('[data-search-cost]')!;
  const moves = root.querySelector<HTMLElement>('[data-search-moves]')!;
  const cells: HTMLButtonElement[] = [];
  const edit = root.querySelector<HTMLButtonElement>('[data-edit]')!;
  const caption = document.querySelector('[data-comparison]')!;
  const scores = [...root.querySelectorAll<HTMLButtonElement>('[data-route]')];
  const overlay = root.querySelector<SVGSVGElement>('.route-ink')!;
  function compare() {
    const [a, b] = scores.map((btn) => {
      const r = solve(terrain, btn.dataset.route as Algorithm);
      const [moves, cost] = btn.querySelectorAll('span');
      moves.textContent = r.found ? r.moves + ' moves' : 'No route';
      cost.textContent = r.found ? 'Cost ' + r.cost : '';
      return r;
    });
    const more = a.moves - b.moves,
      saved = b.cost - a.cost;
    caption.textContent = !a.found
      ? 'No route. Try opening a gap in the wall.'
      : !saved
        ? 'Both routes cost ' + a.cost + ' units.'
        : more > 0
          ? `A* takes ${more} extra move${more === 1 ? '' : 's'} and saves ${saved} cost unit${saved === 1 ? '' : 's'}.`
          : `Same number of moves. A* saves ${saved} cost unit${saved === 1 ? '' : 's'}.`;
  }
  function plot(path: number[]) {
    overlay.replaceChildren();
    if (!path.length) return;
    const pts = path.map((i) => [
      100 * (i % terrain.width) + 50,
      100 * Math.floor(i / terrain.width) + 50,
    ]);
    const svg = (tag: string, attrs: Record<string, string | number>) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [k, val] of Object.entries(attrs)) el.setAttribute(k, String(val));
      overlay.append(el);
    };
    svg('polyline', {
      points: pts.map((x) => x.join(',')).join(' '),
      stroke: 'currentColor',
      'stroke-width': 36,
      fill: 'none',
      'stroke-linejoin': 'round',
    });
    pts.forEach(([cx, cy], i) => {
      if (!i || i === path.length - 1) return;
      const bend = path[i - 1] + path[i + 1] !== 2 * path[i];
      if (bend) {
        svg('circle', { cx, cy, r: 25, fill: 'currentColor' });
        svg('circle', { cx, cy, r: 9, fill: '#132f23' });
      }
    });
  }
  edit.onclick = () => {
    const editing = edit.getAttribute('aria-pressed') !== 'true';
    edit.setAttribute('aria-pressed', String(editing));
    edit.textContent = editing ? 'Done editing' : 'Edit terrain';
    root.classList.toggle('editing', editing);
    if (editing) stop();
    draw();
  };
  scores.forEach(
    (b) =>
      (b.onclick = () => {
        const algorithm = b.dataset.route!;
        if (select.value === algorithm) {
          run.click();
          return;
        }
        stop();
        select.value = algorithm;
        compute();
        cursor = result!.visited.length;
        draw();
      }),
  );
  compare();
  function stop() {
    playing = false;
    clearTimeout(timer);
  }
  function draw() {
    const seen = new Set(result?.visited.slice(0, cursor) ?? []),
      complete = !!result && cursor === result.visited.length;
    const label = playing
      ? 'Pause search'
      : cursor > 0 && !complete
        ? 'Continue search'
        : 'Run search';
    if (run.textContent !== label) run.textContent = label;
    run.setAttribute('aria-pressed', String(playing));
    scores.forEach((b) => {
      const active = b.dataset.route === select.value;
      b.setAttribute('aria-pressed', String(active));
      b.lastElementChild!.textContent = active ? (complete ? 'Replay search' : label) : 'Show path';
    });
    plot(complete ? result!.path : []);
    const path = new Set(complete ? result?.path : []),
      walls = new Set(terrain.walls);
    cells.forEach((b, id) => {
      b.className = 'search-cell';
      if (walls.has(id)) b.classList.add('is-wall');
      else if (path.has(id)) {
        b.classList.add('is-path');
        b.style.setProperty('--hop', String(result!.path.indexOf(id)));
      } else if (seen.has(id)) b.classList.add('is-visited');
      else if (terrain.costs[id] > 1) b.classList.add('is-weighted');
      if (id === terrain.start) b.classList.add('is-start');
      if (id === terrain.goal) b.classList.add('is-goal');
      b.textContent =
        id === terrain.start
          ? 'S'
          : id === terrain.goal
            ? 'G'
            : !walls.has(id) && terrain.costs[id] > 1
              ? String(terrain.costs[id])
              : '';
      const type =
        id === terrain.start
          ? 'start'
          : id === terrain.goal
            ? 'goal'
            : walls.has(id)
              ? 'wall'
              : path.has(id)
                ? `route, cost ${terrain.costs[id]}`
                : seen.has(id)
                  ? `explored, cost ${terrain.costs[id]}`
                  : `cost ${terrain.costs[id]}`;
      b.setAttribute(
        'aria-label',
        `Row ${Math.floor(id / terrain.width) + 1}, column ${(id % terrain.width) + 1}: ${type}`,
      );
      b.tabIndex = id === focused ? 0 : -1;
    });
    expanded.textContent = String(cursor);
    cost.textContent = complete && result?.found ? String(result.cost) : '—';
    moves.textContent = complete && result?.found ? String(result.moves) : '—';
    progress.max = String(result?.visited.length || 1);
    progress.value = String(cursor);
    progress.disabled = !result;
    if (!complete && result && !playing) status.textContent = 'Reviewing search history.';
    if (complete)
      status.textContent = result?.found
        ? select.value === 'bfs'
          ? 'Breadth-first search minimises moves. Try A* to compare the cost.'
          : 'A* and Dijkstra minimise cost. Breadth-first search minimises moves.'
        : 'No route. Remove a wall or reset the terrain.';
    root.dataset.searchState = complete ? 'complete' : playing ? 'running' : 'idle';
  }
  function compute() {
    result = solve(terrain, select.value as Algorithm);
    cursor = 0;
  }
  function step() {
    if (!result) compute();
    cursor = Math.min(cursor + 1, result!.visited.length);
    draw();
  }
  function tick() {
    if (!playing || !result) return;
    cursor = Math.min(cursor + (reduced.matches ? 8 : 3), result.visited.length);
    draw();
    if (cursor === result.visited.length) {
      stop();
      return;
    }
    timer = window.setTimeout(tick, reduced.matches ? 90 : 32);
  }
  for (let y = 0; y < terrain.height; y++) {
    const row = document.createElement('div');
    row.setAttribute('role', 'row');
    row.className = 'search-row';
    for (let x = 0; x < terrain.width; x++) {
      const id = y * terrain.width + x,
        b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'gridcell');
      b.dataset.cell = String(id);
      b.addEventListener('click', () => {
        focused = id;
        if (!root.classList.contains('editing') || id === terrain.start || id === terrain.goal) {
          draw();
          return;
        }
        stop();
        result = null;
        cursor = 0;
        terrain.walls = terrain.walls.includes(id)
          ? terrain.walls.filter((n) => n !== id)
          : [...terrain.walls, id];
        compare();
        compute();
        cursor = result!.visited.length;
        draw();
      });
      row.append(b);
      cells.push(b);
    }
    grid.append(row);
  }
  grid.addEventListener('keydown', (e) => {
    const key = e.key;
    let next = focused;
    const x = focused % terrain.width,
      y = Math.floor(focused / terrain.width);
    if (key === 'ArrowRight' && x < terrain.width - 1) next++;
    else if (key === 'ArrowLeft' && x > 0) next--;
    else if (key === 'ArrowDown' && y < terrain.height - 1) next += terrain.width;
    else if (key === 'ArrowUp' && y > 0) next -= terrain.width;
    else return;
    e.preventDefault();
    focused = next;
    draw();
    cells[next].focus();
  });
  run.addEventListener('click', () => {
    if (playing) {
      stop();
      draw();
      return;
    }
    if (!result || cursor === result.visited.length) compute();
    playing = true;
    status.textContent = 'Exploring the terrain.';
    tick();
  });
  root.querySelector('[data-search-step]')?.addEventListener('click', () => {
    stop();
    if (result && cursor === result.visited.length) compute();
    step();
  });
  root.querySelector('[data-search-reset]')?.addEventListener('click', () => {
    stop();
    terrain = sampleTerrain();
    result = null;
    cursor = 0;
    compare();
    compute();
    cursor = result!.visited.length;
    draw();
  });
  root.querySelector('[data-search-finish]')?.addEventListener('click', () => {
    stop();
    if (!result) compute();
    cursor = result!.visited.length;
    draw();
  });
  select.addEventListener('change', () => {
    stop();
    result = null;
    cursor = 0;
    compute();
    cursor = result!.visited.length;
    draw();
  });
  progress.addEventListener('input', () => {
    stop();
    cursor = Number(progress.value);
    draw();
  });
  function pauseSearch() {
    if (!playing) return;
    stop();
    draw();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pauseSearch();
    }).observe(root);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseSearch();
  });
  // Show a real route before the reader edits or replays the example.
  compute();
  cursor = result!.visited.length;
  draw();
}
document.querySelectorAll<HTMLElement>('[data-search-study]').forEach(mountSearchStudy);

const play = document.querySelector<HTMLButtonElement>('[data-motion]');
if (play && 'IntersectionObserver' in window && 'ResizeObserver' in window) motion(play);

// Leave the static rendering in place until the compact interactive study is in view.
const fold = document.querySelector<HTMLElement>('[data-fold]');
if (fold && 'IntersectionObserver' in window && 'ResizeObserver' in window) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import('./fold.ts')
        .then(({ mount }) => mount(fold))
        .catch(() => fold.classList.remove('fold-ready'));
    },
    { rootMargin: '500px' },
  );
  observer.observe(fold);
}
