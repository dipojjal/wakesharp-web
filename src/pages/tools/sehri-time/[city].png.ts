import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { SUHOOR_CITIES } from '../../../data/suhoor-cities';
import { bandRects, cityBySlug, daysOf, defaultSetup } from '../../../lib/tools/suhoor';

/**
 * The link preview of each suhoor page, 1200x630: the 30 days of Ramadan as
 * lines from midnight to midnight, night, time to eat and fast, from the city's
 * own times. The hub stacks four cities. Shapes only, no text, so no font is needed.
 */
const CARDS: Record<string, string[]> = {
  today: ['new-york', 'london', 'karachi', 'jakarta'],
  ...Object.fromEntries(SUHOOR_CITIES.map(({ slug }) => [slug, [slug]])),
};
export const getStaticPaths = () => Object.keys(CARDS).map((city) => ({ params: { city } }));

export const GET: APIRoute = async ({ params }) => {
  const slugs = CARDS[params.city!];
  // Whole pixels, so the lines stay sharp: 18 a day for one city, 4 when four share the picture.
  const [step, height] = slugs.length > 1 ? [4, 3] : [18, 12];
  const bands = slugs.map((slug, i) => {
    const setup = defaultSetup(cityBySlug(slug)!);
    return `<g transform="translate(60 ${48 + i * 138})">${bandRects(setup, daysOf(setup, 'ramadan', setup.first), 1080, step, height)}</g>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#121229"/>${bands}</svg>`;
  const png = await sharp(Buffer.from(svg)).png({ palette: true, dither: 0 }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
