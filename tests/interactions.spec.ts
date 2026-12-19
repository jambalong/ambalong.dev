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

  test('on other pages the nav shows its links and hides the phone menu button', async ({ page }) => {
    await blockExternal(page);
    await page.goto('/projects/pangu-terminal/');
    await expect(page.locator('.nav-menu-btn')).toBeHidden();
    await expect(page.locator('.nav-links').getByRole('link', { name: 'Projects', exact: true })).toHaveAttribute('href', '/#projects');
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

test.describe('navigation on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the menu button opens the links, a link closes them, and Escape closes them', async ({ page }) => {
    await blockExternal(page);
    // The home page has its own nav with no menu button, so this runs on a page that keeps the old one.
    await page.goto('/projects/pangu-terminal/');
    const button = page.locator('.nav-menu-btn');
    const links = page.locator('#nav-links');

    await expect(button).toBeVisible();
    await expect(links).toBeHidden();
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(links).toBeVisible();

    // A link closes the menu before it leaves the page.
    await links.getByRole('link', { name: 'Projects' }).evaluate((a) => a.addEventListener('click', (e) => e.preventDefault()));
    await links.getByRole('link', { name: 'Projects' }).click();
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await button.click();
    await expect(links).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toBeFocused();
  });
});

test.describe('navigation on a phone without JavaScript', () => {
  test.use({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });

  test('the nav links are shown instead of a dead menu button', async ({ page }) => {
    await blockExternal(page);
    await page.goto('/projects/pangu-terminal/');
    await expect(page.locator('.nav-menu-btn')).toBeHidden();
    await expect(page.locator('#nav-links').getByRole('link', { name: 'About' })).toBeVisible();
  });
});

test.describe('code blocks in a post', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

  test('the copy button copies the code and says so', async ({ page }) => {
    await blockExternal(page);
    await page.goto('/logs/hashing-api-keys-in-rails/');
    const wrapper = page.locator('.code-block-wrapper').first();
    await expect(wrapper).toBeVisible();
    const code = (await wrapper.locator('pre code').innerText()).trim();
    expect(code.length).toBeGreaterThan(0);

    await wrapper.locator('.copy-btn').click();
    await expect(wrapper.locator('.copy-btn')).toContainText('copied');
    expect((await page.evaluate(() => navigator.clipboard.readText())).trim()).toBe(code);
    await expect(wrapper.locator('.copy-btn')).toContainText('copy', { timeout: 4000 });
    await expect(wrapper.locator('.copy-btn')).not.toContainText('copied');
  });
});
