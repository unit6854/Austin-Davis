import { Fragment, useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import Dateline from '../components/Dateline.jsx';
import Sheet from '../components/Sheet.jsx';
import PageHead from '../components/PageHead.jsx';
import ReturnNote from '../components/ReturnNote.jsx';
import NotFound from './NotFound.jsx';
import { STORIES } from '../content/site.js';
import './Page.css';

const BY_SLUG = Object.fromEntries(STORIES.map((story) => [story.slug, story]));

/**
 * The site's one ornament: two rules and an open circle. It ends a piece,
 * and it divides one part of a piece from the next. A section break is not
 * the place to introduce a second mark.
 */
function Ornament({ className = '' }) {
  return (
    <svg
      className={className}
      width="46"
      height="10"
      viewBox="0 0 46 10"
      fill="none"
      aria-hidden="true"
    >
      <path d="M0 5h17M29 5h17" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <circle cx="23" cy="5" r="2.2" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export default function Story() {
  const { slug } = useParams();
  const story = BY_SLUG[slug];
  const paperRef = useRef(null);

  useEffect(() => {
    if (story) document.title = `${story.title} — Austin Davis`;
  }, [story]);

  if (!story) return <NotFound />;

  const breaks = story.breaks ?? [];

  return (
    <article className="page on-paper grain">
      {/* the title stands in the photograph; the writing is read on the
          paper under it. `eyebrow` used to be "First story" / "Second
          story" and came off on 2026-12-04. */}
      <PageHead
        scene={story.scene ?? 'stories'}
        eyebrow="Story"
        title={story.title}
        intro={story.description}
        full
      />

      <div className="shell page__inner">
        <Reveal>
          <Dateline iso={story.date} />
        </Reveal>
      </div>

      <div className="shell story-page__paper" ref={paperRef}>
        <Sheet seed={story.slug}>
          {/* data-piece names the source on anything copied out of it —
              see lib/quote.js */}
          <div
            className={`writing sheet-prose story-page__body${
              story.setting === 'paragraphs' ? ' sheet-prose--paragraphs' : ''
            }`}
            data-piece={story.title}
          >
            {story.stanzas.map((stanza, index) => {
              /* A stanza that is one line and a question is a turn in the
                 writing, not a paragraph of it: in "The Years Beneath the
                 Dust" six of them stand alone between the parts, which is
                 how the piece is written. They are set apart rather than
                 run in, and each carries the rule that divides the part
                 above it from the part below. The other stories have none,
                 so nothing about them changes. */
              const turn = stanza.length === 1 && stanza[0].trim().endsWith('?');

              /* A piece can also name where it turns outright, as the
                 stanzas a break comes before — see the BREAKS note in each
                 file under content/writing. The letter to Pop and the piece
                 about the friends turn plainly but never on a lone question,
                 so without this they would run from the first line to the
                 last in one unbroken column. */
              const marked = !turn && index > 0 && breaks.includes(index);

              return (
                <Fragment key={stanza[0]}>
                  {marked ? (
                    <Reveal className="story-page__rule">
                      <Ornament />
                    </Reveal>
                  ) : null}

                  <Reveal
                    as="p"
                    className={turn ? 'story-page__turn' : 'story-page__stanza'}
                    delay={index === 0 ? 340 : 0}
                  >
                    {turn && index > 0 ? <Ornament className="story-page__break" /> : null}

                    {stanza.map((line, i) => (
                      <span className="line" key={line + i}>
                        {line}
                      </span>
                    ))}
                  </Reveal>
                </Fragment>
              );
            })}
          </div>

          <Reveal className="story-page__end">
            <Ornament className="story-page__ornament" />
            <p className="signature story-page__sign">Austin Davis</p>
          </Reveal>
        </Sheet>
      </div>

      {/* halfway down, the way back up */}
      <ReturnNote of={paperRef} resetKey={story.slug} />

      <div className="shell page__inner">
        <Link to="/stories" className="story-page__back">
          <svg
            className="arrow"
            width="24"
            height="8"
            viewBox="0 0 24 8"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M24 4H3M6.5 1 3 4l3.5 3"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          All stories
        </Link>
      </div>
    </article>
  );
}
