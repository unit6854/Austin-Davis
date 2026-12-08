import { useEffect, useRef } from 'react';
import { watchSurfaceFrom } from '../lib/paper.js';

/**
 * A line where the ground changes.
 *
 * The navigation bar is fixed and knows nothing about what is scrolling
 * underneath it. Every page puts one of these wherever its surface changes —
 * below the hero where the paper starts, at the top of the closing dark —
 * and the bar watches them: over paper it becomes a sheet of paper itself
 * with ink on it, over a photograph or the dark it keeps out of the way and
 * sets its type in light.
 *
 * It is a zero-height element and it is the only thing on the page that
 * exists purely to be observed.
 *
 * @param {object} props
 * @param {'paper'|'dark'|'photo'} [props.surface]  what lies below the line
 */
export default function PaperMark({ surface = 'paper' }) {
  const ref = useRef(null);
  useEffect(() => watchSurfaceFrom(ref.current, surface), [surface]);
  return <div ref={ref} className="paper-mark" aria-hidden="true" />;
}
