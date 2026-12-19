import { test, expect } from '@playwright/test';
import { blockExternal, loadAllImages, sitemapPaths } from './helpers';

test('every page in the sitemap loads and is well formed', async ({ page, request }) => {
  await blockExternal(page);
  const paths = await sitemapPaths(request);
  expect(paths.length, 'the sitemap should list the home page, the posts and the other pages').toBeGreaterThan(10);

  const problems: string[] = [];
  let current = '';
  page.on('pageerror', (err) => problems.push(`${current}: script error: ${err.message}`));
  page.on('response', (res) => {
    if (new URL(res.url()).hostname === 'localhost' && res.status() >= 400) {
      problems.push(`${current}: ${res.status()} for ${res.url()}`);
    }
  });

  for (const path of paths) {
    current = path;
    const res = await page.goto(path);
    if (!res?.ok()) problems.push(`${path}: status ${res?.status()}`);
    if (!(await page.title()).trim()) problems.push(`${path}: empty <title>`);
    const h1 = await page.locator('h1').count();
    if (h1 !== 1) problems.push(`${path}: ${h1} h1 elements, expected 1`);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    if (!description?.trim()) problems.push(`${path}: no meta description`);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    if (!canonical?.endsWith(path)) problems.push(`${path}: canonical is ${canonical}`);

    await loadAllImages(page);
    const broken = await page.evaluate(() =>
      [...document.images].filter((img) => img.naturalWidth === 0).map((img) => img.getAttribute('src')),
    );
    for (const src of broken) problems.push(`${path}: broken image ${src}`);
  }
  expect(problems, problems.join('\n')).toEqual([]);
});

test('no page scrolls sideways on a phone', async ({ page, request }) => {
  await blockExternal(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const problems: string[] = [];
  for (const path of await sitemapPaths(request)) {
    await page.goto(path);
    await loadAllImages(page);
    const { scroll, width } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      width: window.innerWidth,
    }));
    if (scroll > width) problems.push(`${path}: ${scroll}px wide on a ${width}px screen`);

    // Hidden save files have no width, so load each one and measure again.
    for (const tab of await page.getByRole('tab').all()) {
      await tab.click();
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      if (wide > width) problems.push(`${path} ${await tab.getAttribute('id')}: ${wide}px wide on a ${width}px screen`);
    }
  }
  expect(problems, problems.join('\n')).toEqual([]);
});

test('an unknown address shows the 404 page with a way home', async ({ page }) => {
  const res = await page.goto('/this-page-does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('not found');
  await expect(page.locator('[data-path]')).toHaveText('/this-page-does-not-exist/');
  await page.getByRole('link', { name: 'Return Home' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('h1')).toContainText('John Alvin');
});
