import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from './Reveal.jsx';
import { glideTo } from '../lib/momentum.js';
import { FEATURED_STORY, POEMS, STORIES, WORKS, formatDate } from '../content/site.js';
import './Works.css';

/* The shelf of books the story cards used to share. Every story carries a
   photograph of its own now, so this is only what a story without one
   would fall back to. */
const STORY_SHOT = {
  base: '/images/pages/stories',
  alt: 'A stack of old books on a windowsill at sunset, a lantern lit behind them.',
  widths: [880, 1280],
  width: 880,
  height: 550,
};

const WIDTHS = [880, 1280];

/** the picture a story is shown on: its own, or the shelf if it has none */
const shotFor = (story) => story.scene ?? STORY_SHOT;

/** 'August 2026' — the month is as precise as a card needs to be */
const dateline = (iso) => {
  if (!iso) return '';
  const d = formatDate(iso);
  return `${d.month} ${d.year}`;
};

const srcSet = (base, widths = WIDTHS) =>
  widths.map((w) => `${base}-${w}.webp ${w}w`).join(', ');

/**
 * The archive — everything Austin has published, in one place, filterable.
 *
 * Two kinds of card, because stories and poems are not the same object and
 * pretending they are is how an archive starts to look like a shop.
 *
 *   A story has a photograph, a standfirst and a reading time's worth of
 *   description. It is a thing you set aside time for.
 *
 *   A poem has none of those. It gets the first two lines of itself instead,
 *   set in the serif on a plain sheet — which is both more honest and more
 *   useful, because the opening of a poem tells you whether you want it in a
 *   way that a description never could. Five poem cards carrying the same
 *   stock photograph would tell you nothing at all.
 *
 * Filtering hides rather than unmounts, so the cards that stay put do not
 * re-enter and the reveal does not replay down the page every time a pill is
 * pressed.
 */
export default function Works() {
  const [filter, setFilter] = useState('all');

  /* the featured story's own photograph */
  const lead = shotFor(FEATURED_STORY);

  const items = useMemo(() => {
    const stories = STORIES.filter((s) => s.slug !== FEATURED_STORY.slug).map((s) => ({
      kind: 'story',
      key: `story-${s.slug}`,
      to: `/stories/${s.slug}`,
      title: s.title,
      date: s.date,
      description: s.description,
      cta: s.cta,
      shot: shotFor(s),
    }));

    /* newest first — POEMS is stored oldest first, because read in order it
       reads as a life */
    const poems = [...POEMS].reverse().map((p) => ({
      kind: 'poem',
      key: `poem-${p.slug}`,
      to: `/poems/${p.slug}`,
      title: p.title,
      date: p.date,
      opening: p.stanzas?.[0]?.slice(0, 2) ?? [],
      cta: 'Read the poem',
    }));

    return [...stories, ...poems];
  }, []);

  const shown = items.filter((i) => filter === 'all' || i.kind === filter);

  /* Filtering takes rows out of the page, and the page is shorter by
     however many rows went. A reader standing at the foot of the archive
     who presses Poems is left looking at the empty paper below it, because
     the thing they asked for is now above them: the archive answered and
     it looked like nothing happened. So when the head of the grid is no
     longer on the screen, the page goes back to it. */
  const headRef = useRef(null);
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }

    const el = headRef.current;
    if (!el) return;

    const top = el.getBoundingClientRect().top;
    if (top > 72 && top < window.innerHeight * 0.5) return;

    glideTo(Math.max(0, window.scrollY + top - 96));
  }, [filter]);

  return (
    <section className="works" id="works" aria-label="Stories and poems" ref={headRef}>
      <div className="shell">
        <div className="works__head">
          <div>
            <Reveal as="p" className="label">
              {WORKS.eyebrow}
            </Reveal>
            <Reveal as="h2" className="heading works__title" delay={80}>
              {WORKS.title}
              <em>{WORKS.titleItalic}</em>
            </Reveal>
          </div>

          <Reveal className="works__filters" delay={160}>
            <div role="tablist" aria-label="Filter by kind">
              {WORKS.filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  className="pill"
                  aria-selected={filter === f.id}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        {/* ---------- the one it recommends ---------- */}
        {filter !== 'poem' ? (
          <Reveal className="lead card" delay={120}>
            <Link to={`/stories/${FEATURED_STORY.slug}`} className="lead__link">
              <div className="lead__media frame">
                <img
                  src={`${lead.base}-880.webp`}
                  srcSet={srcSet(lead.base, lead.widths)}
                  sizes="(min-width: 860px) 52vw, 92vw"
                  width={lead.width}
                  height={lead.height}
                  alt={lead.alt}
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="lead__body">
                <p className="entry-tag">
                  Featured story
                  <span className="entry-tag__dot" aria-hidden="true">·</span>
                  {dateline(FEATURED_STORY.date)}
                </p>
                <h3 className="lead__title">{FEATURED_STORY.title}</h3>
                <p className="entry-excerpt">{FEATURED_STORY.description}</p>
                <span className="read-trigger">
                  {FEATURED_STORY.cta}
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
        ) : null}

        {/* ---------- everything else ---------- */}
        <div className="works__grid">
          {items.map((item, i) => {
            const hidden = !shown.includes(item);
            return (
              <Reveal
                key={item.key}
                className={`work card work--${item.kind}${hidden ? ' is-filtered' : ''}`}
                delay={Math.min(i, 5) * 70}
                aria-hidden={hidden || undefined}
              >
                <Link to={item.to} className="work__link" tabIndex={hidden ? -1 : undefined}>
                  {item.kind === 'story' ? (
                    <div className="work__media frame">
                      <img
                        src={`${item.shot.base}-880.webp`}
                        srcSet={srcSet(item.shot.base, item.shot.widths)}
                        sizes="(min-width: 900px) 30vw, 92vw"
                        width={item.shot.width}
                        height={item.shot.height}
                        alt={item.shot.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                  ) : (
                    <div className="work__opening" aria-hidden="true">
                      {item.opening.map((line) => (
                        <span key={line}>{line}</span>
                      ))}
                    </div>
                  )}

                  <div className="work__body">
                    {/* Most of the poems have no date — they were written in
                        notebooks and never stamped — so the separator and
                        the dateline both have to go when there is nothing
                        to separate, or the card reads "Poem ·" and stops. */}
                    <p className="entry-tag">
                      {item.kind === 'story' ? 'Story' : 'Poem'}
                      {dateline(item.date) ? (
                        <>
                          <span className="entry-tag__dot" aria-hidden="true">
                            ·
                          </span>
                          {dateline(item.date)}
                        </>
                      ) : null}
                    </p>
                    <h3 className="work__title">{item.title}</h3>
                    {item.description ? (
                      <p className="entry-excerpt">{item.description}</p>
                    ) : null}
                    <span className="read-trigger">
                      {item.cta}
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
        </div>
      </div>
    </section>
  );
}
