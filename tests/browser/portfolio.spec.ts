import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('homepage, project destinations and the real CV are available', async ({ page, request }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await expect(page.getByRole('heading', { name: /Vai\s*Krishnan/ })).toBeVisible();
  await expect(page.locator('[data-surface]')).toHaveAttribute('data-surface-state','loading');
  await page.locator('[data-sketchbook] summary').click();
  const surface = page.locator('[data-surface]');
  await expect(surface.locator('[data-surface-toggle]')).toBeEnabled({ timeout: 20000 });
  await surface.getByLabel('Surface phase', { exact: true }).focus();
  await page.keyboard.press('Home');
  await expect(surface.getByLabel('Surface phase', { exact: true })).toHaveValue('0');
  await expect(surface.locator('[data-surface-toggle]')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('[data-sketchbook] summary').click();
  await expect(page.locator('section#hush')).toBeVisible();
  for (const id of ['hush', 'gateway', 'search-atlas']) {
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
test('the project cutaway works through named controls and the keyboard', async ({ page }) => {
  await page.goto('./');
  const cutaway = page.locator('[data-cutaway]').first();
  await cutaway.getByRole('button', { name: 'Architecture', exact: true }).click();
  await expect(cutaway.getByRole('button', { name: 'Architecture', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(cutaway.locator('[data-cutaway-range]')).toHaveValue('100');
  await cutaway.locator('[data-cutaway-range]').focus();
  await page.keyboard.press('Home');
  await expect(cutaway.locator('[data-cutaway-range]')).toHaveValue('0');
  await cutaway.getByRole('button', { name: 'Library', exact: true }).click();
  await expect(cutaway.getByRole('button', { name: 'Library', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});
test('the weighted search study compares real computed results and supports editing', async ({
  page,
}) => {
  await page.goto('./');
  const root = page.locator('[data-search-study]');
  await root.getByRole('button', { name: 'See result', exact: true }).click();
  await expect(root.getByRole('gridcell', { name: /explored, cost 7/ }).first()).toBeVisible();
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
  await cell.click();
  await expect(root.locator('[data-search-run]')).toHaveText('Run search');
  await expect(root.locator('[data-search-progress]')).toBeDisabled();
  await expect(cell).toHaveAccessibleName('Row 1, column 1: wall');
  await root.getByRole('button', { name: 'Reset terrain', exact: true }).click();
  await expect(cell).toHaveAccessibleName('Row 1, column 1: cost 1');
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
  for (const path of ['./', 'work/hush/', 'work/gateway/', 'work/search-atlas/', 'resume/', '404.html']) {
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
  await page.getByRole('link', {name:'Open to junior and graduate roles'}).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator('#contact a[download]')).toHaveAttribute('href', /CV\.pdf$/);
});

test('the index jumps to each feature and the case studies form a complete circuit', async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const id of ['hush', 'gateway', 'search-atlas']) {
    await page.goto('./#work');
    await page.locator(`.project-index a[href="#${id}"]`).click();
    await expect(page).toHaveURL(new RegExp('#' + id + '$'));
    const project = page.locator('#' + id);
    const name = id === 'hush' ? 'Hush' : id === 'gateway' ? 'Gateway' : 'Search Atlas';
    await expect(project.locator('.project-actions .button')).toHaveAccessibleName(
      isMobile ? 'Open app — ' + name : 'Open ' + name,
    );
    await project.getByRole('link', { name: 'Case study', exact: true }).click();
    await expect(page).toHaveURL(new RegExp('/work/' + id + '/$'));
    await page.locator('.next-project').click();
    const next = id === 'hush' ? 'gateway' : id === 'gateway' ? 'search-atlas' : 'hush';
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
  await expect(drawing).toBeVisible();
  await expect.poll(() => drawing.evaluate((canvas: HTMLCanvasElement) =>
    canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
      .data.some((value) => value > 0),
  )).toBe(true);
});
