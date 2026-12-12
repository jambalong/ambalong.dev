import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { blockExternal, sitemapPaths } from './helpers';

test('every internal link and in-page anchor resolves', async ({ page, request }) => {
  await blockExternal(page);
  const problems: string[] = [];
  const checked = new Map<string, string>(); // path -> html
  const htmlOf = async (path: string) => {
    if (!checked.has(path)) {
      const res = await request.get(path);
      checked.set(path, res.ok() ? await res.text() : '');
      if (!res.ok()) problems.push(`${path}: status ${res.status()}`);
    }
    return checked.get(path)!;
  };

  let linkCount = 0;
  for (const from of await sitemapPaths(request)) {
    await page.goto(from);
    const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')!));
    for (const href of hrefs) {
      if (/^(mailto:|tel:)/.test(href) || /^https?:\/\//.test(href) || href.startsWith('//')) continue;
      linkCount++;
      const url = new URL(href, `http://localhost${from}`);
      const html = await htmlOf(url.pathname);
      if (url.hash && html && !html.includes(`id="${url.hash.slice(1)}"`)) {
        problems.push(`${from}: ${href} points at a section that is not there`);
      }
    }
  }
  expect(linkCount, 'the crawl should have found links').toBeGreaterThan(30);
  expect(problems, problems.join('\n')).toEqual([]);
});

test('links that open a new tab use rel="noopener"', async ({ page, request }) => {
  await blockExternal(page);
  const problems: string[] = [];
  for (const path of await sitemapPaths(request)) {
    await page.goto(path);
    const rels = await page.$$eval('a[target="_blank"]', (as) =>
      as.map((a) => ({ href: a.getAttribute('href'), rel: a.getAttribute('rel') ?? '' })),
    );
    for (const { href, rel } of rels) {
      if (!rel.includes('noopener')) problems.push(`${path}: ${href} opens a tab without noopener`);
    }
  }
  expect(problems, problems.join('\n')).toEqual([]);
});

test('old addresses in public/_redirects lead to real places', async ({ request }) => {
  const rules = readFileSync('public/_redirects', 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => l.split(/\s+/));
  expect(rules.length).toBeGreaterThan(0);

  const slugs = (await sitemapPaths(request))
    .map((p) => p.match(/^\/logs\/([^/]+)\/$/)?.[1])
    .filter((s): s is string => !!s);

  const problems: string[] = [];
  for (const [from, to] of rules) {
    // `/blog/*` -> `/logs/:splat` must work for every post, so try each slug.
    const targets = to.includes(':splat') ? slugs.map((s) => to.replace(':splat', s + '/')) : [to];
    for (const target of targets) {
      const url = new URL(target, 'http://localhost');
      const res = await request.get(url.pathname);
      if (!res.ok()) {
        problems.push(`${from} -> ${target}: status ${res.status()}`);
        continue;
      }
      if (url.hash && !(await res.text()).includes(`id="${url.hash.slice(1)}"`)) {
        problems.push(`${from} -> ${target}: section is not on the page`);
      }
    }
  }
  expect(problems, problems.join('\n')).toEqual([]);
});
