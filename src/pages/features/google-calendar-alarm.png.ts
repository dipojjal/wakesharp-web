import type { APIRoute } from 'astro';
import { join } from 'node:path';
import sharp from 'sharp';

/**
 * The link preview of the Google Calendar alarm page, 1200x630: the calendar
 * alarm card and the alarm under it, cut from the app's Alarms screen.
 */
const SCREEN = join(process.cwd(), 'src/assets/store/2.29/en/home.webp');

export const GET: APIRoute = async () => {
  const png = await sharp(SCREEN)
    .extract({ left: 0, top: 940, width: 924, height: 485 })
    .resize(1200, 630)
    .png({ palette: true })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
