export const origin = 'https://mochigames.online';

export function pageSeo(path, lang) {
  const en = new URL(path, origin).href;
  const vi = new URL('/vi' + path, origin).href;
  return { canonical: lang === 'vi' ? vi : en, alternates: { en, vi, 'x-default': en } };
}

// Check the rendered head so missing template tags fail the build.
export function assertPageSeo(html, { canonical, alternates }) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
  const links = Array.from(head.matchAll(/<link\s+([^>]+)>/gi), ([, attributes]) =>
    Object.fromEntries(Array.from(attributes.matchAll(/([\w-]+)\s*=\s*(['"])(.*?)\2/g),
      ([, name, , value]) => [name.toLowerCase(), value])),
  );

  const canonicals = links.filter(({ rel }) => rel === 'canonical');
  if (canonicals.length !== 1 || canonicals[0].href !== canonical) {
    throw new Error(`Missing, duplicate or incorrect canonical for ${canonical}`);
  }

  for (const [lang, href] of Object.entries(alternates)) {
    const tags = links.filter(({ rel, hreflang }) => rel === 'alternate' && hreflang === lang);
    if (tags.length !== 1 || tags[0].href !== href) {
      throw new Error(`Missing, duplicate or incorrect hreflang "${lang}" for ${canonical}`);
    }
  }
}

// Exclude error pages from discovery while keeping their metadata in the HTML.
export function renderSitemap(pages) {
  const urls = pages.filter(page => !page.isNotFound).map(({ seo }) => {
    const alternates = Object.entries(seo.alternates).map(([lang, href]) =>
      `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}" />`,
    );
    return ['  <url>', `    <loc>${seo.canonical}</loc>`, ...alternates, '  </url>'].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export function renderRedirects(indexFiles) {
  const rules = [...indexFiles].sort().flatMap(file => {
    const directory = '/' + file.slice(0, -'index.html'.length);
    const proxy = `${directory} /${file} 200`;
    return directory === '/' ? [proxy] : [proxy, `${directory.slice(0, -1)} ${directory} 301`];
  });
  return rules.join('\n') + '\n';
}
