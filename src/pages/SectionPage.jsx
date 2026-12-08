import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal.jsx';
import PageHead from '../components/PageHead.jsx';
import { STORIES, formatDate } from '../content/site.js';
import './Page.css';

export default function SectionPage({
  scene,
  eyebrow,
  title,
  intro,
  empty,
  showStories = false,
}) {
  useEffect(() => {
    document.title = `${eyebrow} — Austin Davis`;
  }, [eyebrow]);

  return (
    <article className="page on-paper grain">
      <PageHead scene={scene} eyebrow={eyebrow} title={title} intro={intro} />

      <div className="shell page__inner">
        {showStories
          ? STORIES.map((story, index) => {
              const when = formatDate(story.date);

              return (
                <Reveal
                  key={story.slug}
                  className="page__list"
                  delay={index * 80}
                >
                  <Link to={`/stories/${story.slug}`} className="entry">
                    {/* the date alone: "First story" and "Second story"
                        came off on 2026-12-04 — a list that numbers itself
                        reads like a syllabus */}
                    <p className="entry__eyebrow">
                      <time dateTime={story.date}>
                        {when.month} {when.year}
                      </time>
                    </p>
                    <h2 className="entry__title">{story.title}</h2>
                    <p className="entry__description">{story.description}</p>
                    <span className="entry__more">
                      {story.cta}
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
              );
            })
          : null}

        <Reveal
          as="p"
          className="page__empty"
          delay={showStories ? 80 + STORIES.length * 80 : 0}
        >
          {empty}
        </Reveal>
      </div>
    </article>
  );
}
