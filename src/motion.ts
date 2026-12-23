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
    const y = -.027 + .054 * i / 32;
    paths.push([...transfer(y, -1).reverse().slice(0, -1), ...transfer(y, 1)]);
    if (performance.now() - started >= 4) {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      started = performance.now();
    }
  }
  const dot = (x:number, y:number, r:number, colour:string, layer=ctx) => {
    layer.fillStyle = colour;
    layer.beginPath();
    layer.arc(x,y,r,0,Math.PI*2);
    layer.fill();
  };
  const project = (x: number, y: number) => {
    const k = canvas.width, a = .48;
    return [
      k*(.715+Math.cos(a)*(x-l1)+Math.sin(a)*y),
      canvas.height*.41 + k*(Math.sin(a)*(x-l1)-Math.cos(a)*y)
    ];
  };
  let time = 0;
  function paint(now:number) {
    time = now;
    const unit = Math.max(1,canvas.width/1250);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(still,0,0);
    for (let i=0; i<paths.length; i+=4) {
      const path=paths[i];
      const u=(now*45+228+i*87)%(path.length-1);
      const j=Math.floor(u), t=u-j;
      const [x,y] = project(
        path[j][0]*(1-t) + path[j+1][0]*t,
        path[j][1]*(1-t) + path[j+1][1]*t
      );
      dot(x,y,3.3*unit,i%8===0 ? '#c1fa54' : '#e5e9ff');
    }
  }
  function resize() {
    const dpr = Math.min(2, devicePixelRatio);
    canvas.width = still.width = Math.round(canvas.clientWidth*dpr);
    canvas.height = still.height = Math.round(canvas.clientHeight*dpr);
    const unit=Math.max(1,canvas.width/1250);
    lines.lineWidth=unit*.92;
    paths.forEach((path,i) => {
      lines.strokeStyle = i < 16 ? '#9791f7aa' : '#aabef4b0';
      lines.beginPath();
      for (const [x,y] of path) {
        const [a,b]=project(x,y);
        lines.lineTo(a,b);
      }
      lines.stroke();
    });
    const [x,y]=project(moon,0);
    dot(x,y,8*unit,'#d9dbef',lines);
    const [a,b]=project(l1,0);
    dot(a,b,3.8*unit,'#ff795f',lines);
    lines.fillStyle='#f6f6fc';
    lines.font=`${Math.max(11*dpr,15*unit)}px Figtree,sans-serif`;
    lines.fillText('L1',a-9*unit,b-49*unit);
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
  let rerender: ((time:number) => void) | undefined;
  let x=0, y=0, tx=0, ty=0, vx=0, vy=0;
  let frame=0, last=0, time=0, previous=-1;
  button.hidden=false;
  if (canvas.getContext('2d')) {
    study.hidden = false;
    const warmup = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      warmup.disconnect();
      crossing(canvas).then((render) => {
        rerender = render;
        canvas.dataset.ready = 'true';
      }).catch(() => {
        study.hidden = true;
      });
    }, { rootMargin: '480px 0px' });
    warmup.observe(study);
  }
  print.addEventListener('pointermove', e => {
    if (e.pointerType==='touch') return;
    const bounds=print.getBoundingClientRect();
    tx=(e.clientX-bounds.left)/bounds.width*2-1;
    ty=(e.clientY-bounds.top)/bounds.height*2-1;
  });
  print.addEventListener('pointerleave',()=>{ tx=ty=0; });
  const poster = (t: number) => {
    const a=.52 + t*.34;
    const near = Math.sin(a) >= 0;
    const marker = near ? bead : behind;
    marker.setAttribute('cx', String(310*Math.cos(a)));
    marker.setAttribute('cy', String(85*Math.sin(a)));
    marker.style.visibility='visible';
    (near ? behind : bead).style.visibility='hidden';
    satellite.setAttribute('transform',`translate(${x*27},${y*16+5*Math.sin(t*.57)})`);
    if (t-previous>1/32 || !t) {
      paths.forEach((p,i) => p.setAttribute('d',strand(i/(strands-1),t,x,y)));
      previous=t;
    }
  };
  function tick(ms:number) {
    const dt=last ? Math.min((ms-last)/1000,.04) : 0;
    last=ms;
    time+=dt;
    if (visible.has(print)) {
      const loss=Math.exp(-13*dt);
      vx=(vx+(tx-x)*146*dt)*loss;
      vy=(vy+(ty-y)*146*dt)*loss;
      x+=vx*dt;
      y+=vy*dt;
      poster(time);
    }
    if (visible.has(fan)) {
      const ratio=Math.max(0,Math.min(1,1-fan.getBoundingClientRect().top/innerHeight));
      fan.style.setProperty('--opening',`${(4.3+3.8*ratio+.3*Math.sin(time*1.8)).toFixed(2)}deg`);
    }
    if (visible.has(study)) rerender?.(time);
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    button.setAttribute('aria-label', paused?'Play motion':'Pause motion');
    button.title = paused?'Play motion':'Pause motion';
    button.classList.toggle('is-paused',paused);
    document.documentElement.classList.toggle('still',paused);
    cancelAnimationFrame(frame);
    last=0;
    if (!paused && !document.hidden && visible.size) frame=requestAnimationFrame(tick);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        visible.add(entry.target);
      } else visible.delete(entry.target);
    }
    sync();
  });
  [print,fan,study].forEach(el=>observer.observe(el));
  button.addEventListener('click',()=>{ paused=!paused; sync(); });
  reducedMotion.addEventListener('change',()=>{ paused=reducedMotion.matches; sync(); });
  document.addEventListener('visibilitychange',sync);
  sync();
}
