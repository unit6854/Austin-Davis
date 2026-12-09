import { useEffect, useState } from 'react';

/* ==========================================================================
   A slow turn between pieces.

   The featured card on the homepage holds one story for a while and then
   fades to the next. The card is a link, so the whole point of the rules
   below is that it never changes under someone who is looking at it or
   reaching for it. It holds still whenever:

     - the pointer is over the card, or anything in it has keyboard focus
     - the tab is in the background
     - the card is not on screen

   and it does not turn at all for a reader who has asked for reduced
   motion, who gets the first piece and nothing moving.

   Leaving and coming back restarts the hold rather than resuming it, so
   the piece someone has just looked away from is not the one that vanishes
   the moment they look back.
   ========================================================================== */

/** how long a piece is held before it begins to go */
export const HOLD = 9000;

/**
 * @param {number} count  how many pieces there are to turn between
 * @param {{current: HTMLElement|null}} ref  the card, for the rules above
 * @returns {number} the index to show
 */
export function useRotation(count, ref, hold = HOLD) {
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    let over = false;
    let focused = false;
    let onScreen = true;
    const sync = () => setHeld(over || focused || document.hidden || !onScreen);

    const enter = () => {
      over = true;
      sync();
    };
    const leave = () => {
      over = false;
      sync();
    };
    const focusIn = () => {
      focused = true;
      sync();
    };
    const focusOut = () => {
      focused = false;
      sync();
    };

    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('focusin', focusIn);
    el.addEventListener('focusout', focusOut);
    document.addEventListener('visibilitychange', sync);

    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0.35 },
    );
    io.observe(el);

    return () => {
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('focusin', focusIn);
      el.removeEventListener('focusout', focusOut);
      document.removeEventListener('visibilitychange', sync);
      io.disconnect();
    };
  }, [ref]);

  useEffect(() => {
    if (count < 2 || held) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const id = setTimeout(() => setIndex((v) => (v + 1) % count), hold);
    return () => clearTimeout(id);
  }, [index, count, held, hold]);

  return index;
}
