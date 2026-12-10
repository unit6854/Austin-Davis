/**
 * Every word on the site lives here, so copy can be changed without touching layout.
 */

/**
 * The five quiet destinations. "What I'm Building" is deliberately not here —
 * the software work is kept out of the writing's way and lives in the footer,
 * where someone looking for it will find it and nobody else has to.
 */
export const NAV_LINKS = [
  { label: 'Stories', to: '/stories' },
  { label: 'Poems', to: '/poems' },
  { label: 'About', to: '/about' },
  { label: 'Start Here', to: '/start-here' },
  { label: 'Contact', to: '/contact' },
];

/** the secondary way in, carried by the footer only */
export const FOOTER_LINKS = [{ label: 'What I’m Building', to: '/building' }];

/**
 * Social accounts. Only add an entry once the account actually exists —
 * an empty list simply renders nothing. Austin confirmed these two on
 * 2026-12-04; there is no Instagram, YouTube or LinkedIn URL yet, so there is
 * no Instagram, YouTube or LinkedIn link.
 */
export const SOCIAL_LINKS = [
  {
    platform: 'tiktok',
    label: 'TikTok',
    href: 'https://www.tiktok.com/@ogknowme',
  },
  {
    platform: 'facebook',
    label: 'Facebook',
    href: 'https://www.facebook.com/share/1CaigLRqTd/?mibextid=wwXIfr',
  },
];

/**
 * The hero.
 *
 * `photo` is WebP at four widths, all cut from the 3200 master with a
 * Lanczos resample and encoded at quality 88 — the quality where the WebP
 * measures no further from a lossless downsample of the master than the
 * JPEG it replaces did, while weighing 10 to 17 per cent less. Converted
 * 2026-12-06, on Austin's approval of the frame.
 *
 * Source: Unsplash, photo-1482192596544. Free under the Unsplash License —
 * free to use, commercial included, no permission and no credit required.
 * Real photography, not generated, which is the standing rule here.
 */
export const HERO = {
  eyebrow: 'Writer · Poet · Storyteller',
  titleTop: 'The moments',
  titleItalic: 'that changed everything.',
  supporting:
    'Stories, poems, and reflections about the people we carry, the moments we remember, and the things we understand later.',
  cue: 'Start Reading',
  photo: {
    src: '/images/hero/wood-1600.webp',
    srcset: [
      '/images/hero/wood-1100.webp 1100w',
      '/images/hero/wood-1600.webp 1600w',
      '/images/hero/wood-2400.webp 2400w',
      '/images/hero/wood-3200.webp 3200w',
    ].join(', '),
    width: 1600,
    height: 1067,
  },
};

/**
 * Nothing reads this block as of 2026-12-05. The homepage band it was
 * written for came off in the rebuild — the page now opens on one sentence
 * (EPIGRAPH) and goes straight to the archive (WORKS). The copy and the two
 * family photographs are Austin's and are kept here rather than deleted,
 * because copy is not mine to throw away; if a band wants them again they
 * are ready.
 */
export const WELCOME = {
  eyebrow: 'Welcome',
  title: 'I write about the things that shaped me.',
  lines: [
    'The people.',
    'The moments.',
    'The places.',
    'The lessons I didn’t understand until I was older.',
  ],
  closing: 'If you’re here, maybe you have your own story too.',
  cta: { label: 'Read my story', to: '/about' },
  /* `note` / `noteAttribution` were removed on 2026-12-04. They held "The
     best things in life aren't things at all" over "— Pop", which is not
     something Austin ever said Pop said. Never attribute a line to a real
     person without him giving it. */
  annotation: 'The things we understand later.',
  /* The two family photographs that stood in the frame, alternating on a
     ten second hold. */
  photos: [
    {
      src: '/images/family/grandparents',
      alt: 'Pop and Granny in the back yard, standing behind one of the grandchildren on a swing set.',
    },
    {
      src: '/images/family/pool',
      alt: 'Two children sitting in a paddling pool in the yard on a summer afternoon, pouring water from a cup.',
    },
    {
      src: '/images/family/cat',
      /* the scan is only 600px across, so it is served at that one size —
         upscaling it would only soften it */
      widths: [600],
      alt: 'A boy in a red shirt sitting on the kitchen floor by the window, holding a grey and white cat in his lap.',
    },
  ],
};

import {
  STANZAS as THE_THINGS_I_DIDNT_UNDERSTAND,
  BREAKS as THE_THINGS_I_DIDNT_UNDERSTAND_BREAKS,
} from './writing/the-things-i-didnt-understand.js';
import { STANZAS as THE_YEARS_BENEATH_THE_DUST } from './writing/the-years-beneath-the-dust.js';
import {
  STANZAS as THE_PEOPLE_I_THOUGHT_WOULD_BE_HERE,
  BREAKS as THE_PEOPLE_I_THOUGHT_WOULD_BE_HERE_BREAKS,
} from './writing/the-people-i-thought-would-be-here.js';

/**
 * The published stories, newest first. The full text lives in ./writing/ —
 * one file per piece, transcribed verbatim, so the words stay separate from
 * the layout.
 */
/**
 * A piece of writing's own photograph.
 *
 * Every story and every poem stands on a picture of its own at the
 * head of its page, cut to three widths under /images/writing/<slug>. They
 * were supplied by Austin in December 2026 and converted at quality 90,
 * which is what he asked for; the widest is the source's own 1344, so
 * nothing is enlarged.
 *
 * The exception is the room in "The Years Beneath the Dust", replaced on
 * 10 December 2026 with a new photograph and cut at quality 100 at his
 * word. That is why its three files are around four times the size of
 * every other picture here.
 */
const WRITING_WIDTHS = [880, 1280, 1344];

/**
 * Each picture's own average brightness, nought to one, measured off the
 * file with ImageMagick and recorded here so the page can give a dark
 * photograph its light back without anybody guessing at a number. The two
 * street lamps at night sit at 0.14 where the room with the sun in it sits
 * at 0.42 — three times the light. See components/PageBackground, liftFor.
 *
 * Re-measure the entry if a picture is ever replaced.
 */
const MEANS = {
  'a-recollection-of-my-heart': 0.213,
  'from-the-depths': 0.28,
  'lost-in-wonderland': 0.359,
  'music-intertwined-with-love': 0.3,
  'specks-of-dust': 0.263,
  'streetlight-soliloquy': 0.146,
  'the-battlefield-of-us': 0.333,
  'the-edge-of-a-cliff-or-the-bottom-of-the-sea': 0.393,
  'the-people-i-thought-would-be-here': 0.313,
  'the-things-i-didnt-understand': 0.245,
  'the-years-beneath-the-dust': 0.341,
  'thoughts-of-the-night': 0.144,
};

const picture = (slug, alt) => ({
  base: `/images/writing/${slug}`,
  widths: WRITING_WIDTHS,
  width: 1344,
  height: 756,
  mean: MEANS[slug],
  alt,
});

export const STORIES = [
  {
    title: 'The Years Beneath the Dust',
    slug: 'the-years-beneath-the-dust',
    scene: picture(
      'the-years-beneath-the-dust',
      'A tan leather sofa in a quiet room, the sun going down over the water beyond a sliding glass door, the light falling in bars across the floor and catching the dust in the air.',
    ),
    date: '2026-12-09',
    description:
      'The room I spent years in, the friend I never got to say goodbye to, and what it cost to stay.',
    excerpt: [
      'There was a room where I spent years watching my life happen.',
      'The room was rarely empty, yet somehow, I was always alone.',
      'I used to think I was living.',
    ],
    stanzas: THE_YEARS_BENEATH_THE_DUST,
    /* How the piece is written, which decides how it is set. 'lines' is the
       default and the other two stories take it: a line at a time, the
       author's breaks kept, a wrap hung under its own line. This one is
       written in paragraphs — each string here is a paragraph of twenty-five
       words or so, not a line — so it is set as paragraphs, flush left with
       space between them. See .sheet-prose--paragraphs in Sheet.css. */
    setting: 'paragraphs',
    cta: 'Read the story',
  },
  {
    title: 'The People I Thought Would Be Here',
    slug: 'the-people-i-thought-would-be-here',
    scene: picture('the-people-i-thought-would-be-here', 'A worn skateboard lying upturned at the kerb at sunset, a weed growing out of a crack in the pavement in front of it.'),
    date: '2026-09-09',
    description:
      'The friends I lost, the ones who are still here, and how little time we actually had.',
    excerpt: [
      'I miss him.',
      'Sometimes that’s all I can think to say.',
      'I miss him.',
    ],
    stanzas: THE_PEOPLE_I_THOUGHT_WOULD_BE_HERE,
    breaks: THE_PEOPLE_I_THOUGHT_WOULD_BE_HERE_BREAKS,
    cta: 'Read the story',
  },
  {
    title: 'The Things I Didn’t Understand',
    slug: 'the-things-i-didnt-understand',
    scene: picture('the-things-i-didnt-understand', 'A ripe tomato on the vine, still speckled with soil, in warm low light.'),
    date: '2026-08-30',
    description:
      'A letter to my grandfather, and the lessons I was too young to recognize.',
    excerpt: [
      'My grandfather, Pop, used to sit outside all the time.',
      'Watching.',
      'Listening.',
    ],
    stanzas: THE_THINGS_I_DIDNT_UNDERSTAND,
    breaks: THE_THINGS_I_DIDNT_UNDERSTAND_BREAKS,
    cta: 'Read the story',
  },
];

/**
 * The one the homepage puts up as the featured story — the newest, which is
 * what someone who has been here before came back for.
 */
export const FEATURED_STORY = STORIES.find(
  (story) => story.slug === 'the-years-beneath-the-dust',
);

/**
 * The first door on Start Here, which is a different question: not what is
 * newest, but what a stranger should read first. The letter to Pop is the
 * gentler way in — family, memory, patience, ordinary afternoons — and the
 * harder pieces follow it rather than meeting someone at the door. It is
 * pinned deliberately, so featuring a new story does not move it.
 */
const FIRST_DOOR = STORIES.find(
  (story) => story.slug === 'the-things-i-didnt-understand',
);

import { STANZAS as STREETLIGHT_SOLILOQUY } from './writing/poems/streetlight-soliloquy.js';
import { STANZAS as THE_BATTLEFIELD_OF_US } from './writing/poems/the-battlefield-of-us.js';
import { STANZAS as THE_EDGE_OF_A_CLIFF } from './writing/poems/the-edge-of-a-cliff-or-the-bottom-of-the-sea.js';
import { STANZAS as A_RECOLLECTION_OF_MY_HEART } from './writing/poems/a-recollection-of-my-heart.js';
import { STANZAS as THOUGHTS_OF_THE_NIGHT } from './writing/poems/thoughts-of-the-night.js';
import { STANZAS as MUSIC_INTERTWINED_WITH_LOVE } from './writing/poems/music-intertwined-with-love.js';
import { STANZAS as SPECKS_OF_DUST } from './writing/poems/specks-of-dust.js';
import { STANZAS as FROM_THE_DEPTHS } from './writing/poems/from-the-depths.js';
import { STANZAS as LOST_IN_WONDERLAND } from './writing/poems/lost-in-wonderland.js';

/**
 * The poems, oldest first — they read as a life that way, and Austin has said
 * they were written in order.
 *
 * `date` is the day each was first posted to his WritersCafe page
 * (writerscafe.org/lamaz1928), where most of them appeared under earlier
 * titles. The words here are the versions in Writing/, not the ones there.
 * A poem with no date has not been found on that page; it stays at the end,
 * with the newest, until Austin says when it was written.
 */
export const POEMS = [
  {
    title: 'Music Intertwined with Love',
    slug: 'music-intertwined-with-love',
    scene: picture('music-intertwined-with-love', 'An upright piano beside a window in a dim room, dust turning in the light over the keys.'),
    date: '2008-11-29',
    stanzas: MUSIC_INTERTWINED_WITH_LOVE,
  },
  {
    title: 'Thoughts of the Night',
    slug: 'thoughts-of-the-night',
    scene: picture('thoughts-of-the-night', 'A streetlight over an empty kerb at night, the light falling in a cone across cracked pavement and wet grass.'),
    date: '2010-01-21',
    stanzas: THOUGHTS_OF_THE_NIGHT,
  },
  {
    title: 'A Recollection of My Heart',
    slug: 'a-recollection-of-my-heart',
    scene: picture('a-recollection-of-my-heart', 'A footpath through a wood with sunlight coming down between the trunks, moss and small white flowers along the bank.'),
    date: '2011-03-10',
    stanzas: A_RECOLLECTION_OF_MY_HEART,
  },
  {
    title: 'The Edge of a Cliff or the Bottom of The Sea',
    slug: 'the-edge-of-a-cliff-or-the-bottom-of-the-sea',
    scene: picture('the-edge-of-a-cliff-or-the-bottom-of-the-sea', 'A clifftop path above the sea at sunset, waves breaking white on the rocks below and headlands running into the distance.'),
    date: '2011-07-20',
    stanzas: THE_EDGE_OF_A_CLIFF,
  },
  {
    title: 'The Battlefield of Us',
    slug: 'the-battlefield-of-us',
    scene: picture(
      'the-battlefield-of-us',
      'A weathered bench at the edge of a field at dusk, a worn leather journal and a set of keys left on the seat, hills and a grey sky beyond.',
    ),
    date: null,
    stanzas: THE_BATTLEFIELD_OF_US,
  },
  {
    title: 'Streetlight Soliloquy',
    slug: 'streetlight-soliloquy',
    scene: picture('streetlight-soliloquy', 'A lit street lamp on a quiet residential street at night, a full moon above the houses.'),
    date: null,
    stanzas: STREETLIGHT_SOLILOQUY,
  },
  {
    title: 'Specks of Dust',
    slug: 'specks-of-dust',
    scene: picture('specks-of-dust', 'An open door into a bare room, a shaft of sunlight across the floorboards full of drifting dust.'),
    date: null,
    stanzas: SPECKS_OF_DUST,
  },
  {
    title: 'From the Depths',
    slug: 'from-the-depths',
    scene: picture('from-the-depths', 'Two wooden chairs on a covered porch at sunrise, a blanket over one of them and mist lying over the hills beyond.'),
    date: null,
    stanzas: FROM_THE_DEPTHS,
  },
  {
    title: 'Lost in Wonderland',
    slug: 'lost-in-wonderland',
    scene: picture('lost-in-wonderland', 'A broad oak alone in a meadow in autumn, light breaking through its branches and leaves down across the grass.'),
    date: null,
    stanzas: LOST_IN_WONDERLAND,
  },
];

/** 30 August 2026 → { day: '30', month: 'August', year: '2026' } */
export function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return {
    day: String(d),
    month: date.toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' }),
    monthShort: date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
    year: String(y),
    iso,
  };
}

export const NEWSLETTER = {
  title: 'Join the Journey',
  supporting: 'Stories, letters, and reflections – sent occasionally.',
  placeholder: 'your email address',
  button: 'Subscribe',
  /* Subscribing finishes on Substack, in a tab that opens on submit — it is
     the only place the confirmation mail can be sent from. See
     components/Newsletter.jsx for why it cannot be done here. */
  success: 'Almost there — finish in the tab that just opened, and Substack will send you a confirmation email.',
  blocked: 'Your browser blocked the new tab.',
  blockedLink: 'Finish subscribing on Substack',
  error: 'Something went wrong. Please try again in a moment.',
};

export const FOOTER = {
  name: 'Austin Davis',
  tagline: 'Writer · Poet · Storyteller',
  /* for readers who would rather follow in the Substack app */
  substack: {
    label: 'Substack',
    href: 'https://austinrdavis.substack.com/',
  },
};

/**
 * Interior pages. The homepage only teases these — each one stays quiet
 * until there is real writing to put in it.
 */
export const PAGES = {
  stories: {
    scene: 'stories',
    eyebrow: 'Stories',
    title: 'The people and moments that shaped me.',
    intro:
      'Some of these took twenty years to understand. I am writing them down as they come back to me.',
    empty: 'More stories are being written.',
  },
  poems: {
    scene: 'poems',
    eyebrow: 'Poems',
    title: 'Words I’ve carried with me for years.',
    intro:
      'Some of these were written in a notebook a long time ago and have been waiting since.',
    /* the line under everything */
    closing: 'More are still in the notebook.',
  },
  about: {
    eyebrow: 'About',
    /* the head, for the title bar and the address's description */
    title: 'Whatever this is, you’re not alone in it.',
    intro:
      'I don’t have this figured out. I write because I’m trying to — and because I don’t think any of us were meant to do it alone.',
  },

  /* Keys are the addresses: PAGES.about is /about, this is /start-here. */
  'start-here': {
    scene: 'journey',
    eyebrow: 'Start Here',
    title: 'The short way in.',
    intro:
      'If you came from a video, or a link somewhere, this is where I’d point you first. All of it is free to read, and none of it asks you for anything.',
  },

  building: {
    eyebrow: 'What I’m Building',
    title: 'The other half of the week.',
    intro:
      'Software, study, and the ordinary work that pays for the quiet. It is kept here, away from the writing, on purpose.',
  },

  contact: {
    scene: 'road',
    eyebrow: 'Contact',
    title: 'If something here reaches you, reach back.',
    intro:
      'There is no form to fill in and no list to join before you can say something. There is an address, and I read what comes to it.',
  },
};

/**
 * The Start Here page.
 *
 * It was a list of doors — a title and a line each, no pictures — until
 * 2026-12-09. It is a table with everything Austin has written laid out on
 * it now: every story and every poem, each on its own card with its own
 * photograph, and a question at the top about how long the reader has, which
 * is the only question somebody arriving cold from a video can actually
 * answer. See pages/StartHere.
 *
 * The pieces themselves are not listed here. They are STORIES and POEMS, and
 * this page shows all of them, so a new poem appears on it the day it is
 * published without anybody remembering to add it.
 */
export const START_HERE = {
  question: 'How long have you got?',

  /* The three answers. They are cut on reading time, counted from the
     writing (lib/reading.js) rather than typed in here — which at the
     moment means the poems fall on one side and the stories on the other,
     but it will keep being true of whatever is published next. */
  filters: [
    { id: 'all', label: 'Everything' },
    { id: 'short', label: 'A few minutes' },
    { id: 'long', label: 'A long sit' },
  ],

  /* the die-roll, for a reader who would rather not choose */
  surprise: 'Pick one for me',
  chosen: 'This one.',

  /* the one that is pinned to the front of the table, and why it is the
     one — the gentler way in, with the harder pieces behind it rather than
     meeting somebody at the door. It is pinned deliberately, so featuring a
     new story does not move it. */
  first: FIRST_DOOR.slug,
  firstNote: 'Start with this one.',

  elsewhere: {
    line: 'And the two that aren’t writing:',
    links: [
      { label: 'About Austin', to: '/about' },
      { label: 'Say something', to: '/contact' },
    ],
  },

  /* The videos get a card the moment there are videos. Until then the page
     says nothing about them rather than showing an empty shelf. */
  closing: 'That’s the whole site. Take whichever one you like.',
};

/**
 * The Building page. Everything here is something Austin has said about
 * himself on the About page already — it has only been moved out of the
 * writing's way. Nothing is added, and no client, product or employer is
 * named that he has not named.
 */
export const BUILDING = {
  paragraphs: [
    /* The master's in AI systems and IT management came out on 2026-12-07,
       at Austin's word. The degree he is finishing stays. */
    'This year I finish a degree in data analytics.',
    'I build websites for small local businesses. It is ordinary work and I like it — it pays for the time the writing takes, and it keeps me talking to people.',
    'I mention it only so you know I am an ordinary person with an ordinary life. None of it is why you’re here.',
  ],

  /* The business, named once and linked once. The words and the address are
     the ones Austin gave for the About page (ABOUT.start.business) and are
     repeated rather than imported, because BUILDING is declared above ABOUT
     in this file. If one is ever changed, change both. */
  business: {
    line: 'The business is AdLogic.',
    label: 'adlogic.tech',
    href: 'https://adlogic.tech',
  },
  closing: {
    line: 'The writing is the other thing, and it is kept separate for a reason.',
    ways: [
      { label: 'Read the stories', to: '/stories' },
      { label: 'Pick up a poem', to: '/poems' },
    ],
  },
};

/**
 * The Contact page. One address, confirmed by Austin on 2026-12-04 — never
 * guess another, and never publish the one his accounts are under.
 */
export const CONTACT = {
  email: 'austin@adlogic.tech',
  note: 'I’m one person, so a reply can take a few days. It comes.',
  elsewhere: 'Or somewhere quieter:',
};

/**
 * The About page. Its own page rather than one of PAGES: it is not a room
 * with writing in it but the reason the rest of the house exists, and it
 * says so in more parts than a title and an intro.
 *
 * The lines about Austin himself are kept deliberately short and are all
 * things he has said. The hard years are not itemised — that is his to
 * tell, and the stories tell it.
 */
export const ABOUT = {
  hero: {
    eyebrow: 'About',
    titleTop: 'Whatever this is,',
    titleItalic: 'you’re not alone in it.',
    supporting: PAGES.about.intro,
    cue: 'Walk in',
  },

  start: {
    eyebrow: 'Where this started',
    /* Austin's own line, lifted from the end of the first paragraph below,
       where it was the last clause of a long sentence. It answers the
       eyebrow, "Where this started", with the reason rather than the date.
       Chosen by him on 2026-12-07.

       Nothing he wrote was lost in the move: the clause came out of the
       paragraph so the page does not say it twice in two lines, and the
       sentence it used to end ("I've been writing since I was ten years
       old") opens the paragraph instead. */
    title: 'The writing is where it went.',
    paragraphs: [
      'I’ve been writing since I was ten years old. Stories first, then poems, in whatever notebook was nearest. I grew up in Memphis, Tennessee, moved to Franklin, and live in Nashville now. Some of those years were harder than I knew how to say out loud.',
      'I’ve lost people I thought would be here. I’ve understood things twenty years after they happened. Most of what is on this site is me trying to make sense of that, and trying to hold on to the people and the moments that made me.',
      'There is other work — a degree, the websites I build for small businesses. It is on its own page, because none of it is why you’re here.',
    ],
    /* The software work, named and linked once, at Austin's word on
       2026-12-07: a line and a plain link, no panel and no badge. What it
       says is only what he has already said about it on the Building page
       — ordinary work for small local businesses — and the name and the
       address are his own. */
    business: {
      line: 'The business is AdLogic. I build and look after websites for small local businesses, which is ordinary work, and I like it.',
      label: 'adlogic.tech',
      href: 'https://adlogic.tech',
    },

    /* the photograph beside it, and what is written on it by hand */
    photo: {
      src: '/images/family/cat',
      widths: [600],
      alt: 'A boy in a red shirt sitting on the kitchen floor by the window, holding a grey and white cat in his lap.',
      /* the date stamped on the print itself */
      note: '1999',
    },
  },

  reason: {
    eyebrow: 'Why this exists',
    statement:
      'We spend so much of our lives learning how to survive, achieve, produce, and move forward that sometimes we forget to actually live.',
    follow:
      'I’m not writing this because I’ve got it right. I’m writing it because I’ve got it wrong enough times to be sure of a few things, and I would rather say them to you than keep them.',
  },

  /**
   * The few things. These were six numbered items until 2026-12-04, which
   * read like a checklist on a page that is not one — so they were folded
   * into three paragraphs. Every sentence here is one of the six; nothing
   * was added and nothing was dropped.
   */
  lines: [
    'You’re not alone in this — even on the days it feels exactly like that. Especially then. We need each other more than any of us let on. Nobody gets through this by themselves, and nobody was meant to.',
    'So we need to wake up to each other. Talk. Really talk. Put the phone face down, ask how someone is, and wait for the real answer. And tell someone what they mean to you — today, if you can. We don’t get as long as we think we do. I learned that the hard way.',
    'Do something you love. Not because it leads anywhere, but because it’s yours, and because a life is made of afternoons like that. Then follow the dream you’re a little embarrassed to say out loud. That is usually the one.',
  ],

  close: {
    lines: [
      'That’s all this is. Not advice — I would be the last person to give it.',
      'A hand, held out.',
      'If something here reaches you, I hope you’ll reach back. Read a story. Pick up a poem. Then go and tell someone.',
    ],
    signature: 'Austin Davis',
    ways: [
      { label: 'Read the stories', to: '/stories' },
      { label: 'Pick up a poem', to: '/poems' },
      { label: 'Join the journey', to: '#newsletter' },
    ],
  },
};

/* ==========================================================================
   The homepage, rebuilt 2026-12-04.

   Everything below is copy that already existed somewhere on the site, moved
   or trimmed — nothing here was written for the page. The epigraph is the
   sentence the About page is built around; the About band is the first of
   its three paragraphs. If a line needs changing it should be changed in
   both places, deliberately, rather than drifting apart.
   ========================================================================== */

export const EPIGRAPH = {
  line: ABOUT.reason.statement,
  meta: 'Stories, poems and reflections — austinrdavis.com',
};

export const WORKS = {
  eyebrow: 'The archive',
  title: 'Stories & ',
  titleItalic: 'Poems',
  filters: [
    { id: 'all', label: 'Everything' },
    { id: 'story', label: 'Stories' },
    { id: 'poem', label: 'Poems' },
  ],
  empty: 'Nothing here yet.',
};

export const ABOUT_BAND = {
  eyebrow: 'About the writing',
  titleTop: 'Honest words for the ',
  titleItalic: 'ordinary days',
  titleEnd: ' that leave a mark.',
  paragraphs: [ABOUT.start.paragraphs[0], ABOUT.reason.follow],
  cta: { label: 'Read the whole of it', to: '/about' },
  secondary: { label: 'Get in touch', to: '/contact' },
  photo: {
    src: '/images/family/grandparents',
    widths: [640, 960, 1280],
    alt: WELCOME.photos[0].alt,
  },
};
