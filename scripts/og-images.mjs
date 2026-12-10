/**
 * The pictures a link to this site previews as.
 *
 * Run by hand, not by the build, and the files it writes are committed —
 * see public/og. There are two kinds:
 *
 *   og/austin-davis.jpg   the site's own card: the wordmark on paper, torn
 *                         across the foot, the way the site's own footer
 *                         looks. Every address that is not a piece of
 *                         writing previews as this.
 *
 *   og/<slug>.jpg         a piece's own photograph, veiled and titled the
 *                         way the head of its page is. A link to a poem
 *                         should look like that poem.
 *
 * They are JPEG, deliberately. Every image on this site is WebP, which is
 * right for a browser and wrong here: several of the places a link is
 * pasted still will not render a WebP preview, and a card that fails to
 * load is worse than a plain link. 1200x630 is the size every one of them
 * crops to.
 *
 * THE FONTS. ImageMagick needs a TTF and the site ships WOFF2, so decompress
 * them first into a directory of your choosing and pass it as the argument:
 *
 *   mkdir ttf && cd ttf && npm init -y && npm i wawoff2
 *   node -e "const w=require('wawoff2'),f=require('fs');\
 *   for (const n of ['cormorant-garamond-400','ephesis-400','inter-400'])\
 *   w.decompress(f.readFileSync('../public/fonts/'+n+'.woff2'))\
 *   .then(b=>f.writeFileSync(n+'.ttf',Buffer.from(b)))"
 *
 *   node scripts/og-images.mjs ./ttf
 *
 * Nothing here is installed in the project: the fonts are already ours, the
 * decompressor is a one-off, and neither belongs in the dependency list for
 * a job that runs when a photograph changes.
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { STORIES, POEMS } from '../src/content/site.js';

/* forward slashes: ImageMagick eats a backslash in a font path and is
   then looking for a file called C:Usersyou... */
const fonts = resolve(process.argv[2] ?? './ttf').replaceAll('\\', '/');
const CORM = `${fonts}/cormorant-garamond-400.ttf`;
const EPH = `${fonts}/ephesis-400.ttf`;
const INTER = `${fonts}/inter-400.ttf`;

const W = 1200;
const H = 630;
const ESPRESSO = '#1B120D';
const INK = '#211711';
const GOLD = '#8E5624';
const GOLD_ON_DARK = '#E7BE7C';
const CREAM = '#FBF7F0';

const OUT = 'public/og';
mkdirSync(OUT, { recursive: true });

const magick = (args) => execFileSync('magick', args, { stdio: ['ignore', 'pipe', 'inherit'] });

/* ---------- the site's own card ---------- */

/* The torn edge. Two slow waves carry the shape and a small jitter gives it
   the fibre, with the odd deeper bite — the same edge components/PaperTear
   draws, built out of points instead of a filter. The seed is fixed so the
   card is the same card every time this is run. */
function tear(base, seed) {
  let s = seed;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const pts = [];
  for (let x = -12; x <= W + 12; x += 14 + Math.round(rnd() * 7)) {
    const wave = 7 * Math.sin(x / 96) + 3.4 * Math.sin(x / 27 + 1.3);
    const bite = rnd() < 0.08 ? rnd() * 11 : 0;
    pts.push([x, +(base + wave + (rnd() - 0.5) * 5.5 + bite).toFixed(1)]);
  }
  return pts;
}

function siteCard() {
  const pts = tear(492, 20261210);
  const poly = [...pts.map((p) => p.join(',')), `${W + 12},${H + 12}`, `-12,${H + 12}`].join(' ');
  const fibre = pts.map((p) => `${p[0]},${(p[1] - 2.1).toFixed(1)}`).join(' ');

  const draw = [
    `fill '${ESPRESSO}' stroke none polygon ${poly}`,
    `fill none stroke '#DBD1BB' stroke-width 1.5 polyline ${fibre}`,
    `fill '${GOLD}' stroke none rectangle 452,356 748,357.2`,
    `fill '${GOLD}' polygon 600,349 607.5,356.6 600,364 592.5,356.6`,
  ].join(' ');

  magick([
    '-size', `${W}x${H}`, 'gradient:#FCF8F2-#EDE6D5',
    '(', '-size', `${W}x${H}`, 'radial-gradient:#00000000-#2A1D1640', ')',
    '-compose', 'over', '-composite',
    /* the same fine grain every surface on the site carries */
    '(', '+clone', '-fill', 'gray50', '-colorize', '100',
    '-attenuate', '0.6', '+noise', 'Gaussian', '-colorspace', 'gray', ')',
    '-compose', 'overlay', '-define', 'compose:args=20', '-composite',
    '-draw', draw,
    '-font', EPH, '-fill', INK, '-pointsize', '164', '-gravity', 'north',
    '-annotate', '+0+136', 'Austin Davis',
    '-font', INTER, '-fill', GOLD, '-pointsize', '26', '-kerning', '7.5',
    '-annotate', '+5+392', 'WRITER  ·  POET  ·  STORYTELLER',
    '-font', CORM, '-fill', CREAM, '-pointsize', '42', '-kerning', '0',
    '-annotate', '+0+540', 'Stories about remembering how to live.',
    '-font', INTER, '-fill', GOLD_ON_DARK, '-pointsize', '20', '-kerning', '5',
    '-annotate', '+3+597', 'AUSTINRDAVIS.COM',
    '-strip', '-interlace', 'Plane', '-quality', '92',
    `${OUT}/austin-davis.jpg`,
  ]);
  return 'austin-davis.jpg';
}

/* ---------- a piece's own card ---------- */

/* The title is set as a caption rather than a line, so a long one wraps
   inside the measure instead of running off the edge, and the eyebrow is
   then placed above however many lines it took. */
function pieceCard({ slug, title, eyebrow }) {
  const source = `public/images/writing/${slug}-1344.webp`;
  const tmp = `${OUT}/.title.png`;

  magick([
    '-background', 'none', '-fill', CREAM, '-font', CORM,
    '-pointsize', '72', '-interline-spacing', '-6',
    '-size', '1030x', `caption:${title}`, tmp,
  ]);
  const titleHeight = Number(magick(['identify', '-format', '%h', tmp]).toString());

  magick([
    source,
    '-resize', `${W}x`, '-gravity', 'center', '-extent', `${W}x${H}`,
    '-modulate', '96,104,100',
    /* the veil, heavy at the foot where the writing sits and clear at the
       head where the photograph should be a photograph */
    '(', '-size', `${W}x${H}`, 'gradient:#09090800-#090908E0', ')',
    '-compose', 'over', '-composite',
    '(', '-size', `${W}x${H}`, 'gradient:#09090826-#09090866', ')',
    '-compose', 'over', '-composite',
    '-font', EPH, '-fill', CREAM, '-pointsize', '54', '-gravity', 'northwest',
    '-annotate', '+66+40', 'Austin Davis',
    tmp, '-gravity', 'southwest', '-geometry', '+62+74', '-composite',
    '-font', INTER, '-fill', GOLD_ON_DARK, '-pointsize', '21', '-kerning', '6',
    '-gravity', 'southwest', '-annotate', `+70+${74 + titleHeight + 8}`, eyebrow,
    '-strip', '-interlace', 'Plane', '-quality', '90',
    `${OUT}/${slug}.jpg`,
  ]);

  rmSync(tmp);
  return `${slug}.jpg`;
}

const written = [siteCard()];
for (const story of STORIES) {
  written.push(pieceCard({ slug: story.slug, title: story.title, eyebrow: 'STORY' }));
}
for (const poem of POEMS) {
  if (!poem.scene) continue; /* a poem with no photograph of its own takes the site's card */
  written.push(pieceCard({ slug: poem.slug, title: poem.title, eyebrow: 'A POEM' }));
}

console.log(`og: ${written.length} written`);
