import { test, expect } from '@playwright/test';
import { blockExternal } from './helpers';

test.describe('navigation on a desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('the home page nav jumps to each section', async ({ page }) => {
    await blockExternal(page);
    await page.goto('/');
    for (const [label, id] of [['About', 'about'], ['Projects', 'projects'], ['Logs', 'logs']]) {
      await page.locator('.sv-nav').getByRole('link', { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`section#${id}`)).toBeInViewport();
    }
  });

  test('on other pages the nav goes to the home page sections and marks where you are', async ({ page }) => {
    await blockExternal(page);
    for (const [path, current] of [['/projects/pangu-terminal/', 'Projects'], ['/logs/hashing-api-keys-in-rails/', 'Logs']]) {
      await page.goto(path);
      const nav = page.locator('.sv-nav');
      await expect(nav.locator('[aria-current]')).toHaveText([current]);
      await nav.getByRole('link', { name: 'Projects', exact: true }).click();
      await expect(page).toHaveURL(/\/#projects$/);
      await expect(page.locator('section#projects')).toBeInViewport();
    }
  });

  test('the home page buttons and the latest log go where they say', async ({ page }) => {
    await blockExternal(page);
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Email me' }).first()).toHaveAttribute('href', /^mailto:.+@.+/);

    await page.getByRole('link', { name: 'Read how it works' }).click();
    await expect(page).toHaveURL(/\/projects\/pangu-terminal\/$/);
    await expect(page.locator('h1')).toContainText('Pangu');

    await page.goBack();
    const latest = page.locator('#logs a.sv-log-card');
    const title = (await latest.locator('.sv-log-card-title').textContent())!.trim();
    await latest.click();
    await expect(page).toHaveURL(/\/logs\/[^/]+\/$/);
    await expect(page.locator('h1')).toHaveText(title);
  });

  test('the Pangu Terminal page links out to the demo and the code', async ({ page }) => {
    await blockExternal(page);
    await page.goto('/projects/pangu-terminal/');
    await expect(page.getByRole('link', { name: 'Live demo' })).toHaveAttribute('href', 'https://panguterminal.ambalong.dev');
    await expect(page.getByRole('link', { name: 'Code on GitHub' })).toHaveAttribute('href', 'https://github.com/jambalong/pangu-terminal');
    await page.getByRole('link', { name: 'the schema' }).click();
    await expect(page).toHaveURL(/building-the-pangu-terminal-schema\/$/);
  });
});

// The nav wraps on a phone instead of hiding behind a menu button, so every link has to be there, with or without scripts.
for (const javaScriptEnabled of [true, false]) {
  test.describe(`navigation on a phone ${javaScriptEnabled ? 'with' : 'without'} JavaScript`, () => {
    test.use({ viewport: { width: 390, height: 844 }, javaScriptEnabled });

    test('every nav link shows, is big enough to tap and works', async ({ page }) => {
      await blockExternal(page);
      for (const path of ['/logs/hashing-api-keys-in-rails/', '/projects/pangu-terminal/', '/privacy/', '/no-such-page/']) {
        await page.goto(path);
        for (const label of ['ambalong.dev', 'About', 'Projects', 'Logs']) {
          const link = page.locator('.sv-nav').getByRole('link', { name: label, exact: true });
          await expect(link, `${label} on ${path}`).toBeInViewport({ ratio: 1 });
          expect((await link.boundingBox())!.height, `${label} on ${path}`).toBeGreaterThanOrEqual(44);
        }
        // With no scripts there must be no button that does nothing.
        if (!javaScriptEnabled) await expect(page.locator('.sv-nav button')).toBeHidden();
        await page.locator('.sv-nav').getByRole('link', { name: 'About', exact: true }).click();
        await expect(page).toHaveURL(/\/#about$/);
      }
    });
  });
}

test('the Figma posts give the prototype room on a phone and a desktop', async ({ page }) => {
  await blockExternal(page);
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const slug of ['a-reflection-on-the-app-design-process', 'what-designing-for-a-real-user-taught-me']) {
      await page.goto(`/logs/${slug}/`);
      const frame = page.locator('.figma-container iframe');
      await expect(frame).toHaveAttribute('src', /^https:\/\/embed\.figma\.com\//);
      const box = (await frame.boundingBox())!;
      expect(box.height).toBeGreaterThan(500);
      expect(box.width).toBeGreaterThan(width === 390 ? 300 : 600);
    }
  }
});

test.describe('code blocks in a post', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  test('the copy button copies the code and says so', async ({ page }) => {
    await blockExternal(page);
    await page.goto('/logs/hashing-api-keys-in-rails/');
    const wrapper = page.locator('.code-block-wrapper').first();
    await expect(wrapper).toBeVisible();
    // The button shows without hovering, because a phone cannot hover.
    await expect(wrapper.locator('.copy-btn')).toHaveCSS('opacity', '1');
    await expect(wrapper.locator('.code-lang')).toHaveText('ruby');
    const code = (await wrapper.locator('pre code').innerText()).trim();
    expect(code.length).toBeGreaterThan(0);

    await wrapper.locator('.copy-btn').click();
    await expect(wrapper.locator('.copy-btn')).toContainText('copied');
    expect((await page.evaluate(() => navigator.clipboard.readText())).trim()).toBe(code);
    await expect(wrapper.locator('.copy-btn')).toContainText('copy', { timeout: 4000 });
    await expect(wrapper.locator('.copy-btn')).not.toContainText('copied');
  });
});
