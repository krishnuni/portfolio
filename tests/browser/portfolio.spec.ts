import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('homepage, project destinations and the real CV are available', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { name: /Vai\s*Krishnan/ })).toBeVisible();
  const book = page.locator('[data-sketchbook]');
  await expect(book.locator('[data-choice]')).toHaveText([
    'Lasso',
    'Watershed',
    'Phantom Jam',
    'Bulb',
  ]);
  await expect(book.locator('img')).toHaveAttribute('src', /treefrog.webp/);
  await expect(book.getByRole('heading', { name: 'Passion projects' })).toBeVisible();
  await expect(page.locator('section#hush')).toBeVisible();
  for (const id of ['hush', 'gateway', 'search-atlas', 'fold', 'needle']) {
    const response = await request.get(`work/${id}/`);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('What I built');
  }
  const cv = await request.get('documents/Vai_Krishnan_CV.pdf');
  expect(cv.status()).toBe(200);
  expect((await cv.body()).subarray(0, 5).toString()).toBe('%PDF-');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});
test('each Hush narrator plays on request and the reader stops playback', async ({ page }) => {
  await page.goto('./#hush');
  const root = page.locator('#hush');
  const audio = root.locator('audio');
  const state = async (n: number) =>
    audio.nth(n).evaluate((el: HTMLAudioElement) => !el.paused && el.currentTime > 0);
  await expect(audio).toHaveCount(2);
  expect(await state(0)).toBe(false);
  await root.getByRole('button', { name: 'Hear a sample' }).click();
  await expect.poll(() => state(0)).toBe(true);
  await audio.first().evaluate((el: HTMLAudioElement) => {
    el.currentTime = 2;
  });
  await root.getByRole('button', { name: /George/ }).click();
  await expect
    .poll(() => audio.nth(1).evaluate((el: HTMLAudioElement) => el.currentTime))
    .toBeGreaterThan(1.6);
  await expect.poll(() => state(1)).toBe(true);
  expect(await state(0)).toBe(false);
  await root.getByRole('button', { name: 'Reader', exact: true }).click();
  await expect.poll(() => state(1)).toBe(false);
});
test('only one artwork is active and all four work with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#about');
  const book = page.locator('[data-sketchbook]');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const name of ['Watershed', 'Phantom Jam', 'Bulb']) {
    await book.getByRole('button', { name, exact: true }).click();
    await expect(book.locator('[data-art]:visible')).toHaveAttribute('data-ready', 'true');
    const panel = book.locator('[data-art]:visible');
    const drawing = panel.locator('canvas');
    const pixels = () => drawing.evaluate((c: HTMLCanvasElement) => c.toDataURL().length);
    const before = await pixels();
    if (name === 'Watershed') {
      await panel.getByRole('button', { name: /Drop A/ }).click();
      await page.keyboard.press('ArrowRight');
      await expect(panel.getByText('Play', { exact: true })).toBeVisible();
    } else if (name === 'Phantom Jam') {
      await panel.getByText('Reset road').click();
      await panel.getByText('Brake', { exact: true }).click();
    } else {
      await panel.getByText('15 min', { exact: true }).click();
      await expect(panel.locator('output')).toHaveText('0 h 15 min');
      await panel.getByRole('button', { name: 'Trace one star' }).click();
      const shutter = panel.locator('[data-shutter]');
      await shutter.focus();
      await page.keyboard.press('Space');
      await expect(shutter).toHaveText('Pause exposure');
      await expect(panel.locator('output')).not.toHaveText('0 h 15 min');
      await page.keyboard.press('Space');
      await expect(shutter).toHaveText('Resume exposure');
    }
    expect(await pixels()).not.toEqual(before);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  expect(errors).toEqual([]);
});
test('the weighted search study compares real computed results and supports editing', async ({
  page,
}) => {
  await page.goto('./');
  const root = page.locator('[data-search-study]');
  await root.getByRole('button', { name: 'See result', exact: true }).click();
  await expect(root.getByRole('gridcell', { name: /explored, cost 7/ }).first()).toBeVisible();
  await expect(page.locator('[data-comparison]')).toHaveText(
    'A* takes 8 extra moves and saves 58 cost units.',
  );
  const optimal = Number(await root.locator('[data-search-cost]').innerText());
  expect(optimal).toBeGreaterThan(0);
  await root.getByLabel('Search algorithm', { exact: true }).selectOption('bfs');
  await root.getByRole('button', { name: 'See result', exact: true }).click();
  const bfs = Number(await root.locator('[data-search-cost]').innerText());
  expect(bfs).toBeGreaterThan(optimal);
  await root.getByLabel('Search history position').focus();
  await page.keyboard.press('Home');
  await expect(root.locator('[data-search-visited]')).toHaveText('0');
  await root.getByRole('button', { name: 'Step', exact: true }).click();
  await expect(root.locator('[data-search-run]')).toHaveText('Continue search');
  const cell = root.locator('[data-cell="0"]');
  await expect(cell).toHaveAccessibleName('Row 1, column 1: cost 1');
  await root.locator('[data-edit]').click();
  await cell.click();
  await expect(root.locator('[data-search-run]')).toHaveText('Run search');
  await expect(root.locator('[data-search-progress]')).toBeEnabled();
  await expect(root.locator('.route-ink polyline')).toHaveCount(1);
  await expect(cell).toHaveAccessibleName('Row 1, column 1: wall');
  await root.getByRole('button', { name: 'Reset terrain', exact: true }).click();
  await expect(cell).toHaveAccessibleName('Row 1, column 1: explored, cost 1');
});
test('navigation, case study and reading controls work at the active viewport', async ({
  page,
  isMobile,
}) => {
  await page.goto('./');
  if (isMobile) {
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Menu', exact: true })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  }
  await page.locator('#site-navigation').getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(/#about$/);
  if (isMobile)
    await expect(page.getByRole('button', { name: 'Menu', exact: true })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  await page.goto('work/hush/');
  const study = page.locator('[data-reading-study]');
  await study.getByRole('button', { name: 'Night', exact: true }).click();
  await expect(study).toHaveClass(/reading-night/);
  await study.getByLabel('Reading study type size').focus();
  await page.keyboard.press('End');
  await expect(study.locator('output')).toHaveText('32 px');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('reduced-motion presentation and selected pages pass automated accessibility checks', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of [
    './',
    'work/hush/',
    'work/gateway/',
    'work/search-atlas/',
    'work/fold/',
    'work/needle/',
    'resume/',
    '404.html',
  ]) {
    await page.goto(path);
    await page.locator('h1').waitFor();
    // Font/paint completion avoids checking temporary fallback layout.
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('the opening leads to contact and the CV link requests a download', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('link', { name: 'Open to junior and graduate roles' }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('#contact a[download]')).toHaveAttribute('href', /CV\.pdf$/);
});

test('the index jumps to each feature and the case studies form a complete circuit', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const circuit = [
    ['hush', 'Hush', 'gateway'],
    ['gateway', 'Gateway', 'search-atlas'],
    ['search-atlas', 'Search Atlas', 'fold'],
    ['fold', 'Fold', 'needle'],
    ['needle', 'Needle', 'hush'],
  ];
  for (const [id, name, next] of circuit) {
    await page.goto('./#work');
    await page.locator(`.project-index a[href="#${id}"]`).click();
    await expect(page).toHaveURL(new RegExp('#' + id + '$'));
    const project = page.locator('#' + id);
    await expect(project.locator('.project-actions .button')).toHaveAccessibleName(
      isMobile ? 'Open app — ' + name : 'Open ' + name,
    );
    await project.getByRole('link', { name: 'Case study', exact: true }).click();
    await expect(page).toHaveURL(new RegExp('/work/' + id + '/$'));
    await page.locator('.next-project').click();
    await expect(page).toHaveURL(new RegExp('/work/' + next + '/$'));
  }
});

test('the print moves, pauses and respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  const button = page.locator('[data-motion]');
  const path = page.locator('#current path').first();
  const still = await path.getAttribute('d');
  await expect(button).toHaveAccessibleName('Play motion');
  await page.waitForTimeout(200);
  expect(await path.getAttribute('d')).toBe(still);
  await button.click();
  await expect(button).toHaveAccessibleName('Pause motion');
  await expect.poll(() => path.getAttribute('d')).not.toBe(still);
  await button.click();
  const stopped = await path.getAttribute('d');
  await page.waitForTimeout(200);
  expect(await path.getAttribute('d')).toBe(stopped);
});

test('the Gateway passage renders even when automatic motion is off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#gateway');
  const drawing = page.locator('[data-crossing] canvas');
  await expect(drawing).toHaveAttribute('data-ready', 'true');
  await page.getByRole('button', { name: 'Follow one path' }).click();
  const picker = page.getByLabel('Choose trajectory');
  await picker.selectOption({ label: 'Path 22' });
  await expect(picker).toHaveValue('Path 22');
  const slider = page.getByLabel('Position along the trajectory');
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('501');
  await expect
    .poll(() =>
      drawing.evaluate((canvas: HTMLCanvasElement) =>
        canvas
          .getContext('2d')!
          .getImageData(0, 0, canvas.width, canvas.height)
          .data.some((value) => value > 0),
      ),
    )
    .toBe(true);
});

test('Fold can be stepped, played, paused and opened in the studio', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#fold');
  const root = page.locator('#fold');
  const bar = root.getByRole('slider', { name: 'Camera assembly progress' });
  const button = (name: string) => root.getByRole('button', { name, exact: true });
  await expect(bar).toBeVisible();
  await expect(bar).toHaveValue('19');
  await button('Flat').click();
  await expect(bar).toHaveValue('0');
  await bar.press('ArrowRight');
  await expect(bar).toHaveValue('1');
  await expect(bar).toHaveAttribute('aria-valuetext', 'Bend returns · 1 / 18');
  await button('Play folds').click();
  await expect.poll(async () => Number(await bar.inputValue())).toBeGreaterThan(1);
  await button('Pause').click();
  await expect(button('Play folds')).toBeVisible();
  await button('Assembled').click();
  await expect(bar).toHaveValue('19');
  await expect(bar).toHaveAttribute('aria-valuetext', 'Camera seated');
  const studio = 'https://krishnuni.github.io/Fold/';
  await expect(root.locator('.project-actions .button')).toHaveAttribute('href', studio);
  await expect(root.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
    'href',
    'https://github.com/krishnuni/Fold',
  );
  await root.locator('summary').click();
  await expect(root.getByRole('link', { name: /Try the fitted cradle/ })).toHaveAttribute(
    'href',
    studio + '?example=cradle',
  );
});

test('Needle ranks the same sample by plays and recent weight on both pages', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['./#needle', 'work/needle/']) {
    await page.goto(path);
    const study = page.locator('[data-needle]');
    const first = study.locator('li').first();
    await expect(study.locator('li')).toHaveCount(4);
    await expect(first.locator('strong')).toHaveText('Static Bloom');
    await expect(first.locator('span')).toHaveText('28');
    const recent = study.getByRole('button', { name: 'Recent weight', exact: true });
    await recent.press('Enter');
    await expect(recent).toHaveAttribute('aria-pressed', 'true');
    await expect(first.locator('strong')).toHaveText('Sea Glass');
    await expect(first.locator('span')).toHaveText('11.14');
    await expect(study.locator('figcaption')).toContainText('three weeks');
    await study.getByRole('button', { name: 'Most played', exact: true }).click();
    await expect(first.locator('strong')).toHaveText('Static Bloom');
    const project = page.locator('#needle, .case-needle');
    await expect(project.locator('a.button')).toHaveAttribute(
      'href',
      'https://krishnuni.github.io/Needle/',
    );
    await expect(project.locator('a[href="https://github.com/krishnuni/Needle"]')).toHaveCount(1);
    await expect(page.locator('body')).not.toContainText('undefined');
  }
});
