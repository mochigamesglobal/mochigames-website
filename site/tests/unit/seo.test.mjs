import assert from 'node:assert/strict';
import test from 'node:test';
import { assertPageSeo, pageSeo, renderRedirects, renderSitemap } from '../../scripts/lib/seo.mjs';

const alternates = {
  en: 'https://mochigames.online/',
  vi: 'https://mochigames.online/vi/',
  'x-default': 'https://mochigames.online/',
};

test('home SEO pairs EN and VI with self-canonicals and EN as x-default', () => {
  assert.deepEqual(pageSeo('/', 'en'), { canonical: alternates.en, alternates });
  assert.deepEqual(pageSeo('/', 'vi'), { canonical: alternates.vi, alternates });
});

test('rendered SEO validation rejects a missing x-default', () => {
  const html = `<head>
    <link rel="canonical" href="${alternates.vi}">
    <link rel="alternate" hreflang="en" href="${alternates.en}">
    <link rel="alternate" hreflang="vi" href="${alternates.vi}">
  </head>`;
  const seo = pageSeo('/', 'vi');
  assert.throws(() => assertPageSeo(html, seo), /hreflang "x-default"/);
  assert.doesNotThrow(() => assertPageSeo(html.replace('</head>',
    `<link rel="alternate" hreflang="x-default" href="${alternates['x-default']}"></head>`), seo));
});

test('sitemap lists both locales and their alternates, excluding 404 pages', () => {
  const sitemap = renderSitemap([
    { seo: pageSeo('/', 'en') },
    { seo: pageSeo('/', 'vi') },
    { seo: pageSeo('/404.html', 'vi'), isNotFound: true },
  ]);

  const entries = Array.from(sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g), ([, entry]) => entry);
  assert.equal(entries.length, 2);
  for (const [index, lang] of ['en', 'vi'].entries()) {
    assert.ok(entries[index].includes(`<loc>${alternates[lang]}</loc>`));
    for (const [code, href] of Object.entries(alternates)) {
      assert.ok(entries[index].includes(`<xhtml:link rel="alternate" hreflang="${code}" href="${href}" />`));
    }
  }
  assert.doesNotMatch(sitemap, /404\.html/);
});

test('_redirects generates directory proxies and permanent slash redirects', () => {
  assert.equal(renderRedirects(['vi/index.html', 'index.html', 'about/index.html']), [
    '/about/ /about/index.html 200',
    '/about /about/ 301',
    '/ /index.html 200',
    '/vi/ /vi/index.html 200',
    '/vi /vi/ 301',
    '',
  ].join('\n'));
});
