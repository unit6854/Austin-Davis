import { useEffect } from 'react';
import Reveal from '../components/Reveal.jsx';
import PageHead from '../components/PageHead.jsx';
import PieceGrid, { dateline } from '../components/PieceGrid.jsx';
import { PAGES, STORIES } from '../content/site.js';
import './Page.css';
import './Poems.css';

/**
 * The stories.
 *
 * This was a list of titles with a date and a line under each until
 * 2026-12-09 — correct, and the only page on the site with no photograph
 * anywhere below its head, which made it read as an index rather than as a
 * shelf of things to pick up. It is the same wall of cards the poems page
 * is now, with each story's own photograph on it; the cards are a little
 * wider and their pictures keep more of the frame, because there are three
 * of them and they stand in one row.
 *
 * Newest first, which is how STORIES is stored.
 */
export default function Stories() {
  const page = PAGES.stories;

  useEffect(() => {
    document.title = `${page.eyebrow} — Austin Davis`;
  }, [page.eyebrow]);

  const items = STORIES.map((story) => ({
    to: `/stories/${story.slug}`,
    kind: 'Story',
    when: dateline(story.date),
    title: story.title,
    scene: story.scene,
    description: story.description,
    cta: story.cta,
  }));

  return (
    <article className="page on-paper grain">
      <PageHead
        scene={page.scene}
        eyebrow={page.eyebrow}
        title={page.title}
        intro={page.intro}
        full
      />

      <div className="shell">
        <PieceGrid items={items} label="The stories" ratio="4 / 3" />

        <Reveal as="p" className="page__empty poems__closing" delay={120}>
          {page.empty}
        </Reveal>
      </div>
    </article>
  );
}
