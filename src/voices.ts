// The same two sentences in Hush's own Kokoro voices. No speech model on the page.
export function preview(root: HTMLElement) {
  const launch = root.querySelector<HTMLButtonElement>('[data-sample]')!;
  const panel = root.querySelector<HTMLElement>('.voice-select')!;
  const stage = root.querySelector<HTMLElement>('.reader-display')!;
  const play = panel.querySelector<HTMLButtonElement>('[data-listen]')!;
  const status = panel.querySelector<HTMLElement>('[data-audio-status]')!;
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-preview]')];
  const voices = [...root.querySelectorAll<HTMLButtonElement>('[data-speaker]')];
  const clips = [...root.querySelectorAll('audio')];
  // Midpoint of the pause between sentences in each recording, in seconds.
  const secondSentence = [1.5, 1.65];
  let selected = 0;
  function update() {
    const playing = !clips[selected].paused;
    launch.textContent = playing ? 'Pause sample' : 'Hear a sample';
    play.textContent = playing ? 'Pause sample' : 'Play sample';
  }
  async function toggle() {
    status.textContent = '';
    const clip = clips[selected];
    if (!clip.paused) {
      clip.pause();
      return;
    }
    try {
      await clip.play();
    } catch (err) {
      if (clip === clips[selected] && (err as Error).name !== 'AbortError')
        status.textContent = 'Couldn’t play this sample. Try Open Hush.';
    }
  }
  function show(open: boolean) {
    if (!open) clips[selected].pause();
    panel.hidden = !open;
    stage.classList.toggle('listening', open);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === Number(open))));
  }
  tabs.forEach((tab, i) => (tab.onclick = () => show(i === 1)));
  launch.onclick = () => {
    show(true);
    void toggle();
    if (innerWidth <= 920) stage.scrollIntoView({ block: 'center' });
  };
  play.onclick = toggle;
  clips.forEach((c) => {
    c.onpause = update;
    c.onplay = update;
    c.onended = update;
  });
  voices.forEach(
    (v, i) =>
      (v.onclick = () => {
        const before = clips[selected];
        const second = !before.ended && before.currentTime >= secondSentence[selected];
        before.pause();
        clips[i].currentTime = second ? secondSentence[i] : 0;
        selected = i;
        voices.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
        void toggle();
      }),
  );
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) clips[selected].pause();
  }).observe(root);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clips[selected].pause();
  });
}
