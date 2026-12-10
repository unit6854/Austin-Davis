# The nib

The two drawings the page's cursor is made from. They are here and not in
`public/` because nothing loads them: the browser is given the PNGs beside
them in `public/cursors/`, which are rendered from these.

`nib.svg` is the resting pen, dark body and cream outline. `nib-gold.svg`
is the same nib with its outline in gold, used wherever the reader can open
something. The tip is at 2,2 in a 32 unit box, which is the hotspot the CSS
names in `styles/base.css`.

To change either one, edit the SVG and render both sizes again:

    magick -background none nib.svg      -resize 32x32 ../../../public/cursors/nib-32.png
    magick -background none nib.svg      -resize 64x64 ../../../public/cursors/nib-64.png
    magick -background none nib-gold.svg -resize 32x32 ../../../public/cursors/nib-gold-32.png
    magick -background none nib-gold.svg -resize 64x64 ../../../public/cursors/nib-gold-64.png
