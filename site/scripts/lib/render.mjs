import { Eta } from 'eta';
import { assertPageSeo, pageSeo } from './seo.mjs';

const routes = {
  home: '/',
  about: '/about/',
  games: '/games/',
  services: '/services/',
  legal: '/legal/',
  privacy: '/privacy/',
  '404': '/404.html',
};

export function createPages(translations) {
  return ['en', 'vi'].flatMap(lang => Object.entries(routes).map(([name, path]) => {
    const url = lang === 'vi' ? '/vi' + path : path;
    const file = url.slice(1) + (url.endsWith('/') ? 'index.html' : '');
    return {
      ...translations[lang][name],
      lang,
      file,
      isNotFound: name === '404',
      seo: pageSeo(path, lang),
    };
  }));
}

export function createRenderer(views) {
  const eta = new Eta({ views, autoEscape: true });

  // Eta escapes the copy in the page template before insertion into the layout.
  return page => {
    const body = eta.render('./page', page);
    const html = eta.render('./layout', { ...page, body });
    assertPageSeo(html, page.seo);
    return html;
  };
}
