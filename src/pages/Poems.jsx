import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import PageHead from '../components/PageHead.jsx';
import { PAGES, POEMS, formatDate } from '../content/site.js';
import './Page.css';
import './Poems.css';

/* the widths each poem's photograph is cut at — see content/site.js */
const CARD_WIDTHS = [880, 1280];

const srcSet = (base) =>
  CARD_WIDTHS.map((w) => `${base}-${w}.webp ${w}w`).join(', ');

/** 'January 2010' — the month is as precise as a card needs to be */
const dateline = (iso) => {
  if (!iso) return '';
  const d = formatDate(iso);
  return `${d.month} ${d.year}`;
};

/**
 * The poems — one card each, and each one opens the poem on a page of its
 * own.
 *
 * Until 8 December 2026 this page laid the poems out as six paper leaves on
 * a desk, and picking one up opened it underneath, further down the same
 * page. It was a nice object and the wrong one: a reader who chose a poem
 * had no sign that anything had happened until they scrolled, the poem they
 * had chosen could not be linked to as a page, and the poem's own
 * photograph never appeared at all. The cards here are the ones the
 * homepage uses, and each is a plain link to the poem's address.
 *
 * Newest first, which is the reverse of how POEMS is stored — read in order
 * from the start they read as a life, but a list is read from the top.
 */
export default function Poems() {
  const page = PAGES.poems;

  useEffect(() => {
    document.title = `${page.eyebrow} — Austin Davis`;
  }, [page.eyebrow]);

  const poems = [...POEMS].reverse();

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
        <ul className="poem-grid" aria-label="The poems">
          {poems.map((poem, i) => {
            const when = dateline(poem.date);

            return (
              <Reveal
                as="li"
                key={poem.slug}
                className="poem-grid__slot"
                delay={Math.min(i, 5) * 70}
              >
                <Link to={`/poems/${poem.slug}`} className="poem-card card">
                  {poem.scene ? (
                    <div className="poem-card__media frame">
                      <img
                        src={`${poem.scene.base}-880.webp`}
                        srcSet={srcSet(poem.scene.base)}
                        sizes="(min-width: 900px) 30vw, 92vw"
                        width="880"
                        height="880"
                        alt={poem.scene.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  ) : null}

                  <div className="poem-card__body">
                    <p className="entry-tag">
                      <span>Poem</span>
                      {when ? (
                        <>
                          <span className="entry-tag__dot" aria-hidden="true">
                            ·
                          </span>
                          <span>{when}</span>
                        </>
                      ) : null}
                    </p>

                    <h2 className="poem-card__title">{poem.title}</h2>

                    {/* the opening, which is how a poem introduces itself */}
                    <p className="poem-card__opening" aria-hidden="true">
                      {poem.stanzas[0].slice(0, 2).map((line) => (
                        <span key={line}>{line}</span>
                      ))}
                    </p>

                    <span className="read-trigger">
                      Read the poem
                      <svg width="22" height="8" viewBox="0 0 22 8" fill="none" aria-hidden="true">
                        <path
                          d="M0 4h20M16.5 1 20 4l-3.5 3"
                          stroke="currentColor"
                          strokeWidth="1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </ul>

        <Reveal as="p" className="page__empty poems__closing" delay={120}>
          {page.closing}
        </Reveal>
      </div>
    </article>
  );
}
