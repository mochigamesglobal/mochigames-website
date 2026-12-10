import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const { path, lang, alternatePath, alternateLang } of [
  { path: '/', lang: 'en', alternatePath: '/vi/', alternateLang: 'vi' },
  { path: '/vi/', lang: 'vi', alternatePath: '/', alternateLang: 'en' },
]) {
  test(`${path} renders in ${lang} without console errors or serious accessibility violations`, async ({ page }) => {
    const errors = [];
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);

    const switcher = page.locator('[data-language-switcher], .language-switcher');
    const languageLinks = page.locator('body a[hreflang]');
    if (await switcher.count() || await languageLinks.count()) {
      const hrefs = await switcher.locator('a[href]').or(languageLinks).evaluateAll(links =>
        links.map(link => link.href),
      );
      expect(hrefs, `Language switcher must link to ${alternateLang}`)
        .toContain(new URL(alternatePath, page.url()).href);
    }

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical'))
      .toEqual([]);
    expect(errors).toEqual([]);
  });
}
