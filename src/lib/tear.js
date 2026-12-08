/* ==========================================================================
   The torn edge — geometry.

   A real torn edge is not a row of random teeth. Pull a sheet apart by hand
   and three things happen at three different scales, all at once:

     · the tear wanders. Over the width of a page it drifts an inch or more,
       in long slow arcs, because your two hands are not travelling in a
       straight line.
     · it stutters. Every few centimetres the fibres give way in a run and
       the line jumps, then settles.
     · it frays. At the millimetre scale the edge is not a line at all — it
       is the ends of the fibres themselves.

   The first two are this file: layered value noise (fractional Brownian
   motion), drawn through a smooth curve so the edge bends rather than
   zig-zags. The third is not geometry at all and cannot be — a path with a
   point every tenth of a millimetre would be megabytes. It is done in the
   paint, with a turbulence displacement filter, in components/PaperTear.

   Everything here is a pure function of its seed, so the server and the
   browser draw exactly the same edge and the page does not change under the
   reader on hydration.
   ========================================================================== */

/** A hash with good avalanche — one integer in, one number in [0,1) out. */
function hash(i, seed) {
  let h = Math.imul(i ^ seed, 0x27d4eb2d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Value noise: random at the integers, smooth (and flat) in between. */
function valueNoise(x, seed) {
  const i = Math.floor(x);
  const f = x - i;
  /* smootherstep — zero first AND second derivative at the knots, so the
     curve has no faint kink showing at every integer */
  const u = f * f * f * (f * (f * 6 - 15) + 10);
  return hash(i, seed) * (1 - u) + hash(i + 1, seed) * u;
}

/**
 * Fractional Brownian motion, in [-1, 1].
 *
 * Each octave is half as tall and a little over twice as frequent as the one
 * before. The 2.07 rather than 2 is deliberate: at exactly 2 the octaves
 * share their knots and the sum develops a visible beat.
 */
function fbm(x, seed, octaves = 5) {
  let sum = 0;
  let amp = 1;
  let freq = 1;
  let norm = 0;
  for (let o = 0; o < octaves; o += 1) {
    sum += amp * (valueNoise(x * freq, seed + o * 1013) * 2 - 1);
    norm += amp;
    amp *= 0.5;
    freq *= 2.07;
  }
  return sum / norm;
}

/**
 * The profile of one torn edge: `steps + 1` offsets, in [-1, 1]-ish, sampled
 * evenly from 0 to 1 across the width.
 *
 * Two terms, because a tear is not symmetrical. The wander is ordinary noise
 * and goes both ways. The runs only ever go one way — into the sheet — so
 * they are a second, sharper noise, rectified and raised to a power so that
 * most of it is nothing and occasionally it bites.
 */
function profile(steps, seed, { bite = 0.5 } = {}) {
  const out = new Array(steps + 1);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    /* the long drift — one slow arc or two across the whole width */
    const wander = fbm(t * 4.2, seed, 4);
    /* The ragged detail: features a few pixels across, which is the scale a
       torn edge actually reads at from a seat in front of the screen. This
       term does most of the work. It used to be an order of magnitude
       coarser and the edge looked like ripped card rather than paper. */
    const grain = fbm(t * 14 + 200, seed + 3331, 3);
    /* and the runs. Rectified and cubed, so most of the length is quiet and
       every so often the fibres give way and the tear takes a real bite out
       of the sheet. Downward, into the paper — that is the direction a tear
       travels when the hand holding the sheet gives. */
    const sharp = fbm(t * 19 + 40, seed + 7717, 3);
    const run = sharp > 0 ? sharp * sharp * sharp : 0;
    out[i] = wander * 0.62 + grain * 0.42 + run * bite;
  }
  return out;
}

/**
 * A smooth path through the points, as cubic Béziers.
 *
 * Catmull-Rom converted to Bézier control points: each segment's handles are
 * a sixth of the way along the line between its neighbours, which is the
 * curve that passes through every point without overshooting between them.
 * `tension` below 1 pulls the handles in and tightens the corners, which is
 * what a tear does where it has run.
 */
function smoothPath(points, tension = 0.45) {
  const n = points.length;
  let d = `M ${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i += 1) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 >= n ? n - 1 : i + 2];
    const c1x = p1.x + ((p2.x - p0.x) / 6) * tension;
    const c1y = p1.y + ((p2.y - p0.y) / 6) * tension;
    const c2x = p2.x - ((p3.x - p1.x) / 6) * tension;
    const c2y = p2.y - ((p3.y - p1.y) / 6) * tension;
    d +=
      ` C ${c1x.toFixed(2)},${c1y.toFixed(2)}` +
      ` ${c2x.toFixed(2)},${c2y.toFixed(2)}` +
      ` ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
  }
  return d;
}

/**
 * Build one torn edge.
 *
 * @param {object}  o
 * @param {number}  o.width     viewBox width — the path is drawn in these units
 * @param {number}  o.height    viewBox height
 * @param {number}  o.seed      any integer; the same seed is the same edge
 * @param {number}  o.baseline  where the edge sits, 0 (top) to 1 (bottom)
 * @param {number}  o.amplitude how far it wanders, in viewBox units
 * @param {number}  o.steps     how many points; more is smoother and heavier
 * @param {number}  o.lip       how far below the edge the exposed fibre runs
 *
 * @returns {{edge: string, sheet: string, fibre: string}}
 *   `sheet` is the closed shape to fill — the edge, then down and round the
 *   bottom. `edge` is the open curve on its own, for stroking. `fibre` is the
 *   same curve pushed down by `lip`, which is where the torn underside shows.
 */
export function tornEdge({
  width = 1440,
  height = 120,
  seed = 1,
  baseline = 0.42,
  amplitude = 30,
  steps = 72,
  lip = 7,
} = {}) {
  const base = height * baseline;
  const offsets = profile(steps, seed);

  const pts = offsets.map((off, i) => ({
    x: (i / steps) * width,
    /* kept clear of both ends of the box: the displacement filter in the
       paint pushes the edge several more pixels either way, and anything
       that reaches the box is clipped to a straight line */
    y: Math.max(10, Math.min(height - 10, base + off * amplitude)),
  }));

  const edge = smoothPath(pts);
  const fibrePts = pts.map((p) => ({ x: p.x, y: Math.min(height - 4, p.y + lip) }));

  /* The sheet runs well past the bottom of the box on purpose.

     The displacement filter in the paint moves the whole shape, its bottom
     edge included — so a sheet that stopped at `height` came back from the
     filter with a ragged bottom as well as a ragged top.

     On the sheet that costs nothing — below it is the band's own colour. On
     the shadow it cost a great deal: the shadow is dark, and it was coming
     out from under the sheet's ragged foot as a dashed line drawn across
     the page. So the shadow stops while the sheet is still solid, which
     puts it back underneath where it belongs. */
  const foot = height * 2.6;
  const castFoot = height * 1.25;

  return {
    edge,
    fibre: smoothPath(fibrePts),
    sheet: `${edge} L ${width},${foot} L 0,${foot} Z`,
    cast: `${edge} L ${width},${castFoot} L 0,${castFoot} Z`,
  };
}

/**
 * How many points an edge needs at a given on-screen width.
 *
 * The path is drawn in viewBox units and stretched to the element, so a wide
 * window spreads the same curve further apart. Sampling by the real width
 * keeps the tear the same size in millimetres whatever the window is doing,
 * which is the whole difference between a torn sheet and a decorative wave.
 */
export function stepsFor(pixelWidth) {
  return Math.max(70, Math.min(520, Math.round(pixelWidth / 3.5)));
}
