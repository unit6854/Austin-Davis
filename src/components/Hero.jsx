import { useEffect, useRef, useState } from 'react';
import PaperTear from './PaperTear.jsx';
import { HERO } from '../content/site.js';
import { markEntered } from '../lib/entrance.js';
import './Hero.css';

/**
 * The hero — one photograph, held still enough to read over and moving
 * enough to be alive.
 *
 * What it replaced was a five-frame cycle of the same road through the
 * seasons, cross-faded on a timer. It was the most expensive thing on the
 * site — four more photographs fetched before anyone had read a sentence —
 * and the thing it bought was a change most readers never stayed long enough
 * to see. One frame, drifting, does the same work.
 *
 * Three layers over the picture and each is doing one job:
 *
 *   drift    a slow Ken Burns push. Twenty-eight seconds end to end, which
 *            is below the rate at which movement reads as movement — you do
 *            not watch it happen, you notice afterwards that it has.
 *   bloom    a screen-blended warm pool where the light is coming from, so
 *            the sun in the photograph lights the page rather than sitting
 *            inside it.
 *   veil     the grade that makes the words readable: darker at the top
 *            where the navigation runs, darker at the foot where the tear
 *            is, open in the middle where the reader is looking.
 *
 * The copy does not fade in on a timer. It waits for the photograph to be
 * painted and then arrives, so the first thing anyone sees is the finished
 * page rather than words on an empty rectangle — with a 2.2 second safety
 * net, because a slow network is not a reason to show nobody anything.
 */
export default function Hero() {
  const [ready, setReady] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    const img = imgRef.current;
    const show = () => {
      setReady(true);
      markEntered();
    };
    if (img?.complete) {
      show();
      return undefined;
    }
    const safety = window.setTimeout(show, 2200);
    img?.addEventListener('load', show, { once: true });
    return () => {
      window.clearTimeout(safety);
      img?.removeEventListener('load', show);
    };
  }, []);

  return (
    <header className={`hero${ready ? ' is-ready' : ''}`} id="top">
      <div className="hero__media" aria-hidden="true">
        <div className="hero__drift">
          <img
            ref={imgRef}
            className="hero__photo"
            src={HERO.photo.src}
            srcSet={HERO.photo.srcset}
            sizes="100vw"
            width={HERO.photo.width}
            height={HERO.photo.height}
            alt=""
            fetchPriority="high"
            decoding="async"
          />
        </div>
        <div className="hero__bloom" />
        <div className="hero__veil" />
      </div>

      <div className="hero__inner">
        <p className="hero__kicker">{HERO.eyebrow}</p>

        <h1 className="hero__title">
          <span className="hero__line">{HERO.titleTop}</span>
          <em className="hero__line">{HERO.titleItalic}</em>
        </h1>

        <p className="hero__supporting">{HERO.supporting}</p>
      </div>

      <a className="hero__cue" href="#read">
        <span>{HERO.cue}</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </a>

      {/* the sheet the writing is on, torn and laid over the photograph */}
      <PaperTear height={96} seed={7} className="hero__tear" />
    </header>
  );
}
