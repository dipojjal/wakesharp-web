import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { GROUP_PAGES, SHIFT_PAGES } from '../../../data/shift-pages';
import { SCHEDULE_YEAR } from '../../../data/shift-patterns';
import { codeOn, defaultSetup, rotaOf, toDay, toIso, weekday } from '../../../lib/tools/shift-schedule';

/**
 * The link preview of each shift schedule page, 1200x630: SCHEDULE_YEAR as
 * colored squares, a column for each week in two half-year blocks. A group page
 * stacks four of its patterns. Shapes only, no text, so no font is needed.
 */
interface Drawn { slug: string; version?: number }
const single = (slug: string): Drawn[] => [{ slug }];
const CARDS: Record<string, Drawn[]> = {
  maker: [{ slug: 'dupont' }, { slug: '4-on-4-off' }, { slug: 'continental' }, { slug: '48-96' }],
  ...Object.fromEntries(Object.keys(SHIFT_PAGES).map((slug) => [slug, single(slug)])),
  ...Object.fromEntries(Object.entries(GROUP_PAGES).map(([slug, page]) => [slug, page.tables[0].rows.slice(0, 4)])),
};
export const getStaticPaths = () => Object.keys(CARDS).map((pattern) => ({ params: { pattern } }));

const FILL: Record<string, string> = { D: '#fabf59', d: '#fabf59', S: '#f58c6b', N: '#5f5fa8', F: '#f0828c', K: '#a9d3b7', O: '#25254a' };

/** Weeks `from` to `to` of the year as squares, Monday at the top and a gap before Saturday. */
function weeks(drawn: Drawn, from: number, to: number, x: number, y: number, step: number, size: number): string {
  const setup = defaultSetup(drawn.slug, drawn.version);
  const { cycle } = rotaOf(setup);
  const first = toDay(`${SCHEDULE_YEAR}-01-01`);
  const monday = first - weekday(first);
  let out = '';
  for (let day = monday + from * 7; day < monday + to * 7; day++) {
    if (!toIso(day).startsWith(String(SCHEDULE_YEAR))) continue;
    const row = weekday(day);
    const left = x + (Math.floor((day - monday) / 7) - from) * step;
    const top = y + row * step + (row > 4 ? step * 0.2 : 0);
    out += `<rect x="${left.toFixed(1)}" y="${top.toFixed(1)}" width="${size}" height="${size}" rx="${(size * 0.2).toFixed(1)}" fill="${FILL[codeOn(cycle, setup, day)]}"/>`;
  }
  return out;
}

export const GET: APIRoute = async ({ params }) => {
  const drawn = CARDS[params.pattern!];
  const squares = drawn.length === 1
    ? weeks(drawn[0], 0, 27, 82, 26, 38.4, 33) + weeks(drawn[0], 27, 53, 82, 332, 38.4, 33)
    : drawn.map((d, i) => weeks(d, 0, 53, 66, 28 + i * 149, 20.2, 17)).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#121229"/>${squares}</svg>`;
  const png = await sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
