import { existsSync, readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { isPost, sitemapPaths } from './helpers';

// Applied learnings: each rule here was corrected by hand more than once.
// When a correction comes up a second time, add its pattern here so it fails the build.
//
// Private patterns (the employer name, store talk) live in .forbidden.local, which git ignores.
// check-dist reads the same file. Without it these tests still run on the public list below.
const PUBLIC_PATTERNS: [RegExp, string][] = [
  [/open to work|available for work|right team|engineering role/i, 'job-hunting copy on a brand page'],
  [/software engineer|support engineer|jobtitle/i, 'a job title on a brand page'],
  [/learning in public|build in public/i, 'a stock build-in-public phrase'],
  [/not adding features/i, 'the closing line that was dropped from the Pangu Terminal card and page'],
];
const localPatterns = existsSync('.forbidden.local')
  ? readFileSync('.forbidden.local', 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l): [RegExp, string] => [new RegExp(l.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), 'a private pattern'])
  : [];

test('site copy keeps to the rules', async ({ request }) => {
  if (localPatterns.length === 0) {
    // Without .forbidden.local (CI, a fresh clone) the employer name and store talk are not checked.
    test.info().annotations.push({ type: 'warning', description: 'no .forbidden.local, private patterns not checked' });
    console.warn('copy.spec: no .forbidden.local, private patterns not checked');
  }
  const problems: string[] = [];
  for (const path of await sitemapPaths(request)) {
    // Posts are John Alvin's own writing and are not held to the brand-page rules.
    if (isPost(path)) continue;
    const html = await (await request.get(path)).text();
    for (const [pattern, why] of [...PUBLIC_PATTERNS, ...localPatterns]) {
      if (pattern.test(html)) problems.push(`${path}: ${why}`);
    }
    if (html.includes('—')) problems.push(`${path}: an em dash`);
  }
  expect(problems, problems.join('\n')).toEqual([]);
});

test('post titles and descriptions keep to the identity rules', async ({ request }) => {
  const problems: string[] = [];
  for (const path of (await sitemapPaths(request)).filter(isPost)) {
    const html = await (await request.get(path)).text();
    const head = html.slice(0, html.indexOf('</head>'));
    for (const [pattern, why] of [...PUBLIC_PATTERNS.slice(0, 2), ...localPatterns]) {
      if (pattern.test(head)) problems.push(`${path}: ${why} in the page head`);
    }
  }
  expect(problems, problems.join('\n')).toEqual([]);
});
