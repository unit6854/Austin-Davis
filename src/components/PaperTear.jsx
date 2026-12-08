import { useEffect, useId, useRef, useState } from 'react';
import { stepsFor, tornEdge } from '../lib/tear.js';
import './PaperTear.css';

/* ==========================================================================
   A sheet of paper laid over whatever is behind it, torn along its top.

   Every join on the site is this one thing. The hero photograph is the wall;
   the writing is on a sheet torn and laid over it; the dark band below is
   card torn and laid over that. Nothing is ever a decorative wave drawn
   between two blocks of colour — there is always a sheet, it always has a
   near side and a far side, and it always casts a shadow on what it covers.

   Four layers, back to front, and all four matter:

     cast    the shadow the lifted edge throws back onto the band behind it.
             Without it the sheet is a shape, not an object.
     fringe  the fibres. A torn edge is not a line: the paper's core pulls
             out past the surface in hairs. Drawn behind the sheet, so only
             what sticks out shows, and given its own high-frequency
             displacement so the hairs are hairs and not a fuzzy stroke.
     sheet   the paper itself.
     crest   one hairline of light along the top of the fold, where the
             lifted edge catches whatever is lighting the page.

   The geometry is in lib/tear.js and is seeded, so the server and the browser
   draw the same edge. The last millimetre is not geometry — it is a
   turbulence displacement in the paint, because an SVG path with a point
   every fibre would be measured in megabytes.
   ========================================================================== */

/** the width the server draws at, before the browser measures the real one */
const SSR_WIDTH = 1440;

export default function PaperTear({
  /** how tall the torn strip is, in CSS pixels */
  height = 104,
  /** any integer — the same seed is the same edge, every render */
  seed = 1,
  /** how far the edge wanders, as a fraction of the height */
  amplitude = 0.27,
  /** where the edge sits in the strip, 0 (top) to 1 (bottom) */
  baseline = 0.42,
  /** turn it over: a sheet torn along its bottom instead of its top */
  flip = false,
  /** extra classes — the band sets the colours through CSS custom properties */
  className = '',
}) {
  const ref = useRef(null);
  const [width, setWidth] = useState(SSR_WIDTH);

  /* The path is drawn in pixels, not in a stretched viewBox, so the tear is
     the same size in millimetres on a phone and on a 4K display. A viewBox
     stretched to the element would make the teeth 1.8× wider at 2560px —
     which is exactly how a tear stops reading as a tear. */
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    let frame = 0;
    const io = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (!w) return;
      /* rounded to 40px, so dragging a window edge does not rebuild the
         path on every frame — and the edge only changes when it has to */
      const q = Math.max(320, Math.round(w / 40) * 40);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setWidth((prev) => (prev === q ? prev : q)));
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const steps = stepsFor(width);
  const { sheet, edge, cast, fibre } = tornEdge({
    width,
    height,
    seed,
    baseline,
    amplitude: height * amplitude,
    steps,
    /* negative: the fibres stand a little PROUD of the edge, which is where
       they are on a real sheet — the core pulls out past the surface */
    lip: -1.6,
  });

  return (
    <div
      ref={ref}
      className={`tear${flip ? ' tear--flip' : ''}${className ? ` ${className}` : ''}`}
      style={{ '--tear-h': `${height}px` }}
      aria-hidden="true"
    >
      <svg
        className="tear__svg"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          {/* The grit.

              This used to do the tearing, at a dozen pixels of throw, and it
              did not work: a displacement that big does not roughen an edge,
              it smears it, and the result was blown soot rather than paper.
              The tearing is geometry now (lib/tear.js). What is left here is
              the last pixel or two — high frequency, small throw — which is
              what stops the curve reading as a curve. */}
          <filter
            id={`deckle-${uid}`}
            x="-3%"
            y="-80%"
            width="106%"
            height="260%"
            filterUnits="objectBoundingBox"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.42 0.78"
              numOctaves="3"
              seed={seed * 7 + 3}
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale="2.6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* The fray — the paper's core pulling out past its surface. A
              thin stroke, pushed about two pixels at a frequency fine enough
              that the stroke breaks into hairs instead of wobbling, and a
              blur under half a pixel because fibre ends at this size are
              never in focus. */}
          <filter
            id={`fray-${uid}`}
            x="-3%"
            y="-110%"
            width="106%"
            height="320%"
            filterUnits="objectBoundingBox"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85 1.1"
              numOctaves="3"
              seed={seed * 13 + 11}
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale="3.2"
              xChannelSelector="R"
              yChannelSelector="G"
              result="d"
            />
            <feGaussianBlur in="d" stdDeviation="0.4" />
          </filter>

          {/* The shadow the lifted edge throws back. Offset up, because the
              sheet is nearer the reader than the band it covers. */}
          <filter
            id={`cast-${uid}`}
            x="-5%"
            y="-180%"
            width="110%"
            height="400%"
            filterUnits="objectBoundingBox"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation={Math.max(2.5, height * 0.055)} />
          </filter>
        </defs>

        {/* the shadow on the band behind */}
        <path className="tear__cast" d={cast} filter={`url(#cast-${uid})`} />

        {/* The fibres, behind the sheet so only what stands proud of the
            edge shows. Drawn on the edge lifted a pixel and a half and given
            a stroke wide enough that the half of it above the paper is
            actually there to be seen — at 2.2px centred on the edge, the
            crest below was covering all of it. */}
        <path
          className="tear__fringe"
          d={fibre}
          filter={`url(#fray-${uid})`}
          strokeWidth="4"
        />

        {/* The sheet, and the light along its fold. The crest sits half a
            pixel down the paper side: a lifted edge catches the light on its
            top face, which is the face you are looking at. */}
        <g filter={`url(#deckle-${uid})`}>
          <path className="tear__sheet" d={sheet} />
          <path className="tear__crest" d={edge} strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}
