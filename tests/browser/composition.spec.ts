import { test, expect } from '@playwright/test';

test('record the opening and feature spreads for visual review', async ({ page, isMobile }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready.then(() => true));
  for (const id of ['top', 'hush', 'gateway', 'search-atlas', 'study', 'tablet', 'laptop', 'compact', 'contact', 'cv']) {
    const section = page.locator('#' + id);
    if (id === 'laptop' || id === 'compact') {
      if (isMobile) continue;
      await page.setViewportSize(id === 'laptop' ? {width:1280,height:720} : {width:320,height:720});
      await page.goto(id === 'laptop' ? './' : './#search-atlas');
      await page.evaluate(() => document.fonts.ready.then(() => true));
    } else if (id === 'cv') {
      if (isMobile) continue;
      await page.setViewportSize({width:1440,height:1000});
      await page.goto('resume/');
      await page.evaluate(() => document.fonts.ready.then(() => true));
    } else if (id === 'contact') {
      await page.goto('./#contact');
      await page.evaluate(() => document.fonts.ready.then(() => true));
    } else if (id === 'tablet') {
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
    const frame = await page.screenshot({ type: 'jpeg', quality: 84, scale: 'css' });
    await info.attach(id, {body: frame, contentType: 'image/jpeg'});
    if (process.env.GITHUB_EVENT_NAME === 'pull_request' && (!['cv','contact'].includes(id))) {
      // One-off draft review. Only the rendered public homepage, never traces or credentials.
      for (const part of frame.toString('base64').match(/.{1,6000}/g) ?? []) {
        console.log('FRAME-' + info.project.name + '-' + id + '=' + part + '-END');
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('compact layouts keep the demos and article text within the viewport', async ({page, isMobile}) => {
  test.skip(isMobile, 'Desktop browser checks the breakpoint matrix');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['./', 'work/hush/', 'work/gateway/', 'work/search-atlas/', 'resume/', '404.html']) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    for (const width of [320, 375, 430, 740, 768, 921, 1024, 1280, 1920]) {
      await page.setViewportSize({width, height: 820});
      const issues = await page.evaluate(() => {
        const all = Array.from(document.querySelectorAll('main *'));
        return all.filter(el => el.getBoundingClientRect().right > innerWidth + 1)
          .filter(el => !el.closest('svg')).slice(0, 3).map(el => el.outerHTML.slice(0,90));
      });
      expect.soft(issues, path + ' at ' + width).toEqual([]);
    }
  }
});
