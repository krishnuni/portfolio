import { test, expect } from '@playwright/test';

test('record the opening and feature spreads for visual review', async ({ page, isMobile }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready.then(() => true));
  for (const id of ['top', 'hush', 'gateway', 'search-atlas', 'about', 'study', 'tablet']) {
    const section = page.locator('#' + id);
    if (id === 'tablet') {
      if (isMobile) continue;
      await page.setViewportSize({width: 820, height: 940});
      await page.goto('./');
      await page.evaluate(() => document.fonts.ready.then(() => true));
    } else if (id === 'study') {
      await page.goto('work/search-atlas/');
      await page.evaluate(() => document.fonts.ready.then(() => true));
    } else if (id !== 'top') {
      await section.evaluate(el => el.scrollIntoView());
      await section.locator('img:visible').evaluateAll(images => Promise.all(images.map(image =>
        (image as HTMLImageElement).decode())));
    }
    const frame = await page.screenshot({ type: 'jpeg', quality: 80, scale: 'css' });
    await info.attach(id, {body: frame, contentType: 'image/jpeg'});
    if (process.env.GITHUB_EVENT_NAME === 'pull_request' && (id !== 'about' || !isMobile)) {
      // One-off draft review. Only the rendered public homepage, never traces or credentials.
      for (const part of frame.toString('base64').match(/.{1,6000}/g) ?? []) {
        console.log('FRAME-' + info.project.name + '-' + id + '=' + part + '-END');
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
