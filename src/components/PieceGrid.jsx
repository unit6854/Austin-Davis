import { Link } from 'react-router-dom';
import Reveal from './Reveal.jsx';
import { formatDate } from '../content/site.js';
import './PieceGrid.css';

/* the widths every piece's photograph is cut at — see content/site.js */
const CARD_WIDTHS = [880, 1280];

const srcSet = (base) =>
  CARD_WIDTHS.map((w) => `${base}-${w}.webp ${w}w`).join(', ');

/** 'January 2010' — the month is as precise as a card needs to be */
export function dateline(iso) {
  if (!iso) return '';
  const d = formatDate(iso);
  return `${d.month} ${d.year}`;
}

/**
 * A wall of pieces, one card each, every card a plain link to the piece's
 * own page.
 *
 * The poems page was built this way first, in December 2026, to replace a
 * desk of paper leaves that opened underneath themselves; the stories page
 * was a list of titles and had no photographs on it at all. They are the
 * same object now, because they are the same thing: everything Austin has
 * published, with its picture, in the order it should be read in.
 *
 * `ratio` is the shape the photograph is cut to. The poems are square — a
 * wall of squares reads as a set rather than as a row of landscapes that
 * happen to share a width — and the three stories, which are wider cards in
 * a shorter row, keep more of their frame.
 */
export default function PieceGrid({ items, label, ratio = '1 / 1' }) {
  return (
    <ul className="piece-grid" aria-label={label} style={{ '--piece-ratio': ratio }}>
      {items.map((item, i) => (
        <Reveal
          as="li"
          key={item.to}
          className="piece-grid__slot"
          delay={Math.min(i, 5) * 70}
        >
          <Link to={item.to} className="piece-card card">
            {item.scene ? (
              <div className="piece-card__media frame">
                <img
                  src={`${item.scene.base}-880.webp`}
                  srcSet={srcSet(item.scene.base)}
                  sizes="(min-width: 900px) 30vw, 92vw"
                  width="880"
                  height="880"
                  alt={item.scene.alt}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            ) : null}

            <div className="piece-card__body">
              <p className="entry-tag">
                <span>{item.kind}</span>
                {item.when ? (
                  <>
                    <span className="entry-tag__dot" aria-hidden="true">
                      ·
                    </span>
                    <span>{item.when}</span>
                  </>
                ) : null}
              </p>

              <h2 className="piece-card__title">{item.title}</h2>

              {/* a poem introduces itself with its opening; a story with the
                  line underneath its title */}
              {item.lines ? (
                <p className="piece-card__opening" aria-hidden="true">
                  {item.lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </p>
              ) : (
                <p className="piece-card__note">{item.description}</p>
              )}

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
      ))}
    </ul>
  );
}
