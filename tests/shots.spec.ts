import { mkdirSync } from 'node:fs';
import { test } from '@playwright/test';
import { loadAllImages, sitemapPaths } from './helpers';

// Not part of `npm test`. Run with `npm run shots` after a build.
// Saves a full-page screenshot of every page at desktop and phone width for the verify skill.
const DIR = process.env.SHOTS_DIR ?? '.review/verify';

test('screenshot every page at desktop and phone width', async ({ page, request }) => {
  test.setTimeout(180_000);
  mkdirSync(DIR, { recursive: true });
  const sizes = [
    { name: '1440', width: 1440, height: 900 },
    { name: '1280', width: 1280, height: 800 },
    { name: '390', width: 390, height: 844 },
  ];
  for (const path of await sitemapPaths(request)) {
    const slug = path === '/' ? 'home' : path.replace(/^\/|\/$/g, '').replaceAll('/', '-');
    for (const size of sizes) {
      await page.setViewportSize({ width: size.width, height: size.height });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await loadAllImages(page);
      // The hero fades in. Wait for it so the shot shows the finished page.
      await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
      await page.screenshot({ path: `${DIR}/${slug}-${size.name}.png`, fullPage: true });

      // The home page shows one save file at a time, so load each and shoot the picker.
      if (path === '/') {
        const tabs = page.getByRole('tab');
        for (let i = 0; i < (await tabs.count()); i++) {
          const tab = tabs.nth(i);
          const id = (await tab.getAttribute('id'))!.replace('slot-', '');
          await tab.click();
          await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
          await page.locator('#projects').screenshot({ path: `${DIR}/home-file-${id}-${size.name}.png` });
        }
      }
    }
  }
});
