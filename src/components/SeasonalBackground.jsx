import { useEffect, useRef } from 'react';
import './SeasonalBackground.css';

/* ==========================================================================
   Seasonal background — one camera, left in place while the year goes past.

   A caller hands it a `cycle` — the frames in order, with how long each
   holds and how long it takes to arrive — and the `scenes` those frames
   name. The About page runs the wood through it, a year at a time.
   ========================================================================== */

/** Slow in, a little acceleration, a long settle. */
const EASE = 'cubic-bezier(0.45, 0.02, 0.25, 1)';

/*
 * This used to carry a cycle of its own — the road through the seasons,
 * five photographs, which is what the homepage opened on until the rebuild
 * of December 2026 replaced it with one still photograph. The only caller
 * left is the wood at the head of the About page, and it brings its own
 * frames, so the defaults were five sets of three photographs that nothing
 * could reach and the deploy carried anyway. `cycle` and `scenes` are
 * required now, which is also how it should have been written: a component
 * that silently falls back to a picture the caller never asked for is a
 * component that will one day show it.
 */

/** point an image layer at a scene — with its srcset where it has one */
function show(el, scene) {
  if (scene.srcset) {
    el.sizes = '100vw';
    el.srcset = scene.srcset;
  } else {
    el.removeAttribute('sizes');
    el.removeAttribute('srcset');
  }
  el.src = scene.src;
}

/* ========================================================================== */

/**
 * @param {object} props
 * @param {() => void} [props.onReady]  called once the first frame is painted
 * @param {Array}  props.cycle     the frames in order
 * @param {object} props.scenes    the scenes the cycle names
 * @param {string} [props.className]
 */
export default function SeasonalBackground({
  onReady,
  cycle,
  scenes,
  className = '',
}) {
  /* Two layers, created once and reused for the whole life of the page. The
     back layer holds what you are looking at; the front layer fades the next
     scene in over the top of it, so there is never a moment when the two are
     both semi-transparent and the ground shows through. */
  const layerA = useRef(null);
  const layerB = useRef(null);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    const back = { el: layerA.current, index: 0 };
    const front = { el: layerB.current, index: -1 };
    if (!back.el || !front.el) return undefined;

    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let timer = null;
    let warmup = null;
    let preloader = null;
    let stopped = false;

    const applySceneAttributes = (season) => {
      root.dataset.scene = season;
      root.dataset.sceneLight = String(scenes[season].light);
    };

    /* --- first frame ------------------------------------------------------ */
    const first = cycle[0].season;
    applySceneAttributes(first);
    root.style.setProperty('--scene-fade', `${cycle[1]?.fade ?? 10000}ms`);

    const announceReady = () => readyRef.current?.();
    if (back.el.complete) announceReady();
    else back.el.addEventListener('load', announceReady, { once: true });

    /* --- warm the image after next, so a fade never waits on the network --- */
    const preload = (index) => {
      preloader = new Image();
      show(preloader, scenes[cycle[index % cycle.length].season]);
    };

    /* --- the cycle -------------------------------------------------------- */
    /* A hold that is interrupted by the tab going away resumes where it left
       off. Restarting it from the top would mean someone who keeps switching
       tabs never sees the season change at all. */
    let holdStartedAt = 0;
    let holdRemaining = 0;
    let midTransition = false;

    const scheduleHold = (ms) => {
      if (stopped) return;
      holdRemaining = ms ?? cycle[back.index].hold;
      holdStartedAt = Date.now();
      timer = window.setTimeout(beginTransition, holdRemaining);
    };

    function beginTransition() {
      if (stopped) return;
      midTransition = true;

      const nextIndex = (back.index + 1) % cycle.length;
      const { season, fade } = cycle[nextIndex];

      front.index = nextIndex;
      show(front.el, scenes[season]);

      const start = () => {
        if (stopped) return;

        /* the copy over the top changes colour on exactly the same curve */
        root.style.setProperty('--scene-fade', `${fade}ms`);
        applySceneAttributes(season);

        front.el.style.willChange = 'opacity';
        front.el.style.transition = `opacity ${fade}ms ${EASE}`;
        /* two frames, so the browser has the start value before it animates */
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (!stopped) front.el.style.opacity = '1';
          });
        });

        timer = window.setTimeout(finishTransition, fade + 60);
      };

      /* wait until the incoming frame is actually decoded — never fade to a
         blank layer */
      if (front.el.complete) {
        (front.el.decode?.() ?? Promise.resolve()).then(start, start);
      } else {
        front.el.addEventListener(
          'load',
          () => (front.el.decode?.() ?? Promise.resolve()).then(start, start),
          { once: true },
        );
        front.el.addEventListener('error', start, { once: true });
      }
    }

    function finishTransition() {
      if (stopped || !midTransition) return;
      midTransition = false;

      /* The front layer is now fully opaque, so the layer underneath is
         invisible: it can be reset without anything showing. Swap the roles
         rather than moving images between elements. */
      const wasBack = back.el;
      back.el = front.el;
      back.index = front.index;

      front.el = wasBack;
      front.el.style.transition = 'none';
      front.el.style.opacity = '0';
      front.el.style.willChange = 'auto';

      back.el.style.zIndex = '1';
      front.el.style.zIndex = '2';

      preload(back.index + 1);
      scheduleHold();
    }

    /* --- pause when nobody is looking ------------------------------------- */
    /* Nobody is looking if the tab is in the background, and nobody is
       looking if the page has been scrolled past the road either. Holding
       the cycle in both cases stops the browser fetching the rest of the
       year — several megabytes of frames — for a screen that is not on
       show, and stops the crossfades running against an empty room. */
    let paused = false;
    let onScreen = true;
    const away = () => document.hidden || !onScreen;

    const updateActivity = () => {
      if (stopped || reduced.matches) return;

      if (away()) {
        /* Only a hold is paused. A crossfade already in flight is left alone:
           CSS transitions run on wall-clock time regardless, and cutting one
           short would strand the two layers mid-swap. */
        if (midTransition || paused) return;
        window.clearTimeout(timer);
        holdRemaining = Math.max(600, holdRemaining - (Date.now() - holdStartedAt));
        paused = true;
        return;
      }

      if (!paused) return;   // nothing was paused, so nothing to resume
      paused = false;
      scheduleHold(holdRemaining);
    };

    const watcher =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(
            ([entry]) => {
              onScreen = entry.isIntersecting;
              updateActivity();
            },
            { threshold: 0 },
          );
    if (watcher && back.el.parentElement) watcher.observe(back.el.parentElement);

    const startCycling = () => {
      if (reduced.matches) return;
      /* The second frame is fetched a moment after the first, not with it:
         the first hold is seconds long, and the frame after it should not
         be competing with the first paint for the connection. */
      warmup = window.setTimeout(() => preload(1), 1500);
      scheduleHold();
      document.addEventListener('visibilitychange', updateActivity);
    };

    const stopCycling = () => {
      window.clearTimeout(timer);
      window.clearTimeout(warmup);
      document.removeEventListener('visibilitychange', updateActivity);
    };

    const onMotionChange = () => {
      stopCycling();
      if (!reduced.matches) startCycling();
    };

    startCycling();
    reduced.addEventListener('change', onMotionChange);

    return () => {
      stopped = true;
      watcher?.disconnect();
      stopCycling();
      reduced.removeEventListener('change', onMotionChange);
      if (preloader) preloader.src = '';
      delete root.dataset.scene;
      delete root.dataset.sceneLight;
      root.style.removeProperty('--scene-fade');
    };
  }, [cycle, scenes]);

  const first = scenes[cycle[0].season];

  return (
    <div className={`seasons${className ? ` ${className}` : ''}`}>
      <img
        ref={layerA}
        className="seasons__layer"
        style={{ opacity: 1, zIndex: 1 }}
        src={first.src}
        srcSet={first.srcset || undefined}
        sizes={first.srcset ? '100vw' : undefined}
        width={first.width}
        height={first.height}
        alt={first.alt}
        fetchPriority="high"
        decoding="async"
      />
      <img
        ref={layerB}
        className="seasons__layer"
        style={{ opacity: 0, zIndex: 2 }}
        alt=""
        aria-hidden="true"
        width={first.width}
        height={first.height}
        decoding="async"
      />
    </div>
  );
}
