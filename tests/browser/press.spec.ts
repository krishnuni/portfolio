import { test } from '@playwright/test';

test('review the public compositions', async ({ page, isMobile }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const capture = async (name: string) => {
    const frame = await page.screenshot({ type:'jpeg', scale:'css', quality: 84 });
    await info.attach(name, { body: frame, contentType: 'image/jpeg' });
    if (process.env.GITHUB_EVENT_NAME === 'pull_request') {
      for (const part of frame.toString('base64').match(/.{1,6000}/g) ?? []) {
        console.log('FRAME-' + info.project.name + '-' + name + '=' + part + '-END');
      }
    }
  };
  for (const id of ['top','hush','gateway','search-atlas']) {
    if (id !== 'top') {
      const el=page.locator('#'+id);
      await el.evaluate(el=>el.scrollIntoView());
      await el.locator('img:visible').evaluateAll(images=>Promise.all(images.map(image=>(image as HTMLImageElement).decode())));
      await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    }
    await capture(id);
  }
  if (!isMobile) {
    await page.setViewportSize({width:820,height:990});
    await page.goto('./');
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await capture('tablet');
    await page.goto('work/search-atlas/');
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await capture('case');
    await page.setViewportSize({width:1280,height:720});
    await page.goto('./');
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await capture('laptop');
    await page.setViewportSize({width:1440,height:970});
  }
  await page.emulateMedia({ reducedMotion:'no-preference' });
  await page.goto('./');
  await page.mouse.move(1220,430);
  await page.waitForTimeout(2440);
  await capture('live');
});
