import { useEffect } from 'react';
import Hero from '../components/Hero.jsx';
import PaperMark from '../components/PaperMark.jsx';
import Epigraph from '../components/Epigraph.jsx';
import Works from '../components/Works.jsx';

/**
 * The homepage, in four movements.
 *
 *   1. the photograph, and the name
 *   2. one sentence, large, on bare paper — why any of this is here
 *   3. everything he has written, in one place
 *   4. the dark: who is writing it, the invitation, the sign-off (App)
 *
 * The old homepage ran to eight bands and alternated paper and dark four
 * times on the way down. Everything between the photograph and the closing
 * dark now stands on one continuous sheet, so a reader crosses two edges
 * instead of eight and the paper reads as one object the writing is printed
 * on rather than as a colour some sections happen to use.
 */
export default function Home() {
  useEffect(() => {
    document.title = 'Austin Davis — Stories about remembering how to live.';
  }, []);

  return (
    <>
      <Hero />

      {/* where the photograph ends and the paper starts — the fixed bar
          watches this to know whether it is standing on a picture */}
      <PaperMark />

      <div className="page-sheet on-paper">
        <Epigraph />
        <Works />
      </div>
    </>
  );
}
