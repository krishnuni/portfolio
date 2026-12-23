import { test } from '@playwright/test';

// Compare two compositions for the public index on this design branch only.
test('review lettering proofs', async ({ page, isMobile }, info) => {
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
  await capture('stacked');
  if (isMobile) {
    await page.addStyleTag({content:'.print{aspect-ratio:1.32}.moon-position{transform:translate(1040px,92px) scale(1.8)}.given{transform:translate(80px,-100px) scale(3.8)}.family{transform:translate(66px,375px) scale(2.44)}#near{display:none}.paths{transform:translate(-150px,90px) scale(1.1)}'});
  } else {
    await page.addStyleTag({content:'.given{transform:translate(55px,294px) scale(1.78)}.family{transform:translate(437px,294px) scale(1.78)}.moon-position{transform:translate(854px,153px) scale(.96)}.paths{transform:translate(0px,0px) scale(1,1.13)}.print g[clip-path="url(#near)"]{display:none}'});
  }
  await capture('alt');
});
