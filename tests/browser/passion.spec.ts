import { test, expect } from '@playwright/test';

test('the frog and all three selectors expose the same original facets', async ({
  page,
  isMobile,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#passion-projects');
  const panel = page.locator('[data-art=lasso]'),
    image = panel.locator('img'),
    detail = panel.locator('canvas');
  await image.evaluate((el: HTMLImageElement) => el.decode());
  const parts = [
    ['Eye', 360, 328, 14],
    ['Crown', 573, 293, 18],
    ['Foot', 492, 798, 40],
    ['Foot', 507, 894, 40],
  ] as const;
  for (const [name, x, y, n] of parts) {
    await image.scrollIntoViewIfNeeded();
    const box = (await image.boundingBox())!;
    const xx = box.x + (x * box.width) / 1000,
      yy = box.y + (y * box.height) / 1000;
    if (isMobile) await page.touchscreen.tap(xx, yy);
    else await page.mouse.click(xx, yy);
    const btn = panel.getByRole('button', { name, exact: true });
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
    await expect(panel.locator('.overlay .chosen polygon')).toHaveCount(n);
    await expect(detail).toBeVisible();
    await expect(detail).toHaveAccessibleName(new RegExp(name + ' enlarged'));
    const pixels = await detail.evaluate((c: HTMLCanvasElement) => {
      const data = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      let count = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i]) count++;
      return count;
    });
    expect(pixels).toBeGreaterThan(25000);
    if (y === 894)
      await info.attach('Lasso', {
        body: await panel.screenshot({ type: 'jpeg', quality: 92, scale: 'css' }),
        contentType: 'image/jpeg',
      });
    await btn.press('Enter');
    await expect(detail).toBeHidden();
  }
  await panel.getByRole('button', { name: 'Crown' }).press('Space');
  await expect(detail).toHaveAccessibleName(/Crown enlarged/);
});

test('rotating and tilting preserve the drops, picking and resetting change the routes', async ({
  page,
  isMobile,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#passion-projects');
  await page.getByRole('button', { name: 'Watershed', exact: true }).click();
  const panel = page.locator('[data-art=watershed]');
  await expect(panel).toHaveAttribute('data-ready', 'true');
  const drawing = panel.locator('canvas'),
    scores = panel.locator('[data-drop] span');
  const initial = ['4.08 km', '3.37 km'];
  await expect(scores).toHaveText(initial);
  await info.attach('Watershed', {
    body: await panel.screenshot({ type: 'jpeg', quality: 92, scale: 'css' }),
    contentType: 'image/jpeg',
  });
  const north = panel.locator('.north');
  const begin = await north.getAttribute('style');
  await drawing.scrollIntoViewIfNeeded();
  const box = (await drawing.boundingBox())!;
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + box.width * 0.2, y - 20, { steps: 6 });
  await page.mouse.up();
  await expect(north).not.toHaveAttribute('style', begin!);
  await expect(scores).toHaveText(initial);
  await drawing.press('Shift+ArrowLeft');
  await drawing.press('Shift+ArrowUp');
  await expect(scores).toHaveText(initial);
  await panel.getByRole('button', { name: 'Top view' }).click();
  await expect(panel.getByRole('button', { name: '3D view' })).toBeVisible();
  await expect(scores).toHaveText(initial);
  if (isMobile) await drawing.tap();
  else await drawing.click();
  await expect(scores.nth(1)).not.toHaveText(initial[1]);
  await panel.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(scores).toHaveText(initial);
  await expect(north).toHaveAttribute('style', begin!);
  await expect(page.locator('body')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Bulb plays from the selector, page, shutter and sky without scrolling on Space', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#passion-projects');
  const selector = page.getByRole('button', { name: 'Bulb', exact: true });
  await selector.click();
  const panel = page.locator('[data-art=bulb]');
  await expect(panel).toHaveAttribute('data-ready', 'true');
  const sky = panel.locator('canvas');
  const shutter = panel.locator('[data-shutter]');
  await expect(shutter).toHaveText('Play exposure');
  await sky.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.down('Space');
  await page.keyboard.down('Space');
  await page.keyboard.up('Space');
  await expect(shutter).toHaveText('Pause exposure');
  await expect(panel.locator('output')).not.toHaveText('4 h 30 min');
  await selector.evaluate((el: HTMLButtonElement) => el.blur());
  await page.keyboard.press('Space');
  await expect(shutter).toHaveText('Resume exposure');
  expect(await page.evaluate(() => scrollY)).toBe(y);
  if (isMobile) await shutter.tap();
  else await shutter.click();
  await expect(shutter).toHaveText('Pause exposure');
  if (isMobile) await sky.tap();
  else await sky.click();
  await expect(shutter).toHaveText('Resume exposure');
  const trace = panel.getByRole('button', { name: 'Trace one star' });
  await trace.press('Space');
  await expect(trace).toHaveAttribute('aria-pressed', 'true');
  await expect(shutter).toHaveText('Resume exposure');
  await page.getByRole('button', { name: 'Lasso', exact: true }).press('Space');
  await expect(panel).toBeHidden();
});

test('latitude changes the projected trails while preserving the selected exposure', async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#passion-projects');
  await page.getByRole('button', { name: 'Bulb', exact: true }).click();
  const panel = page.locator('[data-art=bulb]');
  await expect(panel).toHaveAttribute('data-ready', 'true');
  const slider = panel.getByRole('slider', { name: /Latitude/ });
  const sky = panel.locator('canvas');
  const pixels = () => sky.evaluate((c: HTMLCanvasElement) => c.toDataURL().length);
  await expect(slider).toHaveValue('-32');
  const reset = (await panel.locator('[data-perth]').boundingBox())!;
  const track = (await slider.boundingBox())!;
  expect(reset.y + reset.height).toBeLessThanOrEqual(track.y);
  const perth = await pixels();
  await slider.press('End');
  await expect(slider).toHaveAttribute('aria-valuetext', '90 degrees north');
  await expect(sky).toHaveAccessibleName(/90° N, looking south/);
  await expect.poll(pixels).not.toBe(perth);
  const north = await pixels();
  await slider.press('Home');
  await expect(slider).toHaveValue('-90');
  await expect.poll(pixels).not.toBe(north);
  await slider.fill('0');
  await expect(slider).toHaveAttribute('aria-valuetext', 'Equator, 0 degrees');
  await expect(panel.locator('[data-pole]')).toContainText('on the horizon');
  await expect(panel.locator('output')).toHaveText('4 h 30 min');
  await panel.locator('[data-perth]').click();
  await expect(slider).toHaveValue('-32');
  await expect.poll(pixels).toBe(perth);
  await info.attach('Bulb', {
    body: await panel.screenshot({ type: 'jpeg', quality: 92, scale: 'css' }),
    contentType: 'image/jpeg',
  });
  await panel.locator('[data-time="15"]').click();
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('-31');
  await expect(panel.locator('output')).toHaveText('0 h 15 min');
  await slider.press('Space');
  await expect(panel.locator('[data-shutter]')).toHaveText('Pause exposure');
  await slider.press('End');
  await expect(panel.locator('[data-shutter]')).toHaveText('Pause exposure');
  await slider.press('Space');
  await expect(panel.locator('[data-shutter]')).toHaveText('Resume exposure');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('crossing the equator keeps the camera fixed and allows a traced star to set', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#passion-projects');
  await page.getByRole('button', { name: 'Bulb', exact: true }).click();
  const panel = page.locator('[data-art=bulb]');
  await expect(panel).toHaveAttribute('data-ready', 'true');
  const slider = panel.getByRole('slider', { name: /Latitude/ });
  const sky = panel.locator('canvas');
  const button = (name: string) => panel.getByRole('button', { name, exact: true });
  const lost = button('Trace another star');
  await button('Trace one star').click();
  await expect(lost).toBeHidden();
  for (const lat of [-1, 0, 1, 32]) {
    await slider.fill(String(lat));
    await expect(button('South')).toHaveAttribute('aria-pressed', 'true');
    await expect(sky).toHaveAccessibleName(/looking south, 20° above the horizon/);
  }
  await expect(lost).toBeVisible();
  await slider.fill('-32');
  await expect(lost).toBeHidden();
  await slider.fill('32');
  await button('North').click();
  await expect(sky).toHaveAccessibleName(/32° N, looking north/);
  await lost.click();
  await expect(lost).toBeHidden();
  await button('Overhead').press('Space');
  await expect(button('Overhead')).toHaveAttribute('aria-pressed', 'true');
  await slider.press('End');
  await expect(sky).toHaveAccessibleName(/90° N, looking straight up/);
  await slider.press('Home');
  await expect(sky).toHaveAccessibleName(/90° S, looking straight up/);
  await expect(panel.locator('output')).toHaveText('4 h 30 min');
});
