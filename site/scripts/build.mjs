import { cp, glob, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkDist } from './check-dist.mjs';
import { createPages, createRenderer } from './lib/render.mjs';
import { origin, renderRedirects, renderSitemap } from './lib/seo.mjs';
import { assertTranslationKeys, validateSchema } from './lib/validate.mjs';

const site = fileURLToPath(new URL('../', import.meta.url));
const dist = join(site, 'dist');
const src = join(site, 'src');

async function readJson(path) {
  return JSON.parse(await readFile(join(src, path), 'utf8'));
}

async function writeOutput(file, content) {
  const path = join(dist, file);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
}

async function build() {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });

  const games = await readJson('data/games.json');
  validateSchema(games, await readJson('data/games.schema.json'), 'games.json');

  const i18nSchema = await readJson('i18n/i18n.schema.json');
  const en = await readJson('i18n/en.json');
  const vi = await readJson('i18n/vi.json');
  validateSchema(en, i18nSchema, 'en.json');
  validateSchema(vi, i18nSchema, 'vi.json');
  assertTranslationKeys(en, vi);

  // Copy the legal assets directly; only templates and new styles are rendered.
  await cp(join(site, 'public'), dist, { recursive: true });
  const pages = createPages({ en, vi });
  const render = createRenderer(join(src, 'templates'));
  for (const page of pages) {
    await writeOutput(page.file, render(page));
  }

  const styles = (await Array.fromAsync(glob('**/*.css', { cwd: join(src, 'styles') }))).sort();
  const css = await Promise.all(styles.map(file => readFile(join(src, 'styles', file), 'utf8')));
  await writeOutput('css/site.css', css.join('\n'));
  await writeOutput('sitemap.xml', renderSitemap(pages));
  await writeOutput('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);

  const indexFiles = await Array.fromAsync(glob('**/index.html', { cwd: dist }));
  await writeOutput('_redirects', renderRedirects(indexFiles));
  await checkDist();
}

if (import.meta.main) {
  await build();
  console.log('Built site/dist');
}
