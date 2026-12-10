import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import PageHead from '../components/PageHead.jsx';
import { PAGES, BUILDING } from '../content/site.js';
import './Page.css';

/**
 * What I'm Building — the software work, kept off the writing.
 *
 * Deliberately the plainest page on the site: no photograph, no scene, no
 * flourish. The separation is the point. Nothing here is promoted anywhere
 * else, and nothing from here appears in a story, a poem or a video.
 */
export default function Building() {
  const page = PAGES.building;

  useEffect(() => {
    document.title = `${page.eyebrow} — Austin Davis`;
  }, [page.eyebrow]);

  return (
    <article className="page on-paper grain">
      <PageHead eyebrow={page.eyebrow} title={page.title} intro={page.intro} />

      <div className="shell page__inner">
        <Reveal className="rule-draw page__rule" delay={240} />

        <div className="prose">
          {BUILDING.paragraphs.map((paragraph, i) => (
            <Reveal
              as="p"
              key={paragraph.slice(0, 32)}
              className="prose__para"
              delay={300 + i * 80}
            >
              {paragraph}
            </Reveal>
          ))}

          {/* where the work actually lives — the one outward link on the
              page, named and linked the way the About page names it. It
              belongs inside .prose, which is what sets the space between
              one paragraph and the next. */}
          {BUILDING.business ? (
            <Reveal
              as="p"
              className="prose__para"
              delay={300 + BUILDING.paragraphs.length * 80}
            >
              {BUILDING.business.line}{' '}
              <a
                className="quiet-link"
                href={BUILDING.business.href}
                target="_blank"
                rel="noreferrer noopener"
              >
                {BUILDING.business.label}
              </a>
            </Reveal>
          ) : null}
        </div>

        <Reveal className="rule-draw page__rule" delay={360 + BUILDING.paragraphs.length * 80} />

        <Reveal as="p" className="page__empty" delay={440 + BUILDING.paragraphs.length * 80}>
          {BUILDING.closing.line}
        </Reveal>

        <Reveal className="ways" delay={500 + BUILDING.paragraphs.length * 80}>
          {BUILDING.closing.ways.map((way) => (
            <Link key={way.to} to={way.to} className="ways__link">
              {way.label}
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
            </Link>
          ))}
        </Reveal>
      </div>
    </article>
  );
}
