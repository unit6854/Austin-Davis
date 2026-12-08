import { useEffect, useRef } from 'react';
import PaperTear from './PaperTear.jsx';
import { watchPaperFrom } from '../lib/paper.js';
import './Ground.css';

/**
 * The ground the homepage stands on between the road at the top and the
 * closing band at the foot of it. Drawn, not downloaded — see Ground.css for
 * what each layer is doing, and why none of them blend.
 *
 * `paper` turns the dark wall into a sheet of warm ivory and flips every
 * token underneath it (see .on-paper in styles/base.css), so the writing is
 * read as ink on paper. The same three layers do the work either way: the
 * cloud, the tooth and the travelling light are only given paper values.
 */
export default function Ground({ children, paper = false }) {
  const sentinelRef = useRef(null);

  /* the paper starts at the top of the ground — see lib/paper.js */
  useEffect(
    () => (paper ? watchPaperFrom(sentinelRef.current) : undefined),
    [paper],
  );

  return (
    <div className={`ground${paper ? ' ground--paper on-paper' : ''}`}>
      {/* the sheet is torn along its top and laid over whatever stands above
          it — the same join the interior pages make under their photographed
          head, so About's hero does not end on a ruled line */}
      {paper ? <PaperTear height={88} seed={41} className="tear--sheet" /> : null}

      <div ref={sentinelRef} className="ground__sentinel" aria-hidden="true" />

      <div className="ground__wall" aria-hidden="true">
        <span className="ground__cloud" />
        <span className="ground__cloud ground__cloud--slow" />
        <span className="ground__tooth" />
      </div>

      {/* sticky, so the light stays with the reader without the page being
          repainted underneath it on every frame */}
      <div className="ground__light" aria-hidden="true">
        <span className="ground__lift" />
        <span className="ground__vignette" />
      </div>

      {children}
    </div>
  );
}
