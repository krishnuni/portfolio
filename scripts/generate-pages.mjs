import { needleStudy } from './needle.mjs';
import { signature, plate, vignette, fan } from './illustrations.mjs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const projects = JSON.parse(await readFile('src/content/projects.json', 'utf8'));
const rawBase = process.env.BASE_PATH ?? '/';
const base = '/' + rawBase.replace(/^\/+|\/+$/g, '') + '/';
const prefix = base === '//' ? '/' : base;
const url = (path = '') => prefix + path.replace(/^\//, '');
const origin =
  (process.env.SITE_URL || 'https://vai.is-a.dev/').replace(/\/$/, '') + '/';
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const arrow =
  '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
const external =
  '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>';
const download =
  '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/></svg>';
const tags = (p) =>
  '<ul class="tags" aria-label="Technology">' +
  p.stack.map((x) => `<li>${esc(x)}</li>`).join('') +
  '</ul>';
const action = (href, label, extra = '', icon = arrow) =>
  `<a class="button ${extra}" href="${href}"${icon === download ? ' download' : ''}>${label}${icon}</a>`;
const nav = (home) => `
<header class="site-header">
  <div class="wrap header-inner">
    <a class="wordmark" href="${url()}" aria-label="Vai Krishnan, home">${signature}</a>
    <span class="byline"><span>Software Engineering<span class="full"> at UWA</span></span><span class="place"><span class="compact">UWA · </span>Perth, Australia</span></span>
    ${home ? '<button type="button" class="motion" data-motion hidden aria-label="Pause motion"><span aria-hidden="true"></span></button>' : ''}
    <button type="button" class="menu-toggle" data-menu-toggle aria-expanded="false" aria-controls="site-navigation">Menu<span aria-hidden="true"></span></button>
    <nav id="site-navigation" aria-label="Main navigation">
      <a ${home ? 'data-section-link' : ''} href="${url()}#work">Work</a>
      <a ${home ? 'data-section-link' : ''} href="${url()}#about">About</a>
      <a href="${url('resume/')}">Résumé</a>
      <a ${home ? 'data-section-link' : ''} class="nav-contact" href="${url()}#contact">Contact ${external}</a>
    </nav>
  </div>
</header>`;
const footer = () =>
  `<footer class="site-footer"><div class="wrap footer-inner"><span>© ${new Date().getFullYear()} Vai Krishnan</span><span>Perth, Western Australia</span><a href="https://github.com/krishnuni/portfolio">Site source ${external}</a><a href="${url('third-party-notices.txt')}">Colophon &amp; credits</a><a class="back-top" href="#top">Back to top ↑</a></div></footer>`;
const head = (title, description, path = '', image = 'media/social.jpg') =>
  `<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#141416"><meta name="color-scheme" content="light"><title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="author" content="Vai Krishnan"><link rel="canonical" href="${origin + path}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${origin + path}"><meta property="og:image" content="${origin + image}"><meta property="og:image:alt" content="Vai Krishnan’s software engineering portfolio featuring Hush, Gateway, Search Atlas, Fold and Needle"><meta name="twitter:card" content="summary_large_image"><link rel="icon" type="image/svg+xml" href="${url('favicon.svg')}"><link rel="preload" as="font" type="font/woff2" href="${url('fonts/Figtree-Latin.woff2')}" crossorigin><link rel="stylesheet" href="/src/style.css"><script type="module" src="/src/main.ts"></script><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Vai Krishnan', url: origin, email: 'mailto:vaikrish8@gmail.com', sameAs: ['https://github.com/krishnuni'], affiliation: { '@type': 'CollegeOrUniversity', name: 'The University of Western Australia' }, jobTitle: 'Software engineering student' })}</script></head><body id="top"><noscript><style>.menu-toggle,.byline,.search-study,.reading-study,.art-switch,.frog-parts,.voice-tools,.voice-select,.sample-launch{display:none!important}#site-navigation{display:flex;gap:12px;position:static;padding:0;border:0}#site-navigation a{font-size:14px}.nav-contact svg{display:none}@media(max-width:365px){.signature{width:42px}#site-navigation{gap:9px}#site-navigation a{font-size:13px}}</style></noscript><a class="skip-link" href="#main">Skip to content</a>`;
function layout({ title, description, path = '', body, home = false }) {
  return (
    head(title, description, path) +
    nav(home) +
    `<main id="main">${body}</main>` +
    footer() +
    '</body></html>'
  );
}

function architecture(p) {
  const source = p.id === 'needle' ? `${p.repo}/blob/main/core.mjs`
    : `${p.repo}/blob/main/docs/${p.id === 'hush' ? 'NARRATION.md' : 'ARCHITECTURE.md'}`;
  return `<div class="architecture-sheet"><span class="eyebrow">${esc(p.name)}</span><h3>Architecture</h3><ol class="architecture-flow">${p.architecture.map((x, i) => `<li><span class="flow-number">0${i + 1}</span><span>${esc(x)}</span></li>`).join('')}</ol><a class="text-link" href="${source}">${p.id === 'needle' ? 'Inspect the ranking code' : 'Inspect the architecture'} ${external}</a></div>`;
}
function readingStudy() {
  return `<div class="reading-study" data-reading-study style="--reading-size:22px"><div class="reading-toolbar"><span class="eyebrow">Reading sample</span><div class="view-switch" role="group" aria-label="Reading study appearance"><button type="button" data-reading-theme="day" aria-pressed="true">Day</button><button type="button" data-reading-theme="night" aria-pressed="false">Night</button></div></div><blockquote class="reading-excerpt"><p>I paused the recording halfway through a sentence, turned back three pages and found the line I’d been thinking about all morning.</p><cite>An original sample for this portfolio.</cite></blockquote><label class="reading-size">Type size<input aria-label="Reading study type size" type="range" min="18" max="32" value="22"><output>22 px</output></label></div>`;
}
function searchStudy() {
  return `<div class="search-study" data-search-study><button class="route-score" data-route="astar" aria-pressed="true"><b>A*</b><span></span><span></span><span>Replay search</span></button>
    <div class="terrain"><div class="search-grid" data-search-grid role="grid" aria-label="Interactive pathfinding terrain" aria-describedby="search-help"></div><svg class="route-ink" viewBox="0 0 1900 900" preserveAspectRatio="none" aria-hidden="true"></svg></div>
    <button class="route-score" data-route="bfs" aria-pressed="false"><b>BFS</b><span></span><span></span><span>Show path</span></button>
    <div class="search-toolbar"><button data-edit aria-pressed="false">Edit terrain</button><label class="select-label">Algorithm<select data-search-algorithm aria-label="Search algorithm"><option value="astar">A* search</option><option value="dijkstra">Dijkstra</option><option value="bfs">Breadth-first</option></select></label></div><div class="search-controls"><button type="button" class="button button-small" data-search-run aria-pressed="false">Run search</button><button type="button" class="quiet-button" data-search-step>Step</button><button type="button" class="quiet-button" data-search-finish>See result</button><button type="button" class="quiet-button" data-search-reset>Reset terrain</button></div><label class="search-playback">Search history<input data-search-progress type="range" min="0" max="1" value="0" aria-label="Search history position" disabled></label><div class="search-metrics"><span><strong data-search-visited>0</strong> visited</span><span><strong data-search-cost>—</strong> route cost</span><span><strong data-search-moves>—</strong> moves</span></div><p class="search-status" data-search-status role="status" aria-live="polite">A* and Dijkstra minimise cost. Breadth-first search minimises moves.</p><p id="search-help" class="study-help">Move from S to G. A cell marked 7 costs seven to enter. Choose Edit terrain, then tap a cell to toggle a wall or use the arrow keys and Enter.</p></div>`;
}

const cv = url('documents/Vai_Krishnan_CV.pdf');
const resume = url('resume/');
const [hush, gateway, atlas, fold, needle] = projects;
const foldWord = '<span class="sr-only">Fold</span><img class="fold-mark" src="' +
  url('media/fold.svg') + '" width="296" height="120" alt="">';
const heading = (p) => p.id === 'hush' ? 'hush<span aria-hidden="true">.</span>' :
  p.id === 'fold' ? foldWord : esc(p.name);
const projectHeading = (p) => `
  <p class="eyebrow"><span>${p.number}</span> ${esc(p.category)}</p>
  <h2 id="${p.id}-title" style="view-transition-name:study-${p.id}">${heading(p)}</h2>`;
const projectActions = (p) => `
  <div class="project-actions">
    <a class="button" href="${p.live}"><span>Open <span class="full-name">${esc(p.name)}</span><span class="short-name">app<span class="sr-only"> — ${esc(p.name)}</span></span></span>${external}</a>
    <a class="text-link" href="${url('work/' + p.id + '/')}">Case study ${arrow}</a>
    <a class="subtle-link" href="${p.repo}">GitHub ${external}</a>
  </div>`;
const fieldNote = (p, question, detail) => `
  <details class="field-note">
    <summary>${question}<span aria-hidden="true">+</span></summary>
    <p>${detail}</p>
    <a class="text-link" href="${url('work/' + p.id + '/#architecture')}">${esc(p.name)} architecture ${arrow}</a>
  </details>`;

import { sketchbook } from './sketchbook.mjs';
const homeBody = `
<section class="hero" aria-labelledby="hero-title">
  ${plate(url)}
  <div class="intro wrap">
    <p>I build software that reads aloud, traces orbits, finds paths, folds paper and tracks music.</p>
    <a class="availability" href="#contact">Open to junior and graduate roles ${arrow}</a>
  </div>
</section>
<section class="work-index wrap" id="work" aria-labelledby="work-title">
  <h2 id="work-title">Selected work ${arrow}</h2>
  <ol class="project-index">
    ${projects.map(p => `<li><a href="#${p.id}">${vignette(p.id)}<span class="index-copy"><strong>${esc(p.name)}</strong><small>${({hush:"Read or listen to a book",gateway:"Explore orbital paths","search-atlas":"Compare search algorithms",fold:"Design a paper insert",needle:"Explore listening history"})[p.id]}</small></span>${arrow}</a></li>`).join('')}
  </ol>
</section>
<section id="hush" class="hush chapter" aria-labelledby="hush-title">
 <div class="wrap book-layout">
  <div class="project-title">
    ${projectHeading(hush)}
    <p class="lead">Natural-sounding narration<br>for EPUBs and PDFs</p>
  </div>
  <div class="reader-display" data-reader>
    <div class="reading-print">
      ${fan()}
      <img src="${url('media/hush-mobile.webp')}" width="390" height="844" loading="lazy" alt="Hush reading A room by the water, with listening controls below the page">
      <div class="voice-select" hidden>
        <h3>Listen to Hush</h3>
        <p class="transcript">She opened the window. The curtains moved towards the water.</p>
        <div role="group" aria-label="Narrator">
          <button data-speaker="af_heart" aria-pressed="true">Heart <span>American English</span></button>
          <button data-speaker="bm_george" aria-pressed="false">George <span>British English</span></button>
        </div>
        <button data-listen>Play sample</button>
        <span role="status" data-audio-status></span>
      </div>
    </div>
    <div class="voice-tools" role="group" aria-label="Hush preview">
      <button data-preview="reader" aria-pressed="true">Reader</button>
      <button data-preview="voices" aria-pressed="false">Voices</button>
    </div>
    <audio preload="none" src="${url('audio/af_heart.mp3')}"></audio>
    <audio preload="none" src="${url('audio/bm_george.mp3')}"></audio>
  </div>
  <div class="story">
    <p>Choose from 28 English voices. Hush reads aloud on your device and remembers the last sentence you heard, even if you read ahead.</p>
    <button class="sample-launch" data-sample>Hear a sample</button>
    ${tags(hush)}
    ${projectActions(hush)}
    ${fieldNote(hush, 'Why keep two bookmarks?', 'Turning a page shouldn’t interrupt a sentence. Hush stores separate positions for reading and listening, anchored to the source text. Media events keep the listening position in sync with the audio.')}
  </div>
 </div>
</section>
<section id="gateway" class="gateway chapter" aria-labelledby="gateway-title">
  <div class="wrap">
    <div class="gateway-head">
      <div>${projectHeading(gateway)}</div>
      <p class="lead">Earth–Moon system<br>33 paths through L1</p>
    </div>
    <figure class="crossing" data-crossing hidden>
      <canvas aria-label="Computed Earth–Moon trajectories crossing through L1" role="img"></canvas>
      <div class="orbit-tools">
        <button data-follow aria-pressed="false">Follow one path</button>
        <button data-all aria-pressed="true">Show all 33</button>
        <select hidden aria-label="Choose trajectory">${Array.from({length:33},(_,i)=>`<option>Path ${i + 1}</option>`).join('')}</select>
        <label hidden>Position<input type="range" min="0" max="1000" value="500" aria-label="Position along the trajectory"></label>
      </div>
      <figcaption>Earth–Moon L1 <span>33 trajectories at the same Jacobi constant</span></figcaption>
    </figure>
    <div class="gateway-end">
      <div><p>An original Rust engine computes periodic orbits and invariant manifolds. In the browser, you can change a parameter and explore the resulting geometry in 3D.</p>
      ${tags(gateway)}${projectActions(gateway)}</div>
      <div>
        ${fieldNote(gateway, 'How do I check an orbit?', 'I separate the numerical engine from the renderer and compare recorded trajectories with independent SciPy calculations. The validation record documents the assumptions, tolerances and limits of those comparisons.')}
        <a class="text-link" href="${gateway.evidence}">Numerical evidence ${external}</a>
      </div>
    </div>
    <a class="gateway-viewport" href="${gateway.live}" aria-label="Explore Gateway, the live scientific computing application">
      <img src="${url('media/gateway.webp')}" alt="${esc(gateway.imageAlt)}" width="1440" height="900" loading="lazy" decoding="async">
    </a>
    <p class="gateway-caption">Sun–Jupiter manifold family in Gateway. Local experiments use the planar circular restricted three-body model.</p>
  </div>
</section>
<section id="search-atlas" class="atlas chapter" aria-labelledby="search-atlas-title">
 <div class="wrap project">
  <div class="project-title">
    ${projectHeading(atlas)}
    <p class="lead" data-comparison>A shorter path can cost more.</p>
  </div>
  <div class="atlas-demo">
    ${searchStudy()}
    <details class="atlas-capture"><summary>Search Atlas screenshot <span aria-hidden="true">+</span></summary>
      <figure><a href="${url('media/atlas.webp')}"><img src="${url('media/atlas.webp')}" alt="${esc(atlas.imageAlt)}" width="1440" height="1015" loading="lazy" decoding="async"></a>
        <figcaption>Search Atlas in action. The smaller interactive example above runs independently on this page.</figcaption>
      </figure>
    </details>
  </div>
  <div class="story">
    <p>${esc(atlas.summary)}</p>
    ${tags(atlas)}
    ${projectActions(atlas)}
    ${fieldNote(atlas, 'How does rewind work?', 'Search Atlas records decisions and reconstructs state from packed transitions and checkpoints. You can inspect the actual search history, and benchmark the engine independently of playback speed.')}
  </div>
 </div>
</section>
<section id="fold" class="fold chapter" aria-labelledby="fold-title">
  <div class="wrap project">
    <div class="project-title">
      ${projectHeading(fold)}
      <p class="lead">${esc(fold.tagline)}</p>
    </div>
    <figure class="fold-demo" data-fold="${url('media/fold-camera.webp')}" aria-label="Studio camera assembly">
      <img src="${url('media/fold.webp')}" alt="${esc(fold.imageAlt)}" loading="lazy" width="1100" height="730">
      <canvas width="1000" height="700" role="img" aria-label="A flat pattern folds into four hollow rails, locks underneath and receives the camera"></canvas>
      <div class="fold-controls">
        <button type="button" data-fold-play>Play folds</button>
        <span data-fold-status>Camera seated</span>
        <div class="fold-track">
          <button type="button" data-fold-start>Flat</button>
          <input type="range" min="0" max="19" value="19" step="0.01" aria-label="Camera assembly progress">
          <button type="button" data-fold-end>Assembled</button>
        </div>
      </div>
    </figure>
    <div class="story">
      <p>${esc(fold.summary)}</p>
      ${tags(fold)}
      ${projectActions(fold)}
      ${fieldNote(fold, 'How does the cradle fit?', 'Two objects can share an outline and need different supports. Fold takes sections through the underside of the mesh and uses them to shape four slotted ribs. <a class="text-link" href="' + fold.live + '?example=cradle">Try the fitted cradle ' + external + '</a>')}
    </div>
  </div>
</section>
<section id="needle" class="needle chapter" aria-labelledby="needle-title">
  <div class="wrap project">
    <div class="project-title">
      ${projectHeading(needle)}
      <p class="lead">${esc(needle.tagline)}</p>
    </div>
    ${needleStudy()}
    <div class="story">
      <p>${esc(needle.summary)}</p>
      ${tags(needle)}
      ${projectActions(needle)}
      ${fieldNote(needle, 'How does a song climb the chart?', 'Most played counts every listen equally. Recent weight halves the influence of a play every 21 days. Four plays six weeks ago carry the same weight as one today. Try switching sides on the sample record.')}
    </div>
  </div>
</section>
<section id="about" class="about wrap chapter" aria-labelledby="about-title">
  <div class="about-top">
    <div><h2 id="about-title">About me</h2><div class="emblem" aria-hidden="true">${signature}</div></div>
    <div class="about-copy">
      <p class="large-copy">I’m Vai, a final-year Software Engineering student at the University of Western Australia, based in Perth.</p>
      <p>I usually start with something I want to use or a question I can’t leave alone. If I read ahead while listening to a book, how do I get back to the last sentence I heard? Where can a spacecraft go if it lets gravity do the work?</p>
      <p>That’s what draws me to reading software, algorithms and physics. I like working on both the calculations and the interface that lets someone see what they mean.</p>
      <p>I’m looking for a junior or graduate developer role after completing my degree in 2026.</p>
      <div class="about-actions">${action(resume,'View my résumé')}${action(cv,'Download CV','button-ghost',download)}</div>
    </div>
  </div>
  ${sketchbook(url)}
  <div class="experience-heading"><h3>Experience &amp; education</h3><a class="text-link" href="${cv}">The full CV ${external}</a></div>
  <div class="experience-list"><article><span class="experience-date">Jan—Mar 2026</span><div><h4>Software Developer Intern</h4><p class="experience-place">Rhombuz.io</p><p>API integration and testing for a media monitoring solution. Worked with Twitter/X workflows, OCR and information extraction in a remote development team.</p></div></article><article><span class="experience-date">Expected 2026</span><div><h4>Bachelor of Engineering (Honours)</h4><p class="experience-place">Software Engineering · The University of Western Australia</p><p>Algorithms, artificial intelligence, operating systems, networking, software design and agile development.</p></div></article><details class="earlier-experience"><summary>Earlier experience <span aria-hidden="true">+</span></summary><div><article><span class="experience-date">Sep 2024—present</span><div><h4>Barista</h4><p class="experience-place">Dôme Café</p><p>Customer service, teamwork and keeping quality consistent when priorities compete.</p></div></article><article><span class="experience-date">Apr 2021—Jun 2024</span><div><h4>Bike Hire Operator</h4><p class="experience-place">Mobius Engineering Pty Ltd</p><p>Bicycle servicing, repairs, customer assistance and sales operations.</p></div></article></div></details></div>

</section>
<section id="contact" class="contact chapter" aria-labelledby="contact-title">
  <div class="wrap contact-layout">
    <div><h2 id="contact-title">Get in touch</h2>
      <p>Based in Perth, Western Australia. I’m interested in junior and graduate software development roles after graduation.</p>
    </div>
    <div><a class="contact-email" href="mailto:vaikrish8@gmail.com">vaikrish8@gmail.com ${external}</a>
      <div class="contact-links">
        <button type="button" class="quiet-button" data-copy-email hidden>Copy email</button>
        <a class="text-link" href="https://github.com/krishnuni">GitHub ${external}</a>
        <a class="text-link" href="${cv}" download>Download CV ${download}</a>
      </div>
      <p class="copy-status" data-copy-status role="status"></p>
    </div>
  </div>
</section>`;
const home = layout({
  title: 'Vai Krishnan — Software Engineering',
  description:
    'Software engineering at UWA, based in Perth. Explore Hush, Gateway, Search Atlas, Fold and Needle.',
  body: homeBody,
  home: true,
});
await writeFile('index.html', home);
for (const [i, p] of projects.entries()) {
  const next = projects[(i + 1) % projects.length];
  const body = `
    <article class="case-study case-${p.id}">
      <header class="wrap case-opening">
        <div class="case-kicker">
          <a class="text-link back-link" href="${url()}#work">← Selected work</a>
          <p class="eyebrow"><span>${p.number}</span> ${esc(p.category)}</p>
        </div>
        <div class="case-identity">
          <div>
            <h1 style="view-transition-name:study-${p.id}">${heading(p)}</h1>
            <p class="case-tagline">${esc(p.tagline)}</p>
          </div>
          ${vignette(p.id)}
        </div>
        <div class="case-tools">
          <div class="case-actions">
            ${action(p.live, 'Open app', '', external)}
            <a class="text-link" href="${p.repo}">View source ${external}</a>
          </div>
          ${tags(p)}
        </div>
      </header>
      ${p.id === 'needle' ? `<div class="wrap needle-cover">${needleStudy()}</div>` : `
      <figure class="case-cover wrap">
        <a href="${url('media/' + p.image)}"><img src="${url('media/' + p.image)}" alt="${esc(p.imageAlt)}"
          width="${p.id === 'fold' ? 1100 : 1440}" height="${p.id === 'hush' ? 1441 : p.id === 'gateway' ? 900 : p.id === 'fold' ? 730 : 1015}"></a>
        <figcaption>${p.id === 'fold' ? 'Studio camera · 18 folds · 0.8 mm board' : esc(p.name)+' in the browser'} · <a href="${p.live}">Try the live application ${external}</a></figcaption>
      </figure>`}
      <div class="case-layout wrap"><aside class="case-toc"><span class="eyebrow">In this study</span><nav aria-label="Case study sections"><a href="#purpose">The application</a><a href="#contribution">What I built</a><a href="#decisions">Decisions</a><a href="#architecture">Architecture</a><a href="#evidence">Evidence &amp; boundaries</a></nav></aside><div class="case-content"><section id="purpose"><h2>The application</h2><p class="large-copy">${esc(p.intro)}</p></section><section id="contribution"><h2>What I built</h2><p>${esc(p.contribution)}</p>${p.id==='fold'?`<p class="fold-trial"><a class="text-link" href="${p.live}Fold-cradle-guide.html">Play the cradle assembly ${external}</a> <a class="text-link" href="${p.repo}/blob/main/examples/Fold-cradle.pdf">View the A4 pattern ${external}</a></p>`:''}</section><section id="decisions"><h2>Three decisions</h2>${p.decisions.map((d, i) => `<article class="case-decision"><span class="eyebrow">0${i + 1}</span><h3>${esc(d.title)}</h3><p>${esc(d.text)}</p></article>`).join('')}</section><section id="architecture"><h2>Architecture</h2>${architecture(p)}${p.id === 'hush' ? readingStudy() : ''}</section><section id="evidence"><h2>Evidence &amp; boundaries</h2><p>${esc(p.verification)}</p><a class="text-link" href="${p.evidence}">${p.id === 'needle' ? 'Read the tests' : 'Read the verification record'} ${external}</a><details class="case-limits"><summary>Current limits <span aria-hidden="true">+</span></summary><p>${esc(p.limits)}</p></details></section>${p.secondaryImage ? `<figure class="case-secondary ${p.id === 'hush' ? 'is-phone' : ''}"><img src="${url('media/' + p.secondaryImage)}" alt="${esc(p.secondaryAlt)}" loading="lazy" width="${p.id === 'hush' ? 390 : 1440}" height="${p.id === 'hush' ? 844 : 1183}"><figcaption>Actual ${esc(p.name)} capture.</figcaption></figure>` : ''}<section class="case-takeaway"><span class="eyebrow">What I take from it</span><p>${esc(p.takeaway)}</p></section></div></div><a class="next-project wrap" href="${url('work/' + next.id + '/')}"><span class="eyebrow">Next project / ${next.number}</span><span>${esc(next.name)}</span>${arrow}</a></article>`;
  await mkdir(`work/${p.id}`, { recursive: true });
  await writeFile(
    `work/${p.id}/index.html`,
    layout({
      title: `${p.name} — Vai Krishnan`,
      description: p.summary,
      path: `work/${p.id}/`,
      body,
    }),
  );
}
await mkdir('resume', { recursive: true });
await writeFile(
  'resume/index.html',
  layout({
    title: 'Résumé — Vai Krishnan',
    description:
      'Education and experience: UWA Software Engineering, Rhombuz.io internship, and selected software projects. Read or download Vai Krishnan’s CV.',
    path: 'resume/',
    body: `<section class="wrap resume-section section-space"><p class="eyebrow">Résumé / Curriculum vitae</p><div class="resume-heading"><div><h1>Vai Krishnan</h1><p>Final-year Software Engineering at UWA.<br>Australian citizen · Perth, Western Australia.</p></div><div>${action(url('documents/Vai_Krishnan_CV.pdf'), 'Download the PDF', '', download)}<a class="text-link" href="mailto:vaikrish8@gmail.com">Get in touch ${external}</a></div></div><div class="resume-context"><p>This is my October 2026 CV. The portfolio case studies cover Hush, Gateway, Search Atlas, Fold and Needle in more detail.</p><a class="text-link" href="${url()}#work">Explore the projects ${arrow}</a></div><object class="cv-document" type="application/pdf" data="${url('documents/Vai_Krishnan_CV.pdf')}" aria-label="Vai Krishnan curriculum vitae"><p>Your browser can open the CV directly. <a href="${url('documents/Vai_Krishnan_CV.pdf')}">Open the PDF</a>.</p></object><p class="study-help">If the document preview is unavailable on your device, use Download the PDF above.</p></section>`,
  }),
);
await writeFile(
  '404.html',
  layout({
    title: 'Page not found — Vai Krishnan',
    description: 'Return to Vai Krishnan’s selected software engineering work.',
    body: `<section class="wrap section-space not-found"><p class="eyebrow">Error 404</p><h1>Page not found</h1><p>The page may have moved. You can find all the projects on the homepage.</p>${action(url(), 'Back to the portfolio')}</section>`,
  }),
);
const paths = ['', ...projects.map(p => 'work/' + p.id + '/'), 'resume/'];
await writeFile(
  'public/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map((p) => `<url><loc>${origin + p}</loc></url>`).join('') +
    '</urlset>',
);
await writeFile('public/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}sitemap.xml\n`);
await writeFile('public/.nojekyll', '');
console.log(`Generated ${paths.length + 1} pages with base ${prefix}`);
