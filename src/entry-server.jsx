import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App.jsx';
import { PAGES, STORIES, POEMS, HERO, SOCIAL_LINKS, CONTACT, FOOTER } from './content/site.js';
import { SCENES, WIDTHS } from './components/PageBackground.jsx';
import { ABOUT_SCENE } from './pages/About.jsx';

/**
 * The build renders every route to real HTML — see scripts/prerender.js.
 * Nothing here runs in the browser.
 */

/**
 * Who is writing this, said once in a form a machine can read.
 *
 * Search engines and the answer engines built on them do not read a page
 * the way a reader does: they look for a statement of what the thing is and
 * who made it. Everything here is already on the site in English — the name,
 * the address, what he writes, where else he is — and nothing is claimed
 * that is not. `@id` is what lets a story say "by this person" and mean the
 * same person each time rather than a name that happens to match.
 *
 * The site's own URL is filled in by the prerenderer, which is the only
 * place that knows it.
 */
export function authorFor(site) {
  return {
    '@type': 'Person',
    '@id': `${site}/#austin`,
    name: FOOTER.name,
    url: `${site}/about`,
    email: `mailto:${CONTACT.email}`,
    jobTitle: 'Writer',
    description:
      'Austin Davis writes stories and poems about family, memory, loss, and the things we understand long after they happen.',
    knowsAbout: ['Writing', 'Poetry', 'Short stories', 'Memory', 'Grief', 'Family'],
    sameAs: [...SOCIAL_LINKS.map((s) => s.href), FOOTER.substack.href, 'https://adlogic.tech'],
  };
}

/**
 * The preload for a piece of writing's own photograph.
 *
 * The scenes a section shares are cut at the three widths every scene uses,
 * so naming the base path is enough. A piece's own picture carries widths of
 * its own — the widest is the source's size, because nothing is enlarged —
 * so it has to spell out the srcset, which must match what the element will
 * ask for or the browser fetches one file and the page then wants another.
 */
function preloadOf(scene) {
  if (!scene?.base) return undefined;
  const widths = scene.widths ?? WIDTHS;
  return {
    href: `${scene.base}-1280.webp`,
    srcset: widths.map((w) => `${scene.base}-${w}.webp ${w}w`).join(', '),
  };
}

/**
 * The picture a link to this address previews as — see scripts/og-images.mjs.
 *
 * Not the page's own photograph, which is WebP and 16:9. A preview wants
 * 1200x630 and, in several of the places a link gets pasted, still wants a
 * JPEG; and a bare photograph with no title on it says nothing about what
 * was linked. So every piece of writing has a card of its own with its name
 * set on its own picture, and everything else takes the site's card.
 */
const SITE_CARD = '/og/austin-davis.jpg';
const cardFor = (piece) => (piece.scene ? `/og/${piece.slug}.jpg` : SITE_CARD);

/** Every address the site answers on, with the head it should be served with. */
export const ROUTES = [
  {
    path: '/',
    title: 'Austin Davis — Stories about remembering how to live.',
    description:
      'Reflections on life, family, time, and the things we don’t understand until much later. Writing by Austin Davis.',
    image: HERO.photo.src,
    card: SITE_CARD,
    cardAlt: 'Austin Davis — writer, poet, storyteller.',
    /* the photograph the homepage opens on — the one picture on the site
       worth fetching before the bundle has parsed. It carries four widths of
       its own under a name of its own, so it is spelled out here rather
       than cut by the -<w>.webp convention the scenes use. */
    preload: { href: HERO.photo.src, srcset: HERO.photo.srcset },
  },
  /* The key is the address: PAGES.about is /about, PAGES['start-here'] is
     /start-here. A page with a `scene` stands on that photograph and
     preloads it; About stands on the wood, which is one file; Building and
     Contact's heading stand on no photograph at all, so there is nothing to
     preload and the road is what a link to them previews as. */
  ...Object.entries(PAGES).map(([key, page]) => {
    const scene = SCENES[page.scene];
    const onTheWood = key === 'about';

    return {
      path: `/${key}`,
      title: `${page.eyebrow} — Austin Davis`,
      description: page.intro,
      image: scene
        ? `${scene.base}-1280.webp`
        : onTheWood
          ? ABOUT_SCENE.src
          : `${SCENES.road.base}-1280.webp`,
      card: SITE_CARD,
      cardAlt: 'Austin Davis — writer, poet, storyteller.',
      /* the wood carries a srcset of its own, so the preload has to carry
         the same one — otherwise the browser fetches the 1280 cut here and
         the element then asks for whichever width it actually wants, and
         the page pays for two */
      preload:
        scene?.base ??
        (onTheWood ? { href: ABOUT_SCENE.src, srcset: ABOUT_SCENE.srcset } : undefined),
    };
  }),
  /* A piece of writing with a photograph of its own is previewed and
     preloaded with that photograph, not with the one its section shares —
     so a link to a poem shows the poem's picture, and the first screen
     fetches the file the page will actually ask for. */
  ...POEMS.map((poem) => ({
    path: `/poems/${poem.slug}`,
    title: `${poem.title} — Austin Davis`,
    /* the opening line stands in for a description, with the comma or full
       stop that ends it taken off so the credit reads on from it */
    description: `“${poem.stanzas[0][0].replace(/[,.;:—–-]+$/, '')}” — a poem by Austin Davis.`,
    image: `${(poem.scene ?? SCENES.poems).base}-1280.webp`,
    card: cardFor(poem),
    cardAlt: `${poem.title} — a poem by Austin Davis.`,
    preload: preloadOf(poem.scene) ?? SCENES.poems.base,
  })),
  ...STORIES.map((story) => ({
    path: `/stories/${story.slug}`,
    title: `${story.title} — Austin Davis`,
    description: story.description,
    image: `${(story.scene ?? SCENES.stories).base}-1280.webp`,
    card: cardFor(story),
    cardAlt: `${story.title} — a story by Austin Davis.`,
    published: story.date,
    preload: preloadOf(story.scene) ?? SCENES.stories.base,
  })),
  /* The page for an address that does not exist. Netlify serves 404.html
     for any path that is not a file, with a real 404 — see netlify.toml —
     and because the markup is the page the app would render, it hydrates
     cleanly instead of swapping the homepage out for it. */
  {
    path: '/404',
    title: 'Not here — Austin Davis',
    description: 'There is nothing at this address. The way back to the road is on the page.',
    image: `${SCENES.road.base}-1280.webp`,
    card: SITE_CARD,
    cardAlt: 'Austin Davis — writer, poet, storyteller.',
    preload: SCENES.road.base,
  },
];

/** the widths every scene is cut at, for the preload's srcset */
export const IMAGE_WIDTHS = WIDTHS;

/**
 * The page itself, said in the same machine-readable form — see authorFor.
 *
 * A story is an Article and a poem is a Poem, because they are not the same
 * object and the difference is the one thing a machine cannot infer from
 * the words. Every other address is a WebPage. All of them point at the one
 * Person above rather than repeating him, and the homepage carries the
 * WebSite so there is a single thing for the name of the site to belong to.
 */
export function schemaFor(route, site) {
  const author = { '@id': `${site}/#austin` };
  const url = site + route.path;

  const page = {
    '@type': 'WebPage',
    '@id': `${url}#page`,
    url,
    name: route.title,
    description: route.description,
    isPartOf: { '@id': `${site}/#site` },
    primaryImageOfPage: site + route.image,
    inLanguage: 'en-US',
  };

  const story = STORIES.find((s) => route.path === `/stories/${s.slug}`);
  if (story) {
    return [
      page,
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: story.title,
        description: story.description,
        datePublished: story.date,
        author,
        publisher: author,
        mainEntityOfPage: { '@id': `${url}#page` },
        image: site + route.image,
        articleSection: 'Stories',
        inLanguage: 'en-US',
      },
    ];
  }

  const poem = POEMS.find((p) => route.path === `/poems/${p.slug}`);
  if (poem) {
    return [
      page,
      {
        '@type': 'Poem',
        '@id': `${url}#poem`,
        name: poem.title,
        headline: poem.title,
        /* the opening, which is what a search result shows and what a
           reader recognises — not the whole poem, which belongs on the
           page and nowhere else */
        abstract: poem.stanzas[0].slice(0, 2).join(' / '),
        ...(poem.date ? { datePublished: poem.date } : null),
        author,
        publisher: author,
        mainEntityOfPage: { '@id': `${url}#page` },
        genre: 'Poetry',
        inLanguage: 'en-US',
      },
    ];
  }

  if (route.path === '/') {
    return [
      {
        '@type': 'WebSite',
        '@id': `${site}/#site`,
        url: site,
        name: 'Austin Davis',
        description: route.description,
        publisher: author,
        inLanguage: 'en-US',
      },
      { ...page, '@type': ['WebPage', 'CollectionPage'] },
      authorFor(site),
    ];
  }

  if (route.path === '/about') return [page, authorFor(site)];

  return [page];
}

export function render(url) {
  return renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
}
