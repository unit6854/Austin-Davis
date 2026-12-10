import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import './PageBackground.css';

/* ==========================================================================
   Page background — one photograph, left standing while the page moves.

   The layer is fixed to the viewport and rendered into <body> through a
   portal, deliberately outside the page transition: a transformed ancestor
   would turn `position: fixed` back into `position: absolute` and the scene
   would lurch as the outgoing page settles. Out here it simply holds still
   while the writing travels over it.

   The stack, bottom to top: the photograph, a dark veil that takes it down
   far enough for cream type to sit on it, a vignette that closes the corners,
   and the same film grain every other dark surface on the site carries.
   ========================================================================== */

const WIDTHS = [880, 1280, 1684];

/**
 * The scenes. `base` is a path minus `-<width>.webp`, so every entry has to
 * exist at all three widths.
 *
 * `road` is the homepage's summer frame — the ground the 404 stands on.
 */
const SCENES = {
  stories: {
    base: '/images/pages/stories',
    mean: 0.218,
    alt: 'A stack of old books on a windowsill at sunset, a lantern lit behind them.',
  },
  poems: {
    base: '/images/pages/poems',
    mean: 0.176,
    alt: 'A handwritten manuscript on a wooden desk, a pen beside it, late light across the boards.',
  },
  road: {
    base: '/images/seasons/summer',
    mean: 0.211,
    alt: 'The road in summer, at sunrise, past an open cotton field.',
  },
  journey: {
    base: '/images/pages/journey',
    mean: 0.208,
    alt: 'A field gate at sunrise, mist over the valley and a track leading away.',
  },
};

/**
 * How much light a photograph is given back.
 *
 * `mean` is the picture's own average brightness, nought to one, measured
 * off the file. The scenes were not shot in the same light: a lamp on an
 * empty street at night measures 0.14 where a room with the sun coming in
 * measures 0.42, and one veil heavy enough to carry cream type on the bright
 * one closed the dark one to nearly nothing.
 *
 * `brightness()` multiplies, so a picture is brought up to the same working
 * level by the ratio between the two — up to half again and no further,
 * because past that a night picture stops being night and the grain comes up
 * with it. A photograph already at the level is left as it was taken.
 */
const WORKING_MEAN = 0.3;
const MAX_LIFT = 1.5;

export function liftFor(mean) {
  if (!mean || mean >= WORKING_MEAN) return 1;
  return Math.min(MAX_LIFT, Math.round((WORKING_MEAN / mean) * 100) / 100);
}

const srcsetFor = (base, widths = WIDTHS) =>
  widths.map((w) => `${base}-${w}.webp ${w}w`).join(', ');

/**
 * A scene is either one of the four above, named, or a piece of writing's
 * own picture passed in whole:
 * `{ base, alt, widths?, width?, height?, mean? }`.
 *
 * Every story and every poem but one has a photograph of its own now, so
 * the named scenes are the fallbacks — the shelf of books, the manuscript —
 * for anything that does not.
 */
export function resolveScene(scene) {
  if (!scene) return null;
  if (typeof scene === 'string') return SCENES[scene] ?? null;
  return scene.base ? scene : null;
}

export const SCENE_NAMES = Object.keys(SCENES);
export { SCENES, WIDTHS, srcsetFor };

/**
 * @param {object} props
 * @param {string} props.scene   a key of SCENES
 * @param {boolean} [props.inline]  render in place instead of into <body>;
 *   used by the Join the Journey band, which is its own dark surface and
 *   wants the photograph inside it rather than behind the whole viewport.
 */
export default function PageBackground({ scene, inline = false, band = false }) {
  /* The portal needs a document, and the pages are prerendered to HTML at
     build time where there is not one. It also has to match on the first
     client render for hydration to line up, so it waits a beat either way —
     the layer fades in regardless. */
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const found = resolveScene(scene);
  if (!found) return null;

  const layer = (
    <div
      className={`page-bg${inline ? ' page-bg--inline' : ''}${band ? ' page-bg--band' : ''}`}
      data-scene={typeof scene === 'string' ? scene : undefined}
      style={{ '--scene-lift': liftFor(found.mean) }}
      aria-hidden="true"
    >
      <div className="page-bg__frame">
        <img
          className="page-bg__image"
          src={`${found.base}-1280.webp`}
          srcSet={srcsetFor(found.base, found.widths)}
          sizes="100vw"
          alt=""
          width={found.width ?? 1684}
          height={found.height ?? 933}
          decoding="async"
          /* A banded head is the first thing on an interior page — it is
             the hero, and it is asked for at once. `inline` used to mean
             "far down the page, take your time", because the only inline
             caller was the Join the Journey band at the foot; that band
             stands on paper now, and the only thing left inline is the head,
             which arriving late leaves a grey rectangle where the
             photograph should be. */
          fetchPriority={inline && !band ? 'low' : 'high'}
          loading={inline && !band ? 'lazy' : 'eager'}
        />
      </div>
      <div className="page-bg__veil" />
      <div className="page-bg__vignette" />
      <div className="page-bg__grain" />
    </div>
  );

  if (inline) return layer;
  if (!mounted) return null;

  return createPortal(layer, document.body);
}
