/**
 * The printed test: 100 items in 10 rows of 10 in Stroop's five colors, laid
 * out by his own rule. Each ink stands twice in every row and column and never
 * directly after itself, and so does each word, which is never in its own ink.
 * The set number is the seed, so a number always gives the same cards.
 */
import { PRINT_INKS } from '../../data/stroop';
import { shuffle, type Random } from './stroop';

export const SIDE = 10;
export type Grid = number[][];
export interface CardSet { set: number; inks: Grid; words: Grid }

/** mulberry32: a small generator with the same numbers in every browser. */
function seeded(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fills the grid cell by cell and steps back when nothing fits. `barred` is what a cell may not hold. */
function fill(random: Random, barred?: Grid): Grid {
  const colors = PRINT_INKS.map((_, i) => i);
  for (;;) {
    const grid: Grid = Array.from({ length: SIDE }, () => []);
    let steps = 0;
    const place = (cell: number): boolean => {
      if (cell === SIDE * SIDE) return true;
      if (++steps > 20_000) return false;
      const row = Math.floor(cell / SIDE), col = cell % SIDE;
      for (const color of shuffle(colors, random)) {
        if (color === barred?.[row][col] || color === grid[row][col - 1] || color === grid[row - 1]?.[col]) continue;
        if (grid[row].filter((c) => c === color).length > 1) continue;
        if (grid.slice(0, row).filter((r) => r[col] === color).length > 1) continue;
        grid[row][col] = color;
        if (place(cell + 1)) return true;
        grid[row].length = col;
      }
      return false;
    };
    if (place(0)) return grid;
  }
}
export function buildCards(set: number): CardSet {
  const random = seeded(set);
  const inks = fill(random);
  return { set, inks, words: fill(random, inks) };
}

const grid = (cells: Grid, cell: (row: number, col: number) => string, className: string): string =>
  `<div class="${className}">${cells.map((r, row) => r.map((_, col) => cell(row, col)).join('')).join('')}</div>`;
const name = (i: number): string => PRINT_INKS[i].name;
/** Card 3: each word in another color. */
export const renderClashing = (c: CardSet): string =>
  grid(c.words, (r, i) => `<span style="color:${PRINT_INKS[c.inks[r][i]].hex}">${name(c.words[r][i])}</span>`, 'sc-grid');

/** The four sheets as they are printed. */
export function renderSheets(c: CardSet): string {
  const sheet = (title: string, task: string, body: string) =>
    `<section class="sc-sheet"><header><h2>${title}</h2><p>${task}</p></header>${body}<footer><span>Set ${c.set}</span><span>wakesharp.app/tools/stroop-test</span></footer></section>`;
  const answers = (cells: Grid) => `<table class="sc-key"><tbody>${cells.map((row, i) => `<tr>${row.map((color) => `<td>${name(color)}</td>`).join('')}<th scope="row">${(i + 1) * SIDE}</th></tr>`).join('')}</tbody></table>`;
  const line = '<td></td>';
  return [
    sheet('Card 1: Words', 'Read the words out loud, row by row.', grid(c.words, (r, i) => `<span>${name(c.words[r][i])}</span>`, 'sc-grid')),
    sheet('Card 2: Colors', 'Say the color of each square out loud, row by row.', grid(c.inks, (r, i) => `<span><i style="background:${PRINT_INKS[c.inks[r][i]].hex}"></i></span>`, 'sc-grid')),
    sheet('Card 3: Clashing words', 'Say the color of the ink out loud, not the word, row by row.', renderClashing(c)),
    sheet('Answer key', 'For the person with the stopwatch. The number at the end of a row is how many items that makes.',
      `<p class="sc-name">Name <span></span> Date <span></span></p>
      <table class="sc-score"><thead><tr><th scope="col">Card</th><th scope="col">Seconds for the whole card</th><th scope="col">Items named in 45 seconds</th><th scope="col">Uncorrected errors</th></tr></thead><tbody>${['1: Words', '2: Colors', '3: Clashing words'].map((card) => `<tr><th scope="row">${card}</th>${line.repeat(3)}</tr>`).join('')}</tbody></table>
      <h3>Cards 2 and 3: the colors to say</h3>${answers(c.inks)}
      <h3>Card 1: the words to read</h3>${answers(c.words)}`),
  ].join('');
}
