import Reveal from './Reveal.jsx';
import { EPIGRAPH } from '../content/site.js';
import './Epigraph.css';

/**
 * The first thing on the paper: one sentence, large, set in the serif's
 * italic, with nothing beside it.
 *
 * It is the sentence the About page is built around, and it is here because
 * a reader who has just come down off the photograph should meet the writing
 * before they meet a grid of cards. It is not a pull quote from somewhere
 * else and it is not attributed to anybody — it is Austin's, and the line
 * under it says where they are rather than who said it.
 */
export default function Epigraph() {
  return (
    <section className="epigraph" id="read" aria-label="Opening">
      <div className="shell epigraph__inner">
        <Reveal as="p" className="epigraph__line writing">
          {EPIGRAPH.line}
        </Reveal>
        <Reveal className="epigraph__rule rule-draw" delay={260} />
        <Reveal as="p" className="epigraph__meta" delay={360}>
          {EPIGRAPH.meta}
        </Reveal>
      </div>
    </section>
  );
}
