import { expect, test } from '@playwright/test';
import { manifest } from '../../scripts/check-dist.mjs';

const stylesheetPath = '/assets/styles.css';
const inlineOnlyPath = '/USERDATADELETIONPOLICY.html';

for (const path of Object.keys(manifest).filter(path => path.endsWith('.html'))) {
  test(`${path} renders with styles and without CSP violations`, async ({ page, request }) => {
    test.skip(!process.env.CI && !process.env.E2E_NETWORK,
      'Legal render checks require network access to Google Fonts.');

    const cspMessages = [];
    const stylesheets = [];
    page.on('console', message => {
      if (/content.security.policy|\bCSP\b/i.test(message.text())) cspMessages.push(message.text());
    });
    page.on('response', response => {
      if (new URL(response.url()).pathname === stylesheetPath &&
          response.request().resourceType() === 'stylesheet') {
        stylesheets.push(response);
      }
    });
    await page.addInitScript(() => {
      window.cspViolations = [];
      document.addEventListener('securitypolicyviolation', event => {
        window.cspViolations.push(`${event.effectiveDirective}: ${event.blockedURI}`);
      });
    });

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    const cspHeaders = (await response.headersArray())
      .filter(({ name }) => name.toLowerCase() === 'content-security-policy')
      .flatMap(({ value }) => value.split(','))
      .filter(value => value.trim());
    expect(cspHeaders).toHaveLength(1);

    if (path === inlineOnlyPath) {
      // The preserved deletion policy uses inline styles.
      await expect(page.locator('style').first()).toBeAttached();
      expect((await request.get(stylesheetPath, { maxRedirects: 0 })).status()).toBe(200);
    } else {
      const stylesheetUrl = new URL(stylesheetPath, page.url()).href;
      expect(stylesheets.filter(asset => asset.url() === stylesheetUrl).map(asset => asset.status()))
        .toEqual([200]);
    }

    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    expect(await page.evaluate(() => window.cspViolations)).toEqual([]);
    expect(cspMessages).toEqual([]);
  });
}
