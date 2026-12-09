import { useEffect, useRef } from 'react';
import Reveal from './Reveal.jsx';
import PageBackground from './PageBackground.jsx';
import PaperTear from './PaperTear.jsx';
import { watchPaperFrom } from '../lib/paper.js';
import './PageHead.css';

/**
 * The head of an interior page.
 *
 * The scene photograph used to be fixed behind the whole viewport, with the
 * writing travelling over it. Now that the pages are read on paper, it is a
 * band at the top instead: the same photograph, bounded, with the eyebrow,
 * the title and the line under it standing in it — then the paper begins.
 * That is the same shape the homepage has, hero then sheet, which is what
 * keeps a reader from feeling they have walked into a different building.
 *
 * A page with no scene (Building) gets the band without a photograph: it
 * keeps the measure and the rhythm, and simply stands on the paper.
 *
 * `full` asks the band to take the picture's own shape where there is room,
 * so the whole frame is shown rather than a third of it being cut away. The
 * poems use it; the stories keep the shallower band they were composed on.
 */
export default function PageHead({ scene, eyebrow, title, intro, full = false }) {
  const footRef = useRef(null);

  /* on an interior page the paper starts where this band ends — and on a
     page with no photograph, right at the top, so the bar is on paper from
     the first pixel of scroll. See lib/paper.js. */
  useEffect(() => watchPaperFrom(footRef.current), []);

  return (
    <header
      className={`page-head${scene ? ' page-head--scene on-dark grain' : ''}${
        scene && full ? ' page-head--full' : ''
      }`}
    >
      {scene ? <PageBackground scene={scene} inline band /> : null}

      <div className="shell page-head__inner">
        <Reveal as="p" className="eyebrow">
          {eyebrow}
        </Reveal>

        <Reveal as="h1" className="page-head__title" delay={90}>
          {title}
        </Reveal>

        {intro ? (
          <Reveal as="p" className="page-head__intro" delay={170}>
            {intro}
          </Reveal>
        ) : null}
      </div>

      {/* The join. The writing below is on a sheet of the page's own paper,
          and the sheet is torn along its top and laid over the photograph —
          the same object the homepage uses under its hero, and the reverse
          of the one at the foot of the page, where dark card is torn and
          laid over the paper. A page with no photograph has nothing to lay
          it over. See components/PaperTear. */}
      {scene ? (
        <span className="page-head__join" aria-hidden="true">
          <PaperTear height={88} seed={41} className="tear--sheet" />
        </span>
      ) : null}

      {/* The 1px mark that tells the bar when the paper has reached it. On a
          photographed band it sits at the foot, because the picture is what
          the bar stands on until then. With no photograph the paper is there
          from the first pixel, so the mark goes to the top. */}
      <span
        ref={footRef}
        className={`page-head__mark${scene ? '' : ' page-head__mark--top'}`}
        aria-hidden="true"
      />
    </header>
  );
}
