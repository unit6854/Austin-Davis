import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import PageHead from '../components/PageHead.jsx';
import { PAGES, START_HERE } from '../content/site.js';
import './Page.css';

/**
 * Start Here — the page a video description points at.
 *
 * A short list of doors and nothing else: no signup, no promotion, no
 * link-in-bio grid. Someone arriving from a phone should be able to read the
 * whole page without scrolling twice and leave through whichever door they
 * like. The videos get a door of their own the moment there are videos to
 * put behind it — until then the page says nothing about them, because an
 * empty shelf is worse than no shelf.
 */
export default function StartHere() {
  const page = PAGES['start-here'];

  useEffect(() => {
    document.title = `${page.eyebrow} — Austin Davis`;
  }, [page.eyebrow]);

  return (
    <article className="page on-paper grain">
      <PageHead
        scene={page.scene}
        eyebrow={page.eyebrow}
        title={page.title}
        intro={page.intro}
      />

      <div className="shell page__inner">
        {START_HERE.doors.map((door, index) => (
          <Reveal key={door.to} className="page__list" delay={index * 70}>
            <Link to={door.to} className="entry">
              {door.note ? (
                <p className="hand entry__note">{door.note}</p>
              ) : null}

              <h2 className="entry__title">{door.label}</h2>
              <p className="entry__description">{door.description}</p>

              <span className="entry__more">
                Open it
                <svg
                  className="arrow"
                  width="24"
                  height="8"
                  viewBox="0 0 24 8"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 4h21M17.5 1 21 4l-3.5 3"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </Link>
          </Reveal>
        ))}

        <Reveal
          as="p"
          className="page__empty"
          delay={80 + START_HERE.doors.length * 70}
        >
          {START_HERE.closing}
        </Reveal>
      </div>
    </article>
  );
}
