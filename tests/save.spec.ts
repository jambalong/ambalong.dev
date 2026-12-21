import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { blockExternal, sitemapPaths } from './helpers';

// The "Save file" home page and /links.

const FILES = ['Pangu Terminal', 'LunrFast', 'Aetherphone', 'Boot Cert Check', 'Chess'];

const shown = (page: Page) => page.locator('#projects [data-file]:visible h3');

test.describe('save file picker', () => {
  test('a click loads that save file and shows only it', async ({ page }) => {
    await blockExternal(page);
    await page.goto('/');
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveText(FILES.map((f) => new RegExp(f)));
    await expect(shown(page)).toHaveText(['Pangu Terminal']);

    await page.getByRole('tab', { name: /Aetherphone/ }).click();
    await expect(page.getByRole('tab', { name: /Aetherphone/ })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tab', { name: /Pangu Terminal/ })).toHaveAttribute('aria-selected', 'false');
    await expect(shown(page)).toHaveText(['Aetherphone']);
    await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'slot-aetherphone');
  });

  test('arrow keys, Home and End move between slots, and Enter loads one', async ({ page }) => {
    await blockExternal(page);
    await page.goto('/');
    const tab = (name: string) => page.getByRole('tab', { name: new RegExp(name) });
    await tab('Pangu Terminal').focus();

    await page.keyboard.press('ArrowRight');
    await expect(tab('LunrFast')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(tab('Chess')).toBeFocused();
    await page.keyboard.press('Home');
    await expect(tab('Pangu Terminal')).toBeFocused();
    await page.keyboard.press('End');
    await expect(tab('Chess')).toBeFocused();
    await expect(tab('Chess')).toHaveAttribute('tabindex', '0');

    await page.keyboard.press('Enter');
    await expect(tab('Chess')).toHaveAttribute('aria-selected', 'true');
    await expect(shown(page)).toHaveText(['Chess']);
  });
});

test('on a phone Pangu Terminal fills a row and the other four slots sit two to a row', async ({ page }) => {
  await blockExternal(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const grid = (await page.locator('[data-slots]').boundingBox())!;
  const slots = await Promise.all((await page.getByRole('tab').all()).map(async (t) => (await t.boundingBox())!));
  const [first, ...rest] = slots;
  expect(Math.abs(first.width - grid.width)).toBeLessThan(1);
  for (const slot of rest) expect(Math.abs(slot.width - grid.width / 2)).toBeLessThan(3);
  expect(rest[0].y).toBeGreaterThan(first.y);
  expect(rest[1].y).toBe(rest[0].y);
  expect(rest[3].y).toBe(rest[2].y);
  expect(rest[2].y).toBeGreaterThan(rest[0].y);
});

test('keyboard focus is drawn inside the boxes that clip it', async ({ page }) => {
  await blockExternal(page);
  await page.goto('/');
  for (const selector of ['.sv-slot >> nth=0', '.sv-slot >> nth=1', '.sv-continue-shot', 'a.sv-log-card']) {
    const el = page.locator(selector);
    await page.keyboard.press('Tab'); // the last input has to be a key for :focus-visible
    await el.focus();
    const offset = await el.evaluate((node) => parseFloat(getComputedStyle(node).outlineOffset));
    expect(offset, selector).toBeLessThan(0);
  }
});

test.describe('save files without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('every save file shows, one under another, with no dead slots', async ({ page }) => {
    await blockExternal(page);
    await page.goto('/');
    await expect(page.locator('[data-slots]')).toBeHidden();
    await expect(shown(page)).toHaveText(FILES);
    await expect(page.locator('[data-sound-toggle]')).toBeHidden();
  });
});

test.describe('8-bit sound', () => {
  test('is off by default and the choice is remembered', async ({ page }) => {
    await blockExternal(page);
    await page.goto('/');
    const toggle = page.getByRole('button', { name: '8-bit sound' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => localStorage.getItem('ambalong-sound'))).toBeNull();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => localStorage.getItem('ambalong-sound'))).toBe('on');

    await page.reload();
    await expect(page.getByRole('button', { name: '8-bit sound' })).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('button', { name: '8-bit sound' }).click();
    await expect(page.getByRole('button', { name: '8-bit sound' })).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => localStorage.getItem('ambalong-sound'))).toBeNull();
  });

  test('is a speaker icon on a phone, beside the nav links, and keeps its name', async ({ page }) => {
    await blockExternal(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    const toggle = page.getByRole('button', { name: '8-bit sound' });
    await expect(toggle.locator('svg')).toBeVisible();
    await expect(toggle.locator('span')).toBeHidden();
    const button = (await toggle.boundingBox())!;
    const link = (await page.locator('.sv-nav-link').last().boundingBox())!;
    expect(button.width).toBeGreaterThanOrEqual(44);
    expect(Math.abs(button.y - link.y)).toBeLessThan(4);

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(toggle.locator('span')).toBeVisible();
    await expect(toggle.locator('svg')).toBeHidden();
  });
});

test('the sound toggle still turns on and off when storage is blocked', async ({ page }) => {
  await blockExternal(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: '8-bit sound' });
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
});

test('/links centers the photo in its card', async ({ page }) => {
  await blockExternal(page);
  await page.goto('/links/');
  const middle = async (selector: string) => {
    const box = (await page.locator(selector).boundingBox())!;
    return box.x + box.width / 2;
  };
  expect(Math.abs((await middle('.sv-card .sv-photo')) - (await middle('.sv-card')))).toBeLessThan(2);
});

test('/links and the home page link to the privacy page, which covers the saved sound choice', async ({ page }) => {
  await blockExternal(page);
  for (const path of ['/', '/links/']) {
    await page.goto(path);
    await page.getByRole('link', { name: 'Privacy' }).click();
    await expect(page).toHaveURL(/\/privacy\/$/);
  }
  await expect(page.locator('main')).toContainText('8-bit sound');
});

test('/links lists the accounts in order', async ({ page }) => {
  await blockExternal(page);
  await page.goto('/links/');
  await expect(page.locator('[data-links] .sv-link-name')).toHaveText([
    'GitHub',
    'LinkedIn',
    'YouTube',
    'X',
    'TikTok',
    'Instagram',
    'itch.io',
    'Website',
  ]);
  for (const a of await page.locator('[data-links] a[href^="http"]').all()) {
    await expect(a).toHaveAttribute('rel', /noopener/);
  }
});

for (const path of ['/', '/links/']) {
  test(`${path} shows no location and no email address in its text`, async ({ page }) => {
    await blockExternal(page);
    await page.goto(path);
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/washington/i);
    expect(text).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
  });
}

test('no page mentions Washington', async ({ request }) => {
  const problems: string[] = [];
  for (const path of await sitemapPaths(request)) {
    if (/washington/i.test(await (await request.get(path)).text())) problems.push(path);
  }
  // The social card is an image, so check the page it is made from.
  if (/washington/i.test(readFileSync('scripts/og-card.html', 'utf8'))) problems.push('scripts/og-card.html');
  expect(problems).toEqual([]);
});
