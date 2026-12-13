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
    }
  }
});
