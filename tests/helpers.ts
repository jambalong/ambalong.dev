import type { APIRequestContext, Page } from '@playwright/test';

/** Every page the site lists in its sitemap, as paths like `/logs/some-post/`. */
export async function sitemapPaths(request: APIRequestContext): Promise<string[]> {
  const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const index = await (await request.get('/sitemap-index.xml')).text();
  const paths: string[] = [];
  for (const map of locs(index)) {
    paths.push(...locs(await (await request.get(map)).text()));
  }
  return paths.sort();
}

/** Posts are John Alvin's own writing, so some copy rules (em dashes) do not apply to them. */
export const isPost = (path: string) => /^\/logs\/[^/]+\/$/.test(path);

/** Keep tests off the network beyond the local server (fonts, GoatCounter, Figma embeds). */
export async function blockExternal(page: Page) {
  await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
}

/** Load every lazy image and wait for it, so a broken image is seen instead of skipped. */
export async function loadAllImages(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      [...document.images].map((img) => {
        img.loading = 'eager';
        return img.decode().catch(() => undefined);
      }),
    ),
  );
}
