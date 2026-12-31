import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { SCREEN_INKS } from '../../data/stroop';

/**
 * The link preview of the Stroop test, 1200x630: four color words, each in
 * another ink. The letters are drawn as strokes, because the build server has
 * no font to rely on.
 */
const WIDTH = 78, HEIGHT = 100, GAP = 44;
/** Each letter on a 78 x 100 box. */
const LETTERS: Record<string, string> = {
  R: 'M0 100V0H44A28 28 0 0 1 44 56H0M40 56L76 100',
  E: 'M72 0H0V100H72M0 50H60',
  D: 'M0 0V100H32A46 50 0 0 0 32 0Z',
  G: 'M74 20A44 50 0 1 0 78 66V54H46',
  N: 'M0 100V0L76 100V0',
  B: 'M0 0V100H46A27 26 0 0 0 46 48H0M46 48A24 24 0 0 0 42 0H0',
  L: 'M0 0V100H68',
  U: 'M0 0V62A38 38 0 0 0 76 62V0',
  Y: 'M0 0L38 50L76 0M38 50V100',
  O: 'M39 0A39 50 0 1 0 39 100A39 50 0 1 0 39 0Z',
  W: 'M0 0L20 100L46 26L72 100L92 0',
};
const wide = (letter: string): number => (letter === 'W' ? 92 : WIDTH);
/** What each word says and the ink it is in, along SCREEN_INKS. */
const LINES = [[0, 1], [2, 0], [1, 3], [3, 2]];

export const GET: APIRoute = async () => {
  const words = LINES.map(([word, ink], line) => {
    const letters = [...SCREEN_INKS[word].name.toUpperCase()];
    const length = letters.reduce((sum, l) => sum + wide(l) + GAP, -GAP);
    let x = (1200 - length) / 2;
    const paths = letters.map((letter) => {
      const path = `<path d="${LETTERS[letter]}" transform="translate(${x} 0)"/>`;
      x += wide(letter) + GAP;
      return path;
    }).join('');
    return `<g transform="translate(0 ${47 + line * (HEIGHT + 45)})" stroke="${SCREEN_INKS[ink].hex}">${paths}</g>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#121229"/><g fill="none" stroke-width="25" stroke-linecap="round" stroke-linejoin="round">${words}</g></svg>`;
  const png = await sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
