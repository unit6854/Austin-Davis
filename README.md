# Austin Davis

An immersive, editorial site for Austin Davis — writer, poet, storyteller.

React + Vite, no UI framework. Deploys to Netlify.

```bash
npm install
npm run dev      # http://localhost:5180
npm run build    # → dist/
npm run preview
```

## Where things live

```
src/
  content/site.js      ← all copy, nav, social links. Change words here.
  content/writing/     ← the pieces themselves, one file per piece
  components/          Hero, Navigation, Welcome, StoryFeature, QuoteSection,
                       JourneyLinks, Newsletter, Footer, Dateline, Sheet,
                       PoemSheet, PageBackground, Ground, SeasonalBackground,
                       ReturnNote, CopyNote
  pages/               Home, SectionPage (stories), Story, Poems, Poem,
                       About, NotFound
  styles/base.css      design tokens: colour, type, spacing, motion
  lib/                 reveal, entrance, momentum scrolling, quoting
public/images/         the road, the page scenes, photographs, paper, tears
```

**All copy is in `src/content/site.js`.** Nothing is hard-coded in components.

## Adding content

- **A new piece of writing** — add a file to `src/content/writing/` exporting
  `STANZAS`: an array of stanzas, each an array of lines. The author's line
  breaks are preserved exactly, so type the lines as written rather than
  reflowing them into paragraphs. Then add an entry alongside `FIRST_STORY`
  in `site.js` (`title`, `slug`, `date`, `description`, `excerpt`, `stanzas`)
  and register it in `STORIES` in `src/pages/Story.jsx`.
- **Dates** — `date` is a plain ISO string (`'2026-08-30'`). The story page
  renders it through `<Dateline>`; the card and the stories list show the
  month and year.
- **A new poem** — a file in `src/content/writing/poems/` exporting `STANZAS`,
  and an entry in `POEMS` in `site.js` (`title`, `slug`, `date` or `null`,
  `stanzas`). It appears as a leaf on `/poems` and gets `/poems/<slug>`.
- **The poems page** lays the poems out as six leaves on the desk — title,
  first line, date. Picking one up draws a pencil ring round it and opens the
  whole poem underneath, its lines arriving as they are scrolled to; the
  address becomes `/poems#<slug>`, so an open poem can be passed on.
- **About** — `ABOUT` in `site.js`: the hero copy, the short account of
  where the writing started, the reason the site exists, and the six lines.
  The page itself is `src/pages/About.jsx`; its hero runs the wood through
  the year with the same `SeasonalBackground` the road uses.
- **Halfway down a story or a poem** a note asks whether to go back to the
  top (`components/ReturnNote`). It watches the lower half of the piece
  cross the middle of the window, so nothing runs on scroll.
- **Social icons** — `SOCIAL_LINKS` in `site.js` is empty on purpose; no URLs
  were invented. Add `{ platform: 'instagram', label: 'Instagram', href: '…' }`
  and the icon appears in the footer. `instagram`, `youtube` and `email` icons
  are already drawn.

## Fonts

Self-hosted from `public/fonts/`, not fetched from Google — no third-party
request stands between the visitor and the first paint, and the two faces the
hero needs are preloaded from the document head. Cormorant Garamond, Inter
and Caveat are variable fonts, so each family is one file declared once with
the range of weights the site uses (Cormorant 400–500 plus the 400 italic,
Inter 400–600, Caveat 500); Ephesis is the signature. About 230 KB, cached
for a year.

`src/styles/fonts.css` also declares **metric-matched fallbacks**. Cormorant's
x-height is 0.391em against Georgia's 0.484em, so before this the headline
rendered about a quarter too large and then snapped smaller once the real
face arrived. The fallback faces rescale the local system font to the real
one's measured metrics, so the text occupies identical space before and after
the swap. Measured on a throttled load: the headline holds one size
throughout and **CLS is 0.000**.

The numbers came from measuring the actual font files in the browser. If you
change a family, re-measure rather than guessing.

## The writing travels with its credit

Anything inside a `.writing` element can be selected and copied. Copying a
passage of forty characters or more rewrites the clipboard to carry the
passage, the author, the piece (`data-piece` on the block) and the page's
address — `src/lib/quote.js` — and a pinned note says so (`CopyNote`).

## Every address is a real page

`npm run build` renders every route to HTML (`scripts/prerender.js`), with
its own title, description, preview image and preload, and writes a
`404.html` for everything else. Netlify serves the files directly and sends
any other path to the 404 page with a real 404 status — see `netlify.toml`,
which also sets the site's security headers (a Content-Security-Policy
allowing only this origin's scripts, fonts and images, inline style
attributes and the generated SVG textures; no framing).

## Newsletter

Wired to **Netlify Forms** — no backend, no third-party script. The static
form in `index.html` is what Netlify's build crawler detects; the React form
posts to it. Submissions appear under **Forms** in the Netlify dashboard.
To pipe them to Mailchimp/ConvertKit/Buttondown, add a Netlify form
notification or an outgoing webhook.

## The seasonal background

The hero is not one photograph but a slow environmental cycle — the same
camera left in place while the year goes past. `src/components/
SeasonalBackground.jsx` owns it, and every timing lives in the `CYCLE`
constant at the top of that file.

| Order | Scene | Source file | Holds for | Fades in over |
| --- | --- | --- | --- | --- |
| 1 | Summer, sunrise | `images/Seasons/Hero.png` | 5 s | 4 s |
| 2 | Summer, night | `images/Seasons/Night hero.png` | 5 s | 5 s (dusk) |
| 3 | Autumn | `images/Seasons/Autumn Hero.png` | 5 s | 5 s (dawn) |
| 4 | Winter | `images/Seasons/Winter Hero.png` | 5 s | 4 s |
| 5 | Spring | `images/Seasons/Spring Hero.png` | 5 s | 4 s (the thaw) |

Then round again to summer — **47 seconds** for a full year. The
cycle starts on summer so the first thing a visitor sees is the golden-hour
frame the site was designed around; read as a loop the order is exactly
Spring → Summer → Autumn → Winter → Spring.

Day and night share one timeline rather than running as a second cycle,
because only the summer scene has a night photograph. The fades into and out
of night are a little longer than a season change, so dusk and dawn read as the
light going rather than a picture being swapped.

**How the crossfade works.** Two `<img>` layers are created once and reused
forever. The back layer holds what you are looking at; the front layer fades
the next scene in *over the top of it*. Because the layer underneath stays
fully opaque throughout, there is never a frame where both are partly
transparent — so no flash, no black frame, no wash. When the fade completes
the two layers swap roles: the now-visible front becomes the back, and the
old back (invisible beneath it) has its opacity reset and its next source
set. Nothing is added to or removed from the DOM.

Only `opacity` animates, on `cubic-bezier(0.45, 0.02, 0.25, 1)` — slow to
start, a little acceleration, a long settle. The scroll parallax lives on a
wrapper (`.hero__parallax`), so the layers themselves never transform.

**Performance.** The first frame is preloaded from `index.html` with
`fetchpriority="high"`. The scene *after next* is warmed with an `Image()`
during each hold, so a fade never waits on the network, and a fade will not
begin until the incoming frame has actually decoded. There is no React state
and no `requestAnimationFrame` loop — the whole thing is timers plus CSS
transitions. The cycle pauses on `visibilitychange` when the tab is hidden.

**Reduced motion.** `prefers-reduced-motion: reduce` stops the cycle
entirely: the summer frame is shown and nothing else is even downloaded.

**Bright scenes turn the type over.** Winter and spring are bright enough
that cream copy would wash out on them. Those scenes carry `light: true`;
`SeasonalBackground` sets `data-scene-light` on `<html>`, and the hero's
colour tokens flip to ink with a light halo plus a soft mist behind the copy
— transitioning on exactly the same duration and curve as the image
underneath. Measured contrast at rest, every scene, desktop and mobile:
**5.9:1 to 15.1:1**.

## Images

Generated from the supplied source art with ImageMagick:

| File | From | Notes |
| --- | --- | --- |
| `hero/wood-{1100,1600,2400,3200}.webp` | `images/Hero wood/wood-3200.jpg` | Lanczos from the 3200 master, quality **88** — the point where it measures no further from a lossless downsample than the Unsplash JPEG did, at 10–17% fewer bytes. The master JPEG sits in `images/` with the other raw sources, so it is not deployed |
| `seasons/{spring,summer,summer-night,autumn,winter}-1684.webp` | `images/Seasons/*.png` | quality **95** — 2% RMSE from quality 100 at a third of the bytes |
| `seasons/…-1280.webp` / `…-880.webp` | `images/Seasons/*.png` | quality 92 / 90 for narrower viewports |
| `hero.webp` | `images/Hero.png` | the original quality-100 conversion, kept as the archive copy |
| `pop.webp` | `images/Mock.png` | de-rotated, regrained archival photograph |
| `leaf.webp` | `images/Mock.png` | cut out on the HSV saturation channel |
| `torn-down.webp` | `images/Paper.png` | torn edge under the hero on phones |
| `paper-edge-up.webp` | `images/Paper edge 2.png` | quality **95** — the footer scrap’s ragged top, loaded lazily |
| `pages/about-{summer,autumn,winter,spring}-1867.webp` | `images/About page change/*.png` | quality **95** at the source size — the wood on About, through the year |

| `paper-full.webp` | `images/Full paper.png` | quality **100** — the whole sheet, behind the newsletter and the first-story card |
| `tomato.webp` | `images/Tomato.png` | quality 95 at 940px — twice the widest size it renders at |
| `paper-texture.webp`, `frame-texture.webp` | `images/Paper.png` | four-way mirrored, seamless |

Every raw source image lives in `images/`; the PNGs in `images/Seasons/` are
never modified. `Night hero.png` is one
pixel wider than the others and is cropped to 1684 on the way out so all five
frames align exactly.

The browser picks one width per scene from `srcset`. A phone loads about
860 KB across the whole five-scene cycle, and only as each scene is reached.

## Motion

Everything is CSS transforms and opacity, driven by `IntersectionObserver`
and one `requestAnimationFrame` scroll handler that is attached only while
the hero is on screen.

**Momentum scrolling** (`src/lib/momentum.js`) intercepts the wheel and the
scrolling keys, keeps its own target position, and eases the real scroll
toward it each frame. Nothing is virtualised and no wrapper is transformed,
so anchors, focus, find-in-page and the scrollbar all still work. `LERP` at
the top of the file sets the weight — lower is heavier, currently `0.062`.
It stays off for touch pointers, which have momentum of their own.

`prefers-reduced-motion: reduce` disables the momentum scrolling, the
parallax, the drifting light and every entrance animation.
