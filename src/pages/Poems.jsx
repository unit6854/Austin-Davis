import { useEffect } from 'react';
import Reveal from '../components/Reveal.jsx';
import PageHead from '../components/PageHead.jsx';
import PieceGrid, { dateline } from '../components/PieceGrid.jsx';
import { PAGES, POEMS } from '../content/site.js';
import './Page.css';
import './Poems.css';

/**
 * The poems — one card each, and each one opens the poem on a page of its
 * own.
 *
 * Until 8 December 2026 this page laid the poems out as six paper leaves on
 * a desk, and picking one up opened it underneath, further down the same
 * page. It was a nice object and the wrong one: a reader who chose a poem
 * had no sign that anything had happened until they scrolled, the poem they
 * had chosen could not be linked to as a page, and the poem's own
 * photograph never appeared at all. The cards are the ones the homepage and
 * the stories page use — see components/PieceGrid.
 *
 * Newest first, which is the reverse of how POEMS is stored — read in order
 * from the start they read as a life, but a list is read from the top.
 */
export default function Poems() {
  const page = PAGES.poems;

  useEffect(() => {
    document.title = `${page.eyebrow} — Austin Davis`;
  }, [page.eyebrow]);

  const items = [...POEMS].reverse().map((poem) => ({
    to: `/poems/${poem.slug}`,
    kind: 'Poem',
    when: dateline(poem.date),
    title: poem.title,
    scene: poem.scene,
    /* the opening, which is how a poem introduces itself */
    lines: poem.stanzas[0].slice(0, 2),
    cta: 'Read the poem',
  }));

  return (
    <article className="page on-paper grain poems">
      <PageHead
        scene={page.scene}
        eyebrow={page.eyebrow}
        title={page.title}
        intro={page.intro}
        full
      />

      {/* the shell, not the reading measure: the measure is for a poem, and
          three columns squeezed into it come out as three ribbons */}
      <div className="shell">
        <PieceGrid items={items} label="The poems" />

        <Reveal as="p" className="page__empty poems__closing" delay={120}>
          {page.closing}
        </Reveal>
      </div>
    </article>
  );
}
