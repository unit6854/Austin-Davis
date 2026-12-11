/**
 * One shared IntersectionObserver for every reveal on the page.
 * Elements are unobserved as soon as they appear, so nothing keeps ticking.
 *
 * What is waiting is held as element -> the component's own "you are on
 * screen now" function, rather than as a bare set, because the class cannot
 * be the only record of it. The class lives on an element React also writes
 * a className to, and React writes the whole attribute: the moment anything
 * else about that element changes — a filter marking a card hidden, say —
 * React rewrites className from its own props and the class added here is
 * gone, with the element already unobserved and no way back. That is the
 * bug Austin found on 10 December 2026, where pressing Poems on the
 * homepage left a page with nothing on it. So the component is told, it
 * keeps the fact in its own state, and the class comes back out of React
 * every time it renders. See components/Reveal.
 */

let observer = null;
/** @type {Map<Element, () => void>} */
const pending = new Map();

function show(el) {
  const told = pending.get(el);
  pending.delete(el);
  observer?.unobserve(el);
  /* the class as well, for anything that watches without a component */
  el.classList.add('is-visible');
  told?.();
}

function ensureObserver() {
  if (observer || typeof IntersectionObserver === 'undefined') return observer;

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) show(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
  );

  return observer;
}

/**
 * Watch `el` and call `told` the first time it comes into view.
 * Returns a function that stops watching.
 */
export function observeReveal(el, told) {
  if (!el) return () => {};

  const io = ensureObserver();

  // No IntersectionObserver — show it immediately.
  if (!io) {
    el.classList.add('is-visible');
    told?.();
    return () => {};
  }

  io.observe(el);
  pending.set(el, told);

  return () => {
    io.unobserve(el);
    pending.delete(el);
  };
}

/**
 * Show everything inside `root` that is still waiting, now.
 *
 * The observer reports when a target crosses the edge of the viewport, and
 * for a reader scrolling down a page that is the whole story. It is not the
 * whole story when the page rearranges underneath a reader who has not
 * moved: filtering the archive on the homepage takes a dozen cards out of
 * the flow with display:none and lets the rest walk up into view without a
 * single scroll event.
 *
 * Nothing is measured here. Measuring would be another bet on timing, with
 * the glide and the lazy images still settling — and a card still below the
 * fold costs nothing to show early, because nobody is looking at it and it
 * is simply already there when they arrive. Pressing a filter is not an
 * arrival and should not have to play like one.
 *
 * The first load is untouched: it still comes up a card at a time as it is
 * scrolled to.
 */
export function revealWithin(root) {
  if (!root) return;
  for (const el of [...pending.keys()]) {
    if (root.contains(el)) show(el);
  }
}

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/* ==========================================================================
   Lines, one at a time.

   A piece of writing marks each authored line with data-line, and the lines
   come up as they are scrolled to rather than all at once with the sheet.
   The lines that cross into view in the same frame are given a small
   stagger between them, so a stanza arriving together is written down the
   page rather than switched on — and a single line arriving on its own
   simply appears, with no wait it did not earn.
   ========================================================================== */

/** the gap between two lines that arrive together */
const LINE_STAGGER = 42;

let lineObserver = null;

function ensureLineObserver() {
  if (lineObserver || typeof IntersectionObserver === 'undefined') return lineObserver;

  lineObserver = new IntersectionObserver(
    (entries) => {
      /* top to bottom, so the stagger runs down the page whatever order the
         browser reported them in */
      const arriving = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

      arriving.forEach((entry, i) => {
        entry.target.style.transitionDelay = i ? `${i * LINE_STAGGER}ms` : '';
        entry.target.classList.add('is-visible');
        lineObserver.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.01 },
  );

  return lineObserver;
}

/**
 * Watch every [data-line] inside `root`. Returns a function that stops
 * watching; lines already shown stay shown.
 */
export function observeLines(root) {
  if (!root) return () => {};

  const lines = root.querySelectorAll('[data-line]');
  const io = ensureLineObserver();

  if (!io || prefersReducedMotion()) {
    lines.forEach((line) => line.classList.add('is-visible'));
    return () => {};
  }

  lines.forEach((line) => io.observe(line));

  return () => {
    lines.forEach((line) => io.unobserve(line));
  };
}
