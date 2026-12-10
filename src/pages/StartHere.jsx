import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import PageHead from '../components/PageHead.jsx';
import { PAGES, START_HERE, STORIES, POEMS, formatDate } from '../content/site.js';
import { minutesFor, numberWord } from '../lib/reading.js';
import { glideTo } from '../lib/momentum.js';
import './Page.css';
import './StartHere.css';

const CARD_WIDTHS = [880, 1280];
const srcSet = (base) => CARD_WIDTHS.map((w) => `${base}-${w}.webp ${w}w`).join(', ');

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Everything Austin has published, as one table.
 *
 * The story that is pinned to the front comes first (START_HERE.first), the
 * other stories follow, and then the poems newest first. Nothing is listed
 * by hand: a poem published tomorrow is on this page tomorrow.
 */
function buildTable() {
  const stories = [
    STORIES.find((s) => s.slug === START_HERE.first),
    ...STORIES.filter((s) => s.slug !== START_HERE.first),
  ].filter(Boolean);

  const asStory = (story) => ({
    key: `story-${story.slug}`,
    to: `/stories/${story.slug}`,
    kind: 'Story',
    title: story.title,
    scene: story.scene,
    line: story.description,
    when: story.date ? `${formatDate(story.date).month} ${formatDate(story.date).year}` : '',
    minutes: minutesFor(story.stanzas),
    cta: story.cta,
    ratio: '16 / 9',
    note: story.slug === START_HERE.first ? START_HERE.firstNote : null,
  });

  const asPoem = (poem) => ({
    key: `poem-${poem.slug}`,
    to: `/poems/${poem.slug}`,
    kind: 'Poem',
    title: poem.title,
    scene: poem.scene,
    /* a poem introduces itself with its own first line */
    line: poem.stanzas[0][0],
    when: poem.date ? `${formatDate(poem.date).month} ${formatDate(poem.date).year}` : '',
    minutes: minutesFor(poem.stanzas),
    cta: 'Read the poem',
    ratio: '4 / 3',
    note: null,
  });

  /* One story, then a poem, then a story. The two columns are cut from
     this by alternating, so each column holds a mix rather than one of them
     being all the stories; stacked on a phone it comes out stories first
     and the poems behind them, which is the order to meet somebody in. */
  const poems = [...POEMS].reverse().map(asPoem);
  const table = [];
  stories.forEach((story, i) => {
    table.push(asStory(story));
    if (poems[i]) table.push(poems[i]);
  });
  return [...table, ...poems.slice(stories.length)];
}

/** which answer to "how long have you got" a piece belongs to */
const matches = (piece, filter) => {
  if (filter === 'short') return piece.minutes <= 2;
  if (filter === 'long') return piece.minutes >= 3;
  return true;
};

/**
 * Start Here — the page a video description points at.
 *
 * Until 2026-12-09 it was a column of doors: a title, a line, an arrow, no
 * pictures. It said the right things and invited nobody in. It is a table
 * now, with everything laid out on it face up: a question at the top about
 * how much time the reader has, which is the one question somebody arriving
 * cold can answer without knowing anything about the writing, and then the
 * whole of it in two staggered columns, each piece on its own card with its
 * own photograph and the honest number of minutes it takes.
 *
 * Choosing an answer dims what it rules out rather than removing it — the
 * table never reflows under the reader's hand, and nothing disappears
 * because somebody said they were in a hurry. And for anyone who would
 * rather not choose at all, the site picks one and walks them to it.
 */
export default function StartHere() {
  const page = PAGES['start-here'];
  const [filter, setFilter] = useState('all');
  const [chosen, setChosen] = useState(null);
  const deckRef = useRef(null);

  const table = useMemo(buildTable, []);
  const shown = table.filter((piece) => matches(piece, filter));

  useEffect(() => {
    document.title = `${page.eyebrow} — Austin Davis`;
  }, [page.eyebrow]);

  /* the two columns, fixed at build: the right one hangs lower than the
     left, which is what makes a table of cards look laid out rather than
     filed. Dimming, not removing, is what keeps them where they are. */
  const columns = [
    table.filter((_, i) => i % 2 === 0),
    table.filter((_, i) => i % 2 === 1),
  ];

  /** pick one of whatever is on show, say so, and walk the page to it */
  const pick = () => {
    const pool = shown.length ? shown : table;
    const piece = pool[Math.floor(Math.random() * pool.length)];
    setChosen(piece.key);

    requestAnimationFrame(() => {
      const card = deckRef.current?.querySelector(`[data-piece="${piece.key}"]`);
      if (!card) return;
      const top = window.scrollY + card.getBoundingClientRect().top;
      glideTo(Math.max(0, top - window.innerHeight * 0.26));
    });
  };

  return (
    <article className="page on-paper grain start">
      <PageHead
        scene={page.scene}
        eyebrow={page.eyebrow}
        title={page.title}
        intro={page.intro}
        full
      />

      <div className="shell">
        {/* ---------- the question ---------- */}
        <Reveal className="start-ask">
          <h2 className="start-ask__question">{START_HERE.question}</h2>

          <div className="start-ask__row">
            <div className="start-ask__pills" role="tablist" aria-label={START_HERE.question}>
              {START_HERE.filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  className="pill"
                  aria-selected={filter === f.id}
                  onClick={() => {
                    setFilter(f.id);
                    setChosen(null);
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button type="button" className="start-ask__dice" onClick={pick}>
              {START_HERE.surprise}
            </button>
          </div>

          {/* what the answer left on the table, said plainly */}
          <p className="hand start-ask__count" aria-live="polite">
            {filter === 'all'
              ? `All ${numberWord(table.length)} of them.`
              : `${cap(numberWord(shown.length))} of the ${numberWord(table.length)}.`}
          </p>
        </Reveal>

        {/* ---------- the table ---------- */}
        <div className="start-deck" ref={deckRef}>
          {columns.map((column, c) => (
            <div className="start-deck__column" key={c}>
              {column.map((piece, i) => {
                const dim = !matches(piece, filter);
                const isChosen = chosen === piece.key;

                return (
                  /* The reveal is the slot, and the card is inside it.
                     They cannot be the same element: a revealed thing ends
                     at `transform: none`, which would take the tilt off
                     every card the moment it arrived. */
                  <Reveal
                    key={piece.key}
                    className="start-deck__slot"
                    data-piece={piece.key}
                    delay={Math.min(i, 4) * 70}
                  >
                   <article
                    className={`door card${dim ? ' is-dim' : ''}${isChosen ? ' is-chosen' : ''}`}
                    /* a hair off square, alternating, so the cards sit on
                       the page like paper rather than like a spreadsheet */
                    style={{ '--tilt': `${(c + i) % 2 === 0 ? -0.55 : 0.5}deg` }}
                   >
                    <Link to={piece.to} className="door__link">
                      <div
                        className="door__media frame"
                        style={{ '--door-ratio': piece.ratio }}
                      >
                        <img
                          src={`${piece.scene.base}-880.webp`}
                          srcSet={srcSet(piece.scene.base)}
                          sizes="(min-width: 760px) 44vw, 92vw"
                          width="880"
                          height="560"
                          alt={piece.scene.alt}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>

                      <div className="door__body">
                        <p className="entry-tag">
                          <span>{piece.kind}</span>
                          <span className="entry-tag__dot" aria-hidden="true">·</span>
                          <span>{piece.minutes} min</span>
                        </p>

                        <h3 className="door__title">{piece.title}</h3>
                        <p className="door__line">{piece.line}</p>

                        <span className="read-trigger">
                          {piece.cta}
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

                    {/* the pinned one says so, and so does the one the
                        page picks — both in the same hand, in the same
                        corner, because they are the same gesture */}
                    {isChosen ? (
                      <span className="hand door__note door__note--picked">
                        {START_HERE.chosen}
                      </span>
                    ) : piece.note ? (
                      <span className="hand door__note">{piece.note}</span>
                    ) : null}
                   </article>
                  </Reveal>
                );
              })}
            </div>
          ))}
        </div>

        {/* ---------- the two that aren't writing ---------- */}
        <Reveal className="start-else" delay={80}>
          <p className="start-else__line">{START_HERE.elsewhere.line}</p>
          <p className="start-else__links">
            {START_HERE.elsewhere.links.map((link) => (
              <Link key={link.to} to={link.to} className="start-else__link">
                {link.label}
              </Link>
            ))}
          </p>
        </Reveal>

        <Reveal as="p" className="page__empty start__closing" delay={120}>
          {START_HERE.closing}
        </Reveal>
      </div>
    </article>
  );
}
