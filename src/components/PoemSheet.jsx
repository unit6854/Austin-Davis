import { useEffect, useRef } from 'react';
import Sheet from './Sheet.jsx';
import { formatDate } from '../content/site.js';
import { observeLines } from '../lib/reveal.js';
import './PoemSheet.css';

/**
 * A poem on a sheet of its own.
 *
 * Narrower than the sheet a story is written on, because a poem's lines are
 * short and a wide page would leave them stranded on the left. The title is
 * set in the italic, the way the second line of the hero is; the date is
 * written by hand in the corner, the way a date goes on the back of a
 * photograph; and the sheet takes its own tilt and weathering from its slug,
 * so six of them laid down together never look like six copies.
 *
 * `linked` came off on 8 December 2026 with the poems page's leaves: a poem
 * is only ever shown on its own page now, where its title is the page.
 *
 * `written` has the lines arrive one at a time as the reader scrolls to
 * them — see observeLines — instead of all together with the sheet.
 */
export default function PoemSheet({ poem, written = false, headingLevel = 2 }) {
  const Heading = `h${headingLevel}`;
  const when = poem.date ? formatDate(poem.date) : null;
  const bodyRef = useRef(null);

  useEffect(() => {
    if (!written) return undefined;
    return observeLines(bodyRef.current);
  }, [written, poem.slug]);

  return (
    <Sheet seed={poem.slug} className="poem-sheet">
      <header className="poem-sheet__head">
        <Heading className="poem-sheet__title">{poem.title}</Heading>
      </header>

      {/* data-piece names the source on anything copied out of it — lib/quote.js */}
      <div className="writing poem-prose" data-piece={poem.title} ref={bodyRef}>
        {poem.stanzas.map((stanza, index) => (
          <p className="poem-prose__stanza" key={stanza[0] + index}>
            {stanza.map((line, i) => (
              <span
                className="line"
                key={line + i}
                data-line={written ? '' : undefined}
              >
                {line}
              </span>
            ))}
          </p>
        ))}
      </div>

      {/* no date, no line — see Poems.jsx */}
      {when ? (
        <footer className="poem-sheet__foot">
          <time className="hand poem-sheet__date" dateTime={poem.date}>
            {when.month} {when.year}
          </time>
        </footer>
      ) : null}
    </Sheet>
  );
}
