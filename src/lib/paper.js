/**
 * Telling the navigation what it is standing on.
 *
 * The bar is fixed at the top of every page and knows nothing about what is
 * scrolling underneath it. Each page marks the lines where its ground
 * changes — the top of the homepage's sheet, the foot of an interior page's
 * photographed head, the top of the closing dark — and this keeps
 * `data-surface` on the root in step with whichever of those lines was
 * crossed last. Navigation.css does the rest: ink on cream when the bar is
 * over paper, light type on nothing when it is over a photograph or the
 * dark.
 *
 * There used to be one mark and one answer, which was right while a page was
 * a photograph followed by paper and nothing else. The closing band put dark
 * back underneath the bar at the foot of every page and the bar stayed cream
 * over it — a bright strip laid across the dark, which is exactly the fault
 * the single mark was added to fix at the other end of the page.
 *
 * So: marks register themselves, one observer watches all of them against a
 * viewport shortened by the bar's height, and on any change the surface is
 * whichever mark is the lowest one still above the bar. Reading a handful of
 * rects inside an observer callback is cheap, and it is never done on scroll.
 */

/** the height of the fixed bar */
const BAR = 72;

/** @type {Array<{el: HTMLElement, surface: string}>} */
let marks = [];
let io = null;

function recompute() {
  const root = document.documentElement;

  /* the marks are registered in mount order, which is not necessarily the
     order they stand in down the page — a page that renders its closing
     band before its head would be enough to break that assumption, so the
     position is read rather than trusted */
  let best = null;
  let bestTop = -Infinity;

  for (const mark of marks) {
    const top = mark.el.getBoundingClientRect().top;
    if (top <= BAR && top >= bestTop) {
      bestTop = top;
      best = mark;
    }
  }

  if (!best || best.surface === 'photo') delete root.dataset.surface;
  else root.dataset.surface = best.surface;
}

/**
 * @param {HTMLElement|null} el  the element standing on the line
 * @param {string} [surface]  what lies below it: 'paper', 'dark', or 'photo'
 *   for the pages that open on a picture and want the bar left alone
 * @returns {() => void} the teardown — call it from the effect's cleanup
 */
export function watchSurfaceFrom(el, surface = 'paper') {
  if (!el || typeof IntersectionObserver === 'undefined') return () => {};

  if (!io) {
    io = new IntersectionObserver(recompute, {
      rootMargin: `-${BAR}px 0px 0px 0px`,
      threshold: 0,
    });
  }

  const mark = { el, surface };
  marks.push(mark);
  io.observe(el);
  recompute();

  return () => {
    marks = marks.filter((m) => m !== mark);
    io?.unobserve(el);

    if (marks.length === 0) {
      io?.disconnect();
      io = null;
      delete document.documentElement.dataset.surface;
    } else {
      recompute();
    }
  };
}

/** the common case, kept by name because most callers only mark paper */
export function watchPaperFrom(el) {
  return watchSurfaceFrom(el, 'paper');
}
