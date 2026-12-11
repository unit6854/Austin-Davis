/**
 * The site's icon: Austin's initials, in the site's own face.
 *
 * Run by hand like scripts/og-images.mjs, and takes the same argument — a
 * directory of TTFs decompressed from public/fonts. See the header of that
 * file for the three lines that produce it.
 *
 *   node scripts/icons.mjs ./ttf
 *
 * Two drawings, not one, because an icon is read at two sizes that have
 * nothing in common:
 *
 *   large   the home screen and the tab strip of a desktop, where the
 *           letters have room to be letters.
 *
 *   small   16 and 32 pixels, where a Garamond's hairlines disappear in
 *           the downsample and gold on near-black has less contrast to
 *           spend than cream did. Same letters, a shade brighter, and the
 *           strokes thickened before the resize so what survives is still
 *           an A and a D.
 *
 * Gold on the dark, which is what the icon was before any of this and what
 * Austin asked for back on 10 December 2026. The only thing that changed is
 * that the letters are drawn here rather than named as a font in an SVG.
 *
 * PNG and ICO only. There was an SVG here until 10 December 2026, setting
 * the initials in `Georgia, serif` — but a font named in an SVG icon is the
 * reader's font, not ours, so it was a different icon on every machine and
 * nothing at all where the format is refused. Safari will not take an SVG
 * for a home screen icon either. A raster drawn once in Cormorant is the
 * same everywhere.
 */

import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

/* forward slashes: ImageMagick eats a backslash in a font path and is then
   looking for a file called C:Usersyou... */
const fonts = resolve(process.argv[2] ?? './ttf').replaceAll('\\', '/');
const CORM = `${fonts}/cormorant-garamond-400.ttf`;

/* the ground and the gold the icon has always been */
const GROUND = '#12110D';
const GOLD = '#BC9057';
/* a shade up, for the two sizes where the gold has to carry on its own */
const GOLD_BRIGHT = '#C79A60';

const magick = (args) => execFileSync('magick', args, { stdio: 'inherit' });
const work = mkdtempSync(join(tmpdir(), 'icons-'));
const ground = [
  '-size', '512x512', `xc:${GROUND}`,
  '(', '-size', '512x512', 'radial-gradient:#2E2316-#100E0A', ')',
  '-compose', 'over', '-composite',
];

const large = join(work, 'large.png');
const small = join(work, 'small.png');

magick([
  ...ground,
  '-font', CORM, '-fill', GOLD, '-pointsize', '300', '-kerning', '8',
  '-gravity', 'center', '-annotate', '+0+16', 'AD',
  '-strip', large,
]);

magick([
  ...ground,
  '-font', CORM, '-fill', GOLD_BRIGHT, '-stroke', GOLD_BRIGHT, '-strokewidth', '9',
  '-pointsize', '392', '-kerning', '12',
  '-gravity', 'center', '-annotate', '+0+22', 'AD',
  '-strip', small,
]);

/* the tab, and anything else that asks for a favicon */
magick([
  '(', small, '-resize', '16x16', ')',
  '(', small, '-resize', '32x32', ')',
  '(', small, '-resize', '48x48', ')',
  '-strip', 'public/favicon.ico',
]);

/* the home screen, the install prompt, and the tab on a high-density screen */
for (const [name, size] of [
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
]) {
  magick([large, '-resize', `${size}x${size}`, '-strip', `public/${name}`]);
}

rmSync(work, { recursive: true, force: true });
console.log('icons: favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png');
