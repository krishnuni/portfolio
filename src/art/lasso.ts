// The SVG is both the hit map and the only source of facet geometry.
// Draw directly from the original WebP so even small colour variations survive.
export function lasso(root: HTMLElement) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-part]')];
  const regions = [...root.querySelectorAll<SVGGElement>('[data-region]')];
  const image = root.querySelector('img')!;
  const canvas = root.querySelector('canvas')!,
    ctx = canvas.getContext('2d')!;
  let active = -1,
    frame = 0;
  function select(i: number) {
    cancelAnimationFrame(frame);
    active = active === i ? -1 : i;
    buttons.forEach((btn, j) => {
      btn.setAttribute('aria-pressed', String(active === j));
      regions[j].classList.toggle('chosen', active === j);
    });
    canvas.hidden = active < 0;
    if (active < 0) return;
    if (!image.complete) {
      image.addEventListener(
        'load',
        () => {
          if (active === i) enlarge(i);
        },
        { once: true },
      );
      return;
    }
    enlarge(i);
  }
  function enlarge(i: number) {
    const group = regions[i],
      box = group.getBBox();
    const cx = box.x + box.width / 2,
      cy = box.y + box.height / 2;
    const facets = [...group.querySelectorAll('polygon')].map((poly) => {
      const bounds = poly.getBBox();
      return {
        path: new Path2D('M' + poly.getAttribute('points') + 'Z'),
        dx: bounds.x + bounds.width / 2 - cx,
        dy: bounds.y + bounds.height / 2 - cy,
      };
    });
    const label = buttons[i].textContent!.trim();
    canvas.setAttribute(
      'aria-label',
      label + ' enlarged, separated into ' + facets.length + ' polygonal pieces',
    );
    const scale = 0.96 * Math.min(canvas.width / box.width, canvas.height / box.height);
    const start = performance.now();
    function paint(now: number) {
      const settled = document.documentElement.classList.contains('still') || root.hidden;
      const t = settled ? 1 : Math.min(1, (now - start) / 520);
      const spread = 0.235 * (1 - (1 - t) ** 3);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -cy);
      for (const facet of facets) {
        ctx.save();
        ctx.translate(facet.dx * spread, facet.dy * spread);
        ctx.translate(cx, cy);
        ctx.scale(0.8, 0.8);
        ctx.translate(-cx, -cy);
        ctx.clip(facet.path);
        ctx.drawImage(image, 0, 0, 1000, 1000);
        ctx.restore();
      }
      ctx.restore();
      if (t < 1) frame = requestAnimationFrame(paint);
    }
    paint(start);
  }
  buttons.forEach((btn, i) => {
    btn.onclick = () => select(i);
    regions[i].onclick = () => select(i);
  });
}
