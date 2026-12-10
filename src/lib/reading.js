/**
 * How long a piece takes to read.
 *
 * Two hundred words a minute, which is the slow end of the ordinary range —
 * these are not paragraphs anybody skims, and a number that promises less
 * time than it takes is worse than no number. Rounded to the nearest minute
 * and never less than one.
 *
 * It is counted from the writing itself, so it cannot drift out of date the
 * way a number typed into the content file would.
 */
const WORDS_A_MINUTE = 200;

export function minutesFor(stanzas) {
  const words = stanzas
    .flat()
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.round(words / WORDS_A_MINUTE));
}

/** 'four' — up to twelve, which is as many pieces as there are */
const WORDS = [
  'no', 'one', 'two', 'three', 'four', 'five', 'six',
  'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
];

export const numberWord = (n) => WORDS[n] ?? String(n);
