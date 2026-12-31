import { captions, sleeveRows } from './lib/needle.ts';

export function mountNeedle(root: HTMLElement) {
  const controls = root.querySelector<HTMLElement>('[data-sides]')!;
  const buttons = controls.querySelectorAll('button');
  const rows = root.querySelectorAll('li');
  const caption = root.querySelector('figcaption')!;
  const unit = root.querySelector('[data-unit]')!;

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      const recent = index === 1;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      root.dataset.side = recent ? 'b' : 'a';
      unit.textContent = recent ? 'Score' : 'Plays';
      sleeveRows(recent).forEach(({ title, value }, i) => {
        rows[i].querySelector('strong')!.textContent = title;
        rows[i].querySelector('span')!.textContent = value;
      });
      caption.textContent = captions[index];
    });
  });
  controls.hidden = false;
}
