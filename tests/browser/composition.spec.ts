import { test, expect } from '@playwright/test';

test('record the opening and feature spreads for visual review', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready.then(() => true));
  for (const id of ['top', 'hush', 'gateway', 'search-atlas', 'fold', 'needle', 'about']) {
    const section = page.locator('#' + id);
    if (id !== 'top') await section.evaluate((el) => el.scrollIntoView());
    if (id === 'fold') await expect(section.locator('[data-fold]')).toHaveClass(/fold-ready/);
    if (id === 'gateway') {
      await expect(section.locator('[data-crossing] canvas')).toHaveAttribute('data-ready', 'true');
    }
    await section.locator('img:visible').evaluateAll((images) =>
      Promise.all(
        images.map((image) => {
          // A nonzero layout box does not imply the lazy-loading threshold was reached.
          const img = image as HTMLImageElement;
          img.loading = 'eager';
          return img.decode();
        }),
      ),
    );
    await info.attach(id, {
      body: await page.screenshot({ type: 'jpeg', quality: 88, scale: 'css' }),
      contentType: 'image/jpeg',
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('the demos and article text stay within the viewport', async ({ page, isMobile }) => {
  const widths = isMobile ? [320, 375, 430, 740] : [741, 768, 921, 1024, 1280, 1920];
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
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const width of widths) {
      await page.setViewportSize({ width, height: 820 });
      const issues = await page.evaluate(() => {
        const all = Array.from(document.querySelectorAll('main *'));
        return all
          .filter((el) => !el.closest('svg') && el.getBoundingClientRect().right > innerWidth + 1)
          .slice(0, 3)
          .map((el) => el.outerHTML.slice(0, 90));
      });
      expect.soft(issues, path + ' at ' + width).toEqual([]);
    }
  }
});

test('the compact laptop opening includes all five project destinations', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const links = page.locator('.project-index a');
  await expect(links).toHaveCount(5);
  for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 });
});
