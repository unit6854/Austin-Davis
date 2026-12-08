/**
 * The lantern — a warm pool of light that follows the cursor at a distance.
 *
 * It is the only thing on the page that answers to the reader rather than to
 * the scroll, and it is deliberately faint. The point is not that anyone
 * sees a light move; it is that the paper stops being a flat colour and
 * starts behaving like a surface with something above it.
 *
 * Two rules keep it cheap. Nothing is written to the DOM on a mouse event —
 * the position is stashed and a single rAF loop moves the element, so a
 * hundred mouse events in a frame cost one transform. And it eases towards
 * the cursor instead of tracking it, which is both nicer to look at and the
 * reason it can run at a fraction of the cursor's frame rate without ever
 * looking late.
 *
 * It does nothing at all on a touch screen, or when the reader has asked for
 * less motion.
 */
export function initLantern(el) {
  if (!el || typeof window === 'undefined') return undefined;

  const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)');
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  if (!fine?.matches || still?.matches) return undefined;

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let x = targetX;
  let y = targetY;
  let raf = 0;
  let lit = false;

  const onMove = (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    if (!lit) {
      lit = true;
      el.classList.add('is-lit');
    }
  };

  const onLeave = () => {
    lit = false;
    el.classList.remove('is-lit');
  };

  const tick = () => {
    /* a twelfth of the remaining distance each frame: close enough to feel
       attached, slow enough to feel like weight rather than a cursor */
    x += (targetX - x) * 0.085;
    y += (targetY - y) * 0.085;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    raf = requestAnimationFrame(tick);
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
  };
}
