/**
 * What the Stroop test page stands on: its own words, the inks, the published
 * figures with the page each one was read on, and the versions of the test.
 */
export const STROOP_PAGE = {
  path: '/tools/stroop-test',
  title: 'Stroop Test Online: Get Your Score in 1 Minute',
  name: 'Stroop Test',
  h1: 'Stroop Test: Tap the Ink, Not the Word',
  description: 'Free Stroop test online: tap the ink color, not the word. See your speed, errors and Stroop effect in ms, compare just woken with wide awake, print the cards.',
  lede: 'Forty words, about a minute. You get your speed, your errors and your Stroop effect: the milliseconds a clashing word costs you.',
} as const;

/** On the night stage (#121229), 6.0:1 to 12.7:1. The answers stand in this order, and their first letters are the keys. */
export const SCREEN_INKS = [
  { name: 'Red', hex: '#ff5a52' },
  { name: 'Blue', hex: '#5aa2ff' },
  { name: 'Green', hex: '#3ddc84' },
  { name: 'Yellow', hex: '#ffd23f' },
] as const;

/** Stroop's own five, each above 5:1 on white paper. */
export const PRINT_INKS = [
  { name: 'red', hex: '#c8102e' },
  { name: 'blue', hex: '#1450c8' },
  { name: 'green', hex: '#0a7d32' },
  { name: 'brown', hex: '#7a4a1e' },
  { name: 'purple', hex: '#7b2fa8' },
] as const;

export const SOURCES = {
  stroop: 'https://psychclassics.yorku.ca/Stroop/',
  scarpina: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5388755/',
  barnhoorn: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4636512/',
  hedge: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5990556/',
  burke: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5124508/',
  schwartz: 'https://www.cambridge.org/core/journals/psychological-medicine/article/abs/adhd-and-stroop-interference-from-age-9-to-age-41-years-a-metaanalysis-of-developmental-effects/1DA816FD7678481E642DFDF2D6DD721A',
  cisler: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3132173/',
} as const;

/** Stroop 1935, experiment 2: seconds for 100 items, 100 students. */
export const STROOP_1935 = [
  { label: 'Colored squares', seconds: 63.3 },
  { label: 'Clashing words', seconds: 110.3 },
] as const;

/** Average Stroop effect in two browser studies: Barnhoorn et al. (1,064 - 887) and Crump et al. as quoted there (1,152 - 859). */
export const BROWSER_EFFECTS = [177, 293] as const;

/** Every cell from Scarpina and Tagini 2017. */
export const VERSIONS = [
  { name: 'Stroop’s cards', shows: '100 items in 10 rows of 10, in red, green, blue, brown and purple', score: 'Seconds for the card, plus twice the average time per word for each uncorrected error' },
  { name: 'Golden', shows: 'Color words in black, color patches, clashing words', score: 'Items named in 45 seconds on each, then CW − (W × C) ÷ (W + C)' },
  { name: 'Victoria', shows: 'Colored dots, common words in color, clashing color words', score: 'Seconds and errors on each; the words and the clashing words are each divided by the dots' },
] as const;
