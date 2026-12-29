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
