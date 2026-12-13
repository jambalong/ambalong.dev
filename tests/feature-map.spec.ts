import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { sitemapPaths } from './helpers';

// docs/feature-map.md is how someone checks a change "like a visitor".
// A page added without a map entry, or an entry for a page that is gone, fails here.
test('docs/feature-map.md lists every page and nothing that is gone', async ({ request }) => {
  const map = readFileSync('docs/feature-map.md', 'utf8');
  const pages = await sitemapPaths(request);

  const missing = pages.filter((p) => !map.includes(`\`${p}\``));
  expect(missing, `Add these pages to docs/feature-map.md:\n${missing.join('\n')}`).toEqual([]);

  const listed = [...map.matchAll(/^\|\s*`(\/[^`]*)`/gm)].map((m) => m[1]);
  const stale = listed.filter((p) => !pages.includes(p));
  expect(stale, `These are in docs/feature-map.md but not on the site:\n${stale.join('\n')}`).toEqual([]);
});
