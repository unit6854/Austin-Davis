import { Link } from 'react-router-dom';
import Reveal from './Reveal.jsx';
import { ABOUT_BAND } from '../content/site.js';
import './AboutBand.css';

const srcSet = (base, widths) => widths.map((w) => `${base}-${w}.webp ${w}w`).join(', ');

/**
 * Who is writing this — on the dark, near the foot of the homepage.
 *
 * It is deliberately the only dark band on the page and deliberately the
 * last thing before the invitation: the reader has come down through a
 * photograph, an opening sentence and everything he has published, and this
 * is where the page turns round and introduces the person.
 *
 * The photograph is one of Austin's own. Both paragraphs are lifted from the
 * About page rather than written for here — see content/site.js.
 */
export default function AboutBand() {
  const { eyebrow, titleTop, titleItalic, titleEnd, paragraphs, cta, secondary, photo } =
    ABOUT_BAND;

  return (
    <section className="about-band" id="about" aria-label="About the writing">
      <div className="shell about-band__grid">
        <Reveal className="about-band__media">
          <div className="about-band__frame">
            <img
              src={`${photo.src}-${photo.widths[1]}.webp`}
              srcSet={srcSet(photo.src, photo.widths)}
              sizes="(min-width: 860px) 38vw, 86vw"
              width="960"
              height="640"
              alt={photo.alt}
              loading="lazy"
              decoding="async"
            />
          </div>
        </Reveal>

        <div className="about-band__copy">
          <Reveal as="p" className="label" delay={80}>
            {eyebrow}
          </Reveal>

          <Reveal as="h2" className="heading about-band__title" delay={150}>
            {titleTop}
            <em>{titleItalic}</em>
            {titleEnd}
          </Reveal>

          {paragraphs.map((p, i) => (
            <Reveal as="p" key={p.slice(0, 24)} className="about-band__para" delay={240 + i * 90}>
              {p}
            </Reveal>
          ))}

          <Reveal className="about-band__actions" delay={460}>
            <Link to={cta.to} className="btn-light">
              {cta.label}
            </Link>
            <Link to={secondary.to} className="link-quiet">
              {secondary.label}
              <svg width="20" height="8" viewBox="0 0 20 8" fill="none" aria-hidden="true">
                <path
                  d="M0 4h17M13.5 1 17 4l-3.5 3"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
