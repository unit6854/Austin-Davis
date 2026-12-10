/**
 * Writes a real HTML file for every address the site answers on.
 *
 * The site stays a single-page app once it is running — the page transitions,
 * the momentum, the seasons all still work — but the first thing a browser or
 * a link scraper receives is a finished page with the right title, the right
 * description and the writing already in it. Without this, every URL served
 * the same empty shell and a link to a story previewed as the homepage.
 *
 * Run by `npm run build` after the client and server bundles are built.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const dist = join(root, 'dist');

/* Netlify sets URL to the site's own address at build time, and
   DEPLOY_PRIME_URL to the branch preview's — a preview should name itself in
   its canonical rather than claim to be the live site, so the preview wins
   when it is the one being built. The last fallback is the real domain, so a
   build run anywhere else still writes correct canonicals instead of leaving
   every page without one. */
const SITE =
  process.env.URL || process.env.DEPLOY_PRIME_URL || 'https://austinrdavis.com';

const { ROUTES, IMAGE_WIDTHS, render, schemaFor } = await import(
  pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href
);

/* the dates, for the sitemap — read from the content itself, not restated */
const { STORIES, POEMS } = await import(
  pathToFileURL(join(root, 'src', 'content', 'site.js')).href
);

const shell = readFileSync(join(dist, 'index.html'), 'utf8');

const escape = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

function headFor(route) {
  const { path, title, description, card, cardAlt, published } = route;
  const url = SITE ? SITE.replace(/\/$/, '') + path : '';
  const absolute = (asset) => (SITE ? SITE.replace(/\/$/, '') + asset : asset);

  /* A story is the one thing here that is an article in the sense Open Graph
     means: a piece published on a date by a person. Everything else — the
     sections, the pages about him, the poems — is a page of a site. */
  const article = path.startsWith('/stories/');
  const preview = absolute(card);
  const alt = cardAlt ?? title;

  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    `<meta name="author" content="Austin Davis" />`,
    /* Say it rather than leave it to the default. max-image-preview:large is
       what lets a result carry the picture at a size worth looking at, and
       max-snippet:-1 lets it quote as much of the writing as it wants to —
       both of which are the point of a site made of writing and pictures. */
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    url ? `<link rel="canonical" href="${escape(url)}" />` : '',
    `<meta property="og:type" content="${article ? 'article' : 'website'}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:image" content="${escape(preview)}" />`,
    /* The size, said outright. A scraper that does not have to fetch the
       file to find out lays the card out on the first pass instead of
       showing a small one and correcting itself. */
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escape(alt)}" />`,
    url ? `<meta property="og:url" content="${escape(url)}" />` : '',
    `<meta property="og:site_name" content="Austin Davis" />`,
    `<meta property="og:locale" content="en_US" />`,
    article && published
      ? `<meta property="article:published_time" content="${escape(published)}" />`
      : '',
    article ? `<meta property="article:author" content="Austin Davis" />` : '',
    article ? `<meta property="article:section" content="Stories" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escape(title)}" />`,
    `<meta name="twitter:description" content="${escape(description)}" />`,
    `<meta name="twitter:image" content="${escape(preview)}" />`,
    `<meta name="twitter:image:alt" content="${escape(alt)}" />`,
    jsonLdFor(route),
  ]
    .filter(Boolean)
    .join('\n    ');
}

/* What the page is, and who wrote it, in the one form search engines and
   the answer engines built on them actually parse. It is not executable —
   the type is application/ld+json — so the site's script-src stays closed.
   Everything in it is already on the page in English; see entry-server. */
function jsonLdFor(route) {
  const site = SITE.replace(/\/$/, '');
  const graph = schemaFor(route, site);
  if (!graph?.length) return '';

  const payload = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });

  /* `<` cannot appear raw inside a script element, whatever the type */
  return `<script type="application/ld+json">${payload.replaceAll('<', '\\u003c')}</script>`;
}

/* Every page used to carry the homepage's image preload, because there was
   only ever one HTML file. Now that each route has its own, each one preloads
   the picture its own first screen actually shows — a story page was fetching
   a third of a megabyte of road it never puts on screen. */
const PRELOAD_BLOCK = /\n\s*<link\s+rel="preload"\s+as="image"[\s\S]*?\/>/;

/* `preload` is one of three things:
     a string        a base path cut at every width, `<base>-<w>.webp`
     { href }        a picture served at one size only
     { href, srcset} a picture with widths of its own — the hero and the
                     wood on About, neither of which follows the
                     -<w>.webp naming

   Whatever comes out has to match what the component will actually ask for,
   srcset and sizes included, or the browser fetches one file on the preload
   and a different one when the element arrives — which is slower than not
   preloading at all. */
function preloadFor(preload) {
  if (!preload) return '';

  const named = typeof preload === 'object';
  const href = named ? preload.href : `${preload}-1280.webp`;
  const srcset = named
    ? preload.srcset
    : IMAGE_WIDTHS.map((w) => `${preload}-${w}.webp ${w}w`).join(', ');

  return [
    '',
    '    <link',
    '      rel="preload"',
    '      as="image"',
    `      href="${href}"`,
    srcset ? `      imagesrcset="${srcset}"` : '',
    srcset ? '      imagesizes="100vw"' : '',
    '      fetchpriority="high"',
    '    />',
  ]
    .filter(Boolean)
    .join('\n');
}

/* The shell's own head carries the homepage's tags; each page swaps in its
   own. index.html marks the block for us, which is steadier than matching on
   whichever tag happens to come last — and if the marks are ever lost, this
   throws rather than silently doing nothing. */
const TEMPLATE_HEAD = /<!-- head:start[\s\S]*?<!-- head:end -->/;

if (!TEMPLATE_HEAD.test(shell)) {
  throw new Error(
    'prerender: could not find <!-- head:start --> … <!-- head:end --> in dist/index.html',
  );
}

if (!PRELOAD_BLOCK.test(shell)) {
  throw new Error(
    'prerender: could not find the image preload in dist/index.html — has index.html changed?',
  );
}

let written = 0;

for (const route of ROUTES) {
  const markup = render(route.path);

  const page = shell
    .replace(TEMPLATE_HEAD, headFor(route))
    .replace(PRELOAD_BLOCK, preloadFor(route.preload))
    .replace('<div id="root"></div>', `<div id="root">${markup}</div>`);

  /* Two files per route. Static hosts disagree about how to resolve an
     extensionless path: some look for <path>.html, some for
     <path>/index.html, and a host that finds neither falls through to the
     single-page rewrite and serves the homepage for a story — which is the
     whole problem this is here to solve. Writing both leaves nothing to
     disagree about. */
  const targets =
    route.path === '/'
      ? [join(dist, 'index.html')]
      : [join(dist, route.path, 'index.html'), join(dist, `${route.path}.html`)];

  for (const file of targets) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, page);
  }

  written += 1;
  console.log('  prerendered', route.path);
}

console.log(`prerender: ${written} pages written`);

/* ---------------------------------------------------------------------------
   The sitemap, from the same list the pages were written from — so a route
   cannot be added without appearing in it. /404 is left out: it is a page
   the host serves for addresses that do not exist, not an address itself.
   --------------------------------------------------------------------------- */

const base = SITE.replace(/\/$/, '');

/* A piece carries the date it was published, and that is the only honest
   lastmod on this site: a page about Austin has no date of its own, and
   inventing today's for it every build teaches a crawler to ignore the
   field. The homepage changes when the newest piece does, because that is
   what it leads with. */
const DATES = Object.fromEntries(
  [...STORIES, ...POEMS].filter((p) => p.date).map((p) => [p.slug, p.date]),
);
const newest = Object.values(DATES).sort().at(-1);

function lastmod(route) {
  const slug = route.path.split('/').at(-1);
  const date = route.path === '/' ? newest : DATES[slug];
  return date ? `<lastmod>${date}</lastmod>` : '';
}

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...ROUTES.filter((route) => route.path !== '/404').map(
    (route) => `  <url><loc>${escape(base + route.path)}</loc>${lastmod(route)}</url>`,
  ),
  '</urlset>',
  '',
].join('\n');

writeFileSync(join(dist, 'sitemap.xml'), sitemap);
console.log('sitemap: written');

/* ---------------------------------------------------------------------------
   /llms.txt — the same list again, in the plainest form there is.

   An assistant asked about Austin, or asked to find a poem of his, fetches
   a page and gets a React document with a seasonal background in it. This
   is the site stated once, in Markdown, from the same ROUTES the pages and
   the sitemap are written from — so it cannot drift from what is actually
   published. It says what each address is, in the words already on it.

   Nothing here is private: every line of it is on a public page.
   --------------------------------------------------------------------------- */

const section = (heading, routes) =>
  routes.length
    ? [
        `## ${heading}`,
        '',
        ...routes.map((r) => `- [${r.title.replace(/ — Austin Davis$/, '')}](${base}${r.path}): ${r.description}`),
        '',
      ]
    : [];

const isStory = (r) => r.path.startsWith('/stories/');
const isPoem = (r) => r.path.startsWith('/poems/');
const isPage = (r) => !isStory(r) && !isPoem(r) && r.path !== '/' && r.path !== '/404';

const llms = [
  '# Austin Davis',
  '',
  '> Stories, poems and reflections about family, memory, loss, and the things we',
  '> understand long after they happen. Written by Austin Davis, a writer in',
  '> Nashville, Tennessee. Everything on the site is free to read.',
  '',
  `Home: ${base}/`,
  `Contact: austin@adlogic.tech`,
  '',
  ...section('Pages', ROUTES.filter(isPage)),
  ...section('Stories', ROUTES.filter(isStory)),
  ...section('Poems', ROUTES.filter(isPoem)),
].join('\n');

writeFileSync(join(dist, 'llms.txt'), llms);
console.log('llms.txt: written');
