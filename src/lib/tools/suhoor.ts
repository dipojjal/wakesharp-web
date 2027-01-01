/**
 * The suhoor tool's arithmetic, text and markup, with no DOM and no Intl: the
 * build prints the first state with these functions and the browser redraws it
 * with the same ones.
 *
 * A moment is whole minutes since 1970-01-01 in UTC. A day is a whole number of
 * days since then (calendar.ts) and always means the date in the city.
 */
import { CITY_COUNTRIES, COUNTRY_METHOD, METHODS, PLACE_ALIASES, RAMADAN, SUHOOR_CITIES, SUHOOR_PATH, type City, type MethodId } from '../../data/suhoor-cities';
import zoneData from '../../data/suhoor-zones.json';
import { fold, icsText, mod, MONTHS, toIso, two, weekday, WEEKDAYS } from './calendar';

export type Margin = 'none' | 'imsak' | 'jafria';
export type View = 'ramadan' | 'next';
/** Printed times as minutes of the day: suhoor and iftar on the sheet's first date (Setup.sheetFirst), then 28 days later. */
export type Sheet = [number | null, number | null, number | null, number | null];
export const NO_SHEET: Sheet = [null, null, null, null];

export interface Place {
  /** A page city's slug, or country-region-name for a place from the search. */
  key: string;
  name: string;
  region: string;
  country: string;
  cc: string;
  lat: number;
  lng: number;
  zone: string;
  /** Set when the place has a page. */
  slug?: string;
  iftarExtra?: number;
  aliases?: string[];
}
export interface Setup {
  place: Place;
  method: MethodId;
  margin: Margin;
  /** Minutes needed to cook and eat. */
  minutes: number;
  /** The first fast. */
  first: number;
  /** null until the visitor picks one: Ramadan until its last fast, then the next 30 days. */
  view: View | null;
  sheet: Sheet;
  /** The first fast when the sheet was entered. Its times stay on those dates when another first fast is chosen. */
  sheetFirst: number;
}
export interface DayTimes {
  day: number;
  suhoor: number;
  iftar: number;
  /** Fajr is the high-latitude estimate, not the sun's real angle. */
  high: boolean;
}

export const MINUTES = { min: 10, max: 120, step: 5, start: 45 };
export const FASTS = 30;
/** The margin the common timetables use for imsak and for Fiqa Jafria. */
const MARGIN = 10;
const RAD = Math.PI / 180;
/** A printed time further than this from the calculated one is a typing mistake. */
const SHEET_LIMIT = 90;

const rules = zoneData.rules as number[][];
const zones = zoneData.zones as Record<string, number>;
const zoneAliases = zoneData.aliases as Record<string, string>;

// ── Places ──────────────────────────────────────────────────────────────────

const LETTERS: Record<string, string> = { ı: 'i', ø: 'o', ł: 'l', đ: 'd', ß: 'ss', æ: 'ae', ə: 'a' };
/** Lower case without accents. */
const plain = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[ıøłđßæə]/g, (c) => LETTERS[c]);
const slugged = (s: string): string => plain(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const words = (s: string): string => plain(s).replace(/['’‘.]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export const cityPlace = (c: City): Place => ({ key: c.slug, name: c.name, region: c.region, country: CITY_COUNTRIES[c.cc], cc: c.cc, lat: c.lat, lng: c.lng, zone: c.zone, slug: c.slug, iftarExtra: c.iftarExtra, aliases: c.aliases });
export const CITY_PLACES: Place[] = SUHOOR_CITIES.map(cityPlace);
export const cityBySlug = (slug: string): Place | undefined => CITY_PLACES.find((p) => p.key === slug);

export interface PlacesFile {
  countries: Record<string, string>;
  regions: Record<string, string>;
  zones: string[];
  rows: (string | number)[][];
}
/** The rows of suhoor-places.json as places, largest first. */
export function readPlaces(file: PlacesFile): Place[] {
  const waits = CITY_PLACES.filter((p) => p.iftarExtra);
  return file.rows.map((row) => {
    const [name, cc, region, lat, lng, zone] = row as [string, string, string, number, number, number];
    const full = file.regions[`${cc}.${region}`];
    // The towns around a city (90 km) wait as long after sunset as the city's own timetable does.
    const iftarExtra = waits.find((p) => p.cc === cc && Math.hypot(p.lat - lat, (p.lng - lng) * Math.cos(lat * RAD)) < 0.8)?.iftarExtra;
    return { iftarExtra, key: [cc.toLowerCase(), slugged(region), slugged(name)].filter(Boolean).join('-'), name, cc, region, country: file.countries[cc], lat, lng, zone: file.zones[zone], aliases: full ? [words(`${name} ${full}`)] : undefined };
  });
}
export const placeLabel = (p: Place): string => [p.name, p.region].filter(Boolean).join(', ');

/** Up to `limit` places for what was typed; `places` in the order to prefer them. */
export function findPlaces(query: string, places: Place[], limit = 8): Place[] {
  const typed = words(query);
  if (!typed) return [];
  const q = PLACE_ALIASES[typed] ?? typed;
  const parts = q.split(' ');
  const scored: [number, number, Place][] = [];
  places.forEach((place, i) => {
    const name = words(place.name);
    const aliases = place.aliases ?? [];
    let score: number;
    if (name === q || aliases.includes(q)) score = 0;
    else if (name.startsWith(q)) score = 1;
    else {
      // "birmingham al", "springs colorado": the first word is the town's, the others may be its state or country.
      const own = name.split(' ');
      const all = [...own, ...words(`${place.region} ${place.country} ${aliases.join(' ')}`).split(' ')];
      if (!own.some((w) => w.startsWith(parts[0])) && !aliases.some((a) => a.startsWith(q) && q.length > 2)) return;
      if (!parts.every((p) => all.some((w) => w.startsWith(p)))) return;
      score = own[0].startsWith(parts[0]) ? 2 : 3;
    }
    scored.push([score, i, place]);
  });
  return scored.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, limit).map(([, , place]) => place);
}

/** A time zone's name as the records have it, or undefined when they do not. */
export const knownZone = (zone: string): string | undefined => (zone in zones ? zone : zoneAliases[zone]);
/** Minutes to add to UTC. */
export function zoneOffset(zone: string, moment: number): number {
  const rule = rules[zones[zone]];
  let offset = rule[0];
  for (let i = 1; i < rule.length && moment >= rule[i]; i += 2) offset = rule[i + 1];
  return offset;
}
/** The date and the minute of the day on the city's clock. */
export function local(place: Place, moment: number): { day: number; minute: number } {
  const t = moment + zoneOffset(place.zone, moment);
  return { day: Math.floor(t / 1440), minute: mod(t, 1440) };
}

// ── The sun ─────────────────────────────────────────────────────────────────

/** Declination in degrees and the equation of time in hours (US Naval Observatory's approximate coordinates). */
function sun(time: number): { decl: number; eqt: number } {
  const D = time + 2440587.5 - 2451545;
  const g = (357.529 + 0.98560028 * D) * RAD;
  const q = 280.459 + 0.98564736 * D;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD;
  const e = (23.439 - 0.00000036 * D) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / RAD / 15;
  return { decl: Math.asin(Math.sin(e) * Math.sin(L)) / RAD, eqt: mod(q / 15 - ra + 12, 24) - 12 };
}
/** When the sun stands `angle` degrees under the horizon, before (-1) or after (1) noon, in days since 1970 UTC. NaN when it never does. */
function sunAt(place: Place, day: number, angle: number, side: -1 | 1): number {
  let noon = day + 0.5 - place.lng / 360;
  // Close to the date line the clock can be a day away from the sun.
  noon += day - Math.floor(noon + zoneOffset(place.zone, Math.round(noon * 1440)) / 1440);
  const lat = place.lat * RAD;
  let time = noon;
  for (let i = 0; i < 4; i++) {
    const { decl, eqt } = sun(time);
    const d = decl * RAD;
    const hour = Math.acos((-Math.sin(angle * RAD) - Math.sin(lat) * Math.sin(d)) / (Math.cos(lat) * Math.cos(d))) / RAD;
    time = noon - eqt / 24 + (side * hour) / 360;
  }
  return time;
}
/** The horizon as the eye sees it: refraction and half the sun's width. */
const HORIZON = 0.833;

/** The method's own times for a date, before any printed sheet or margin. Suhoor is rounded down to the minute and iftar up. */
export function calculated(place: Place, method: MethodId, day: number): DayTimes {
  const { fajr: angle, iftar, maghrib } = METHODS[method];
  const sunrise = sunAt(place, day, HORIZON, -1);
  const sunset = sunAt(place, day, HORIZON, 1);
  const night = 1 - (sunset - sunrise);
  let fajr = sunAt(place, day, angle, -1);
  // PrayTimes' angle-based rule for short nights: Fajr is at most angle/60 of the night before sunrise.
  const high = !(sunrise - fajr <= (angle / 60) * night);
  if (high) fajr = sunrise - (angle / 60) * night;
  let dusk = sunset;
  if (maghrib) {
    dusk = sunAt(place, day, maghrib, 1);
    if (!(dusk - sunset <= (maghrib / 60) * night)) dusk = sunset + (maghrib / 60) * night;
  }
  const extra = iftar + (method === methodFor(place) ? (place.iftarExtra ?? 0) : 0);
  return { day, suhoor: Math.floor(fajr * 1440), iftar: Math.ceil(dusk * 1440) + extra, high };
}
export const methodFor = (place: Place): MethodId => COUNTRY_METHOD[place.cc] ?? 'mwl';

// ── A mosque's sheet ────────────────────────────────────────────────────────

const LAST = 28;
const fastOf = (setup: Setup, day: number): number => (day >= setup.first && day < setup.first + FASTS ? day - setup.first + 1 : 0);
export const hasSheet = (setup: Setup): boolean => setup.sheet.some((t) => t !== null);
/** Minutes from the calculated time to a printed one. */
function gapOf(setup: Setup, field: number, minute: number): number {
  const day = calculated(setup.place, setup.method, setup.sheetFirst + (field > 1 ? LAST : 0));
  return mod(minute - local(setup.place, field % 2 ? day.iftar : day.suhoor).minute + 720, 1440) - 720;
}
/** Why a printed time cannot be right, or ''. */
export function sheetProblem(setup: Setup, field: number, minute: number): string {
  const gap = gapOf(setup, field, minute);
  if (Math.abs(gap) <= SHEET_LIMIT) return '';
  return `That is ${duration(Math.abs(gap))} ${gap < 0 ? 'before' : 'after'} the calculated ${clock(mod(minute - gap, 1440))}. Check am and pm, the date and the city.`;
}
/**
 * Minutes to move a date's suhoor and iftar by, so that the month follows the
 * sheet. The gap changes evenly from the sheet's first date to its second. On
 * other days suhoor is rounded down and iftar up, with a minute more, because a
 * printed sheet does not change quite evenly. Before the first date and after the
 * second the gap never makes suhoor later or iftar earlier than on that date.
 */
function sheetGap(setup: Setup, day: number): [suhoor: number, iftar: number] {
  const gap = (from: number): [number, number] | null => {
    const [a, b] = [setup.sheet[from], setup.sheet[from + 2]];
    if (a === null && b === null) return null;
    const first = a === null ? null : gapOf(setup, from, a);
    const last = b === null ? null : gapOf(setup, from + 2, b);
    return [first ?? last!, last ?? first!];
  };
  const since = day - setup.sheetFirst;
  const at = ([a, b]: [number, number]) => a + ((b - a) * since) / LAST;
  const s = gap(0), i = gap(1);
  /** The printed date a day outside the sheet is nearest to. */
  const edge = since < 0 ? 0 : since > LAST ? 1 : null;
  const printed = since === 0 || since === LAST;
  return [
    s ? Math.floor(edge === null ? at(s) : Math.min(s[edge], at(s))) : 0,
    i ? Math.ceil(edge === null ? at(i) : Math.max(i[edge], at(i))) + (!printed && setup.sheet[1] !== null && setup.sheet[3] !== null ? 1 : 0) : 0,
  ];
}

// ── Days ────────────────────────────────────────────────────────────────────

/** Fiqa Jafria's 10 minutes stand for the redness leaving the sky, so a method that already waits for it adds none. */
const iftarMargin = (setup: Setup): number => (setup.margin === 'jafria' && !METHODS[setup.method].maghrib ? MARGIN : 0);
/** What the page shows for a date: the method, then the sheet during Ramadan, then the margin. */
export function dayTimes(setup: Setup, day: number): DayTimes {
  const t = calculated(setup.place, setup.method, day);
  const [suhoor, iftar] = fastOf(setup, day) && hasSheet(setup) ? sheetGap(setup, day) : [0, 0];
  return { ...t, suhoor: t.suhoor + suhoor - (setup.margin === 'none' ? 0 : MARGIN), iftar: t.iftar + iftar + iftarMargin(setup) };
}
export const viewOf = (setup: Setup, today: number): View => setup.view ?? (today < setup.first + FASTS ? 'ramadan' : 'next');
export const daysOf = (setup: Setup, view: View, today: number): DayTimes[] => Array.from({ length: FASTS }, (_, i) => dayTimes(setup, (view === 'ramadan' ? setup.first : today) + i));
export const fastLength = (t: DayTimes): number => t.iftar - t.suhoor;
export interface MonthDates { first: number; lastTen: number; last: [number, number]; eid: [number, number] }
/** Everything that follows from the first fast. The last 10 nights begin at sunset on fast 20; a month has 29 or 30 days. */
export const monthDates = (first: number): MonthDates => ({ first, lastTen: first + 19, last: [first + 28, first + 29], eid: [first + 29, first + 30] });

// ── Words ───────────────────────────────────────────────────────────────────

export const clock = (minute: number): string => `${Math.floor(minute / 60) % 12 || 12}:${two(minute % 60)} ${minute < 720 ? 'am' : 'pm'}`;
export const clockAt = (place: Place, moment: number): string => clock(local(place, moment).minute);
export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return [h ? `${h} h` : '', m || !h ? `${m} min` : ''].filter(Boolean).join(' ');
}
const parts = (day: number) => { const [y, m, d] = toIso(day).split('-').map(Number); return { y, month: MONTHS[m - 1], d, weekday: WEEKDAYS[weekday(day)] }; };
/** "8 February" */
export const dayMonth = (day: number): string => { const p = parts(day); return `${p.d} ${p.month}`; };
/** "Monday 8 February", with the year when asked. */
export const longDate = (day: number, year = false): string => `${parts(day).weekday} ${dayMonth(day)}${year ? ` ${parts(day).y}` : ''}`;
/** "Mon 8 Feb" */
export const shortDate = (day: number): string => { const p = parts(day); return `${p.weekday.slice(0, 3)} ${p.d} ${p.month.slice(0, 3)}`; };
/** 300 gives "5:00" for a time field's "05:00". */
export const fieldTime = (minute: number): string => `${two(Math.floor(minute / 60))}:${two(minute % 60)}`;

export function methodLabel(id: MethodId): string {
  const m = METHODS[id];
  const iftar = m.maghrib ? `, iftar at ${m.maghrib}°` : m.iftar ? `, iftar ${m.iftar} min after sunset` : '';
  return `${m.name} (${m.fajr}°${iftar})`;
}
/** The label of the second choice. Diyanet already calls Fajr imsak, so the word would say the wrong thing there. */
export const imsakLabel = (setup: Setup): string => (setup.method === 'diyanet' ? '10 minutes before Fajr' : '10 minutes before (imsak)');

export const viewTitle = (setup: Setup, view: View): string => `${view === 'ramadan' ? `Ramadan ${parts(setup.first).y}` : 'The next 30 days'} in ${setup.place.name}`;
/** How the times were made, for the sheet, the printout, the calendar file and the message. */
export function basis(setup: Setup, view: View): string[] {
  const lines = [`Method: ${methodLabel(setup.method)}.`];
  const dated = (field: 0 | 1) => [0, 2].flatMap((n) => { const t = setup.sheet[field + n]; return t === null ? [] : [`${clock(t)} on ${dayMonth(setup.sheetFirst + (n ? LAST : 0))}`]; }).join(' and ');
  if (view === 'ramadan' && hasSheet(setup)) lines.push(`Matched to a mosque’s sheet: ${[dated(0) && `suhoor ends ${dated(0)}`, dated(1) && `iftar ${dated(1)}`].filter(Boolean).join(', ')}.`);
  if (setup.margin === 'imsak') lines.push('Suhoor ends 10 minutes before Fajr.');
  if (setup.margin === 'jafria') lines.push(`Fiqa Jafria: suhoor ends 10 minutes earlier${iftarMargin(setup) ? ', iftar starts 10 minutes later' : ''}.`);
  if (view === 'ramadan') lines.push(`First fast ${longDate(setup.first)}, if the moon is seen.`);
  return lines;
}
export const ADVICE = 'Follow your local mosque where it differs.';

// ── The first screen ────────────────────────────────────────────────────────

/** The wake-up moment for a day's suhoor. */
export const wakeAt = (setup: Setup, t: DayTimes): number => t.suhoor - setup.minutes;
const before = (setup: Setup, t: DayTimes): boolean => local(setup.place, wakeAt(setup, t)).day < t.day;

/**
 * Every text of the panel. Without `now` it is what the build prints: dated, and
 * never called today. With it, the countdown runs and the wake-up time belongs to
 * the next suhoor that has not ended.
 */
export function heroText(setup: Setup, today: number, now?: number) {
  const { place } = setup;
  const t = dayTimes(setup, today);
  const next = dayTimes(setup, today + 1);
  const choice = (margin: Margin) => dayTimes({ ...setup, margin }, today);
  const at = (moment: number) => clockAt(place, moment);
  const ended = now !== undefined && now >= t.suhoor;
  const coming = ended ? next : t;
  const date = (day: number, year = false) => (now === undefined ? '' : day === today ? 'Today, ' : day === today + 1 ? 'Tomorrow, ' : '') + longDate(day, year);
  const fast = fastOf(setup, today);
  const left = now === undefined ? 0 : coming.suhoor - now;
  const jafria = choice('jafria');
  return {
    title: `Suhoor (sehri) ends in ${place.name}`,
    time: at(t.suhoor),
    when: `${date(today, true)}${fast ? `, fast ${fast}` : ''}`,
    status: now === undefined ? '' : ended ? `Ended for today. Tomorrow’s is in ${duration(left)}.` : `Ends in ${duration(left)}.`,
    high: t.high ? 'High-latitude estimate: the night is too short here for the usual angle.' : '',
    iftar: at(t.iftar),
    length: duration(fastLength(t)),
    nextDate: now === undefined ? longDate(next.day) : 'Tomorrow',
    nextSuhoor: at(next.suhoor),
    nextIftar: at(next.iftar),
    atFajr: at(choice('none').suhoor),
    atImsak: at(choice('imsak').suhoor),
    atJafria: `${at(jafria.suhoor)}, iftar ${at(jafria.iftar)}`,
    imsakLabel: imsakLabel(setup),
    wake: at(wakeAt(setup, coming)),
    wakeFor: `${before(setup, coming) ? 'The evening before. ' : ''}For suhoor ${now === undefined ? `on ${longDate(coming.day)}` : ended ? 'tomorrow' : 'today'}, which ends at ${at(coming.suhoor)}`,
    minutes: `${setup.minutes} min`,
  };
}
export type HeroField = keyof ReturnType<typeof heroText>;

// ── Tables and drawings ─────────────────────────────────────────────────────

export const escapeHtml = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const estimate = '<small class="su-est">estimate</small>';

/** The 30 rows. `today` marks a row once the page knows the date. */
export function renderTable(setup: Setup, view: View, from: number, today?: number): string {
  const { place } = setup;
  const at = (moment: number) => clockAt(place, moment);
  const ramadan = view === 'ramadan';
  const body = daysOf(setup, view, from).map((t) => {
    const fast = fastOf(setup, t.day);
    const notes = [
      !ramadan && fast ? `Fast ${fast}` : '',
      ramadan && fast > 20 && fast % 2 ? `<span class="su-odd">Night ${fast}</span>` : '',
      fast === FASTS ? 'If the month has 30 days' : '',
    ].filter(Boolean).map((n) => `<small>${n}</small>`).join('');
    const divider = ramadan && fast === 21 ? `<tr class="su-ten"><th colspan="6" scope="colgroup">Last 10 nights, from sunset on ${shortDate(t.day - 1)}</th></tr>` : '';
    return `${divider}<tr${t.day === today ? ' class="su-now" aria-current="date"' : ''}>${ramadan ? `<td class="su-n">${fast}</td>` : ''}<th scope="row">${shortDate(t.day)}${notes}</th><td>${at(wakeAt(setup, t))}${before(setup, t) ? '<small>evening before</small>' : ''}</td><td><b>${at(t.suhoor)}</b>${t.high ? estimate : ''}</td><td>${at(t.iftar)}</td><td class="su-len">${duration(fastLength(t))}</td></tr>`;
  }).join('');
  return `<table class="su-table su-month"><caption class="sr-only">${escapeHtml(viewTitle(setup, view))}: wake-up time, end of suhoor and iftar for each day</caption><thead><tr>${ramadan ? '<th scope="col" class="su-n">Fast</th>' : ''}<th scope="col">Date</th><th scope="col">Wake up</th><th scope="col">Suhoor ends</th><th scope="col">Iftar</th><th scope="col" class="su-len">Length of fast</th></tr></thead><tbody>${body}</tbody></table>`;
}

export const BAND = { night: '#2b2b4f', eat: '#fabf59', fast: '#f3d9c4' };
/** One line for each day, midnight to midnight: night, the time to cook and eat, the fast. Stretched to its box, so it holds no text. */
export function bandRects(setup: Setup, days: DayTimes[], width: number, step: number, height: number): string {
  const x = (m: number) => ((Math.min(1440, Math.max(0, m)) / 1440) * width).toFixed(1);
  return days.map((t, i) => {
    const minute = (moment: number) => { const l = local(setup.place, moment); return (l.day - t.day) * 1440 + l.minute; };
    const [wake, suhoor, iftar] = [wakeAt(setup, t), t.suhoor, t.iftar].map(minute);
    const bar = (from: number, to: number, fill: string) => `<rect x="${x(from)}" y="${(i * step).toFixed(1)}" width="${(Number(x(to)) - Number(x(from))).toFixed(1)}" height="${height}" fill="${fill}"/>`;
    return bar(0, 1440, BAND.night) + bar(wake, suhoor, BAND.eat) + bar(suhoor, iftar, BAND.fast);
  }).join('');
}
export function renderBand(setup: Setup, view: View, from: number): string {
  const days = daysOf(setup, view, from);
  const [a, b] = [days[0], days[days.length - 1]];
  const label = `Each day from ${shortDate(a.day)} to ${shortDate(b.day)} as a line from midnight to midnight. Suhoor ends at ${clockAt(setup.place, a.suhoor)} on the first day and ${clockAt(setup.place, b.suhoor)} on the last, iftar is at ${clockAt(setup.place, a.iftar)} and ${clockAt(setup.place, b.iftar)}.`;
  return `<div class="su-days"><span>${shortDate(a.day)}</span><span>${shortDate(b.day)}</span></div><svg viewBox="0 0 1440 ${FASTS * 10}" preserveAspectRatio="none" role="img" aria-label="${label}">${bandRects(setup, days, 1440, 10, 7.6)}</svg>`;
}

const change = (minutes: number, later = 'later', earlier = 'earlier'): string => (minutes ? `${Math.abs(minutes)} min ${minutes > 0 ? later : earlier}` : 'the same');
/** A city's own Ramadan dates, all from the chosen first fast. */
export function renderDates(setup: Setup): string {
  const d = monthDates(setup.first);
  const a = dayTimes(setup, d.first), b = dayTimes(setup, d.last[1]);
  const { place } = setup;
  const times = (t: DayTimes) => `Suhoor ends ${clockAt(place, t.suhoor)}, iftar ${clockAt(place, t.iftar)}`;
  const minute = (moment: number) => local(place, moment).minute;
  const grows = fastLength(b) - fastLength(a);
  return `<dl class="su-dates">
<div><dt>First fast</dt><dd>${longDate(d.first)}<small>${times(a)}</small></dd></div>
<div><dt>Last 10 nights begin</dt><dd>Evening of ${longDate(d.lastTen)}<small>Odd nights: 21, 23, 25, 27 and 29</small></dd></div>
<div><dt>Last fast</dt><dd>${longDate(d.last[0])} or ${longDate(d.last[1])}<small>${times(b)} on ${dayMonth(d.last[1])}</small></dd></div>
<div><dt>Eid al-Fitr</dt><dd>${longDate(d.eid[0])} or ${longDate(d.eid[1])}<small>After 29 or 30 fasts</small></dd></div>
</dl><p>From the first fast to the thirtieth, suhoor ends ${change(minute(b.suhoor) - minute(a.suhoor))} and iftar comes ${change(minute(b.iftar) - minute(a.iftar))}. The fast ${grows ? `goes from ${duration(fastLength(a))} to ${duration(fastLength(b))}` : `stays at ${duration(fastLength(a))}`}.</p>`;
}

/** The methods with the same figures share a row; a button loads the city's own, else the first. */
export const METHOD_ROWS: MethodId[][] = Object.values((Object.keys(METHODS) as MethodId[]).reduce<Record<string, MethodId[]>>((rows, id) => {
  const { fajr, iftar, maghrib = 0 } = METHODS[id];
  (rows[`${fajr} ${iftar} ${maghrib}`] ??= []).push(id);
  return rows;
}, {})).sort((a, b) => METHODS[b[0]].fajr - METHODS[a[0]].fajr || METHODS[a[0]].iftar - METHODS[b[0]].iftar);
/** The same date under every method, the earliest end of suhoor first. */
export function renderMethods(setup: Setup, day: number): string {
  const { place } = setup;
  const rows = METHOD_ROWS.map((ids) => {
    const id = ids.find((i) => i === methodFor(place)) ?? ids[0];
    const t = calculated(place, id, day);
    const used = ids.includes(setup.method);
    return `<tr${used ? ' class="su-now"' : ''}><th scope="row">${ids.map((i) => METHODS[i].name).join('; ')}<small>${METHODS[id].fajr}° below the horizon${used ? ', in use above' : ''}</small></th><td><b>${clockAt(place, t.suhoor)}</b>${t.high ? estimate : ''}</td><td>${clockAt(place, t.iftar)}</td><td><button type="button" class="su-load" data-needs-tool hidden data-load-method="${id}" aria-label="Use ${escapeHtml(METHODS[id].name)}"${used ? ' disabled' : ''}>Use</button></td></tr>`;
  }).join('');
  return `<table class="su-table"><caption>${longDate(day, true)}, ${escapeHtml(place.name)}, at Fajr</caption><thead><tr><th scope="col">Method</th><th scope="col">Suhoor ends</th><th scope="col">Iftar</th><th scope="col"><span class="sr-only">Use</span></th></tr></thead><tbody>${rows}</tbody></table>`;
}
/** Towns around a page city, each against the city's own times under the city's own method. */
export function renderNearby(city: Place, towns: Place[], day: number): string {
  const method = methodFor(city);
  const own = calculated(city, method, day);
  const row = (p: Place) => {
    const t = calculated(p, method, day);
    return `<tr><th scope="row">${escapeHtml(placeLabel(p))}</th><td><b>${clockAt(p, t.suhoor)}</b><small>${change(t.suhoor - own.suhoor)}</small></td><td>${clockAt(p, t.iftar)}<small>${change(t.iftar - own.iftar)}</small></td><td><button type="button" class="su-load" data-needs-tool hidden data-load-place="${escapeHtml(JSON.stringify({ ...p, aliases: undefined }))}" aria-label="Show ${escapeHtml(p.name)} in the tool">Show</button></td></tr>`;
  };
  return `<table class="su-table"><caption>${longDate(day, true)}, compared with ${escapeHtml(city.name)}</caption><thead><tr><th scope="col">Town</th><th scope="col">Suhoor ends</th><th scope="col">Iftar</th><th scope="col"><span class="sr-only">Show</span></th></tr></thead><tbody>${towns.map(row).join('')}</tbody></table>`;
}

// ── To take away ────────────────────────────────────────────────────────────

/** The page that opens this state: the city's own, or the hub for a place without one. */
export const linkPath = (setup: Setup): string => {
  const hash = encodeState(setup, setup.place.slug ?? '');
  return `${SUHOOR_PATH}${setup.place.slug ? `/${setup.place.slug}` : ''}${hash ? `#${hash}` : ''}`;
};
export const fileName = (setup: Setup, view: View): string => `suhoor-${slugged(setup.place.name)}-${view === 'ramadan' ? `ramadan-${parts(setup.first).y}` : 'next-30-days'}.ics`;

/** One event a day at the end of suhoor, in UTC, with an alert when it is time to get up. */
export function toIcs(setup: Setup, view: View, from: number, now: Date): string {
  const { place } = setup;
  const utc = (moment: number) => `${new Date(moment * 60_000).toISOString().replace(/[-:]|\.\d+/g, '')}`;
  const about = [...basis(setup, view), ADVICE].join(' ');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WakeSharp//Suhoor Times//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${icsText(`Suhoor in ${place.name}`)}`];
  for (const t of daysOf(setup, view, from)) {
    const fast = fastOf(setup, t.day);
    const title = `Suhoor ends ${clockAt(place, t.suhoor)}${fast ? ` (fast ${fast}${fast === FASTS ? ', if the month has 30 days' : ''})` : ''}`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:suhoor-${place.key}-${toIso(t.day)}@wakesharp.app`,
      `DTSTAMP:${utc(Math.floor(now.getTime() / 60_000))}`,
      `DTSTART:${utc(t.suhoor)}`,
      `DTEND:${utc(t.suhoor + 5)}`,
      `SUMMARY:${icsText(title)}`,
      `DESCRIPTION:${icsText(`Wake up ${clockAt(place, wakeAt(setup, t))}. Iftar ${clockAt(place, t.iftar)}. ${about}`)}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsText(`Get up for suhoor. It ends at ${clockAt(place, t.suhoor)}`)}`,
      `TRIGGER:-PT${setup.minutes}M`,
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
/** The timetable as plain text, for WhatsApp and the clipboard. */
export function shareText(setup: Setup, view: View, from: number, origin: string): string {
  const { place } = setup;
  const rows = daysOf(setup, view, from).map((t) => {
    const fast = fastOf(setup, t.day);
    return `${view === 'ramadan' ? `${fast}. ` : ''}${shortDate(t.day)}: wake ${clockAt(place, wakeAt(setup, t))}, suhoor ends ${clockAt(place, t.suhoor)}, iftar ${clockAt(place, t.iftar)}${view === 'ramadan' && fast === FASTS ? ' (if the month has 30 days)' : ''}`;
  });
  return [viewTitle(setup, view), ...basis(setup, view), '', ...rows, '', ADVICE, origin + linkPath(setup)].join('\n');
}

// ── Links and the last visit ────────────────────────────────────────────────

export interface SavedState { key?: string; minutes?: number; margin?: Margin; method?: MethodId; first?: number; view?: View; sheet?: Sheet; sheetFirst?: number }
/** Everything that differs from what the page shows by itself. `own` is the key of the page's city. */
export function encodeState(setup: Setup, own: string): string {
  const q = new URLSearchParams();
  if (setup.place.key !== own) q.set('c', setup.place.key);
  if (setup.minutes !== MINUTES.start) q.set('m', String(setup.minutes));
  if (setup.margin !== 'none') q.set('b', setup.margin);
  if (setup.method !== methodFor(setup.place)) q.set('a', setup.method);
  if (setup.first !== RAMADAN.first) q.set('f', toIso(setup.first));
  if (setup.view) q.set('v', setup.view);
  if (hasSheet(setup)) {
    q.set('s', setup.sheet.map((t) => t ?? '').join('.'));
    if (setup.sheetFirst !== setup.first) q.set('d', toIso(setup.sheetFirst));
  }
  return q.toString();
}
/** Reads only what the tool could have written. */
export function decodeState(hash: string): SavedState {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  const state: SavedState = {};
  const key = q.get('c');
  if (key && /^[a-z0-9-]{2,80}$/.test(key)) state.key = key;
  const minutes = Number(q.get('m'));
  if (minutes >= MINUTES.min && minutes <= MINUTES.max && minutes % MINUTES.step === 0) state.minutes = minutes;
  const margin = q.get('b');
  if (margin === 'imsak' || margin === 'jafria') state.margin = margin;
  const method = q.get('a');
  if (method && Object.hasOwn(METHODS, method)) state.method = method as MethodId;
  const firstFast = (name: string) => [RAMADAN.first, RAMADAN.later].find((day) => toIso(day) === q.get(name));
  const first = firstFast('f');
  if (first) state.first = first;
  const view = q.get('v');
  if (view === 'ramadan' || view === 'next') state.view = view;
  const sheet = q.get('s')?.split('.').map((t) => (/^\d{1,4}$/.test(t) && Number(t) < 1440 ? Number(t) : null));
  if (sheet?.length === 4 && sheet.some((t) => t !== null)) {
    state.sheet = sheet as Sheet;
    const sheetFirst = firstFast('d');
    if (sheetFirst) state.sheetFirst = sheetFirst;
  }
  return state;
}
/** A place with its own authority's method and nothing else chosen. */
export const defaultSetup = (place: Place): Setup => ({ place, method: methodFor(place), margin: 'none', minutes: MINUTES.start, first: RAMADAN.first, view: null, sheet: NO_SHEET, sheetFirst: RAMADAN.first });
/** A saved state on a place. Printed times that cannot belong to it are dropped. */
export function restoreSetup(place: Place, { minutes, margin, method, first, view, sheet, sheetFirst }: SavedState): Setup {
  const base = defaultSetup(place);
  const setup: Setup = { ...base, minutes: minutes ?? base.minutes, margin: margin ?? 'none', method: method ?? base.method, first: first ?? base.first, view: view ?? null };
  const restored = withSheet(setup, sheet ?? NO_SHEET, sheetFirst ?? setup.first);
  return hasSheet(restored) ? restored : { ...restored, sheetFirst: restored.first };
}
/**
 * The setup with the printed times that can be right for the dates they stand on.
 * Without a single time there is no sheet yet, so its dates follow the first fast.
 */
export function withSheet(setup: Setup, times: Sheet, sheetFirst: number): Setup {
  const dated = { ...setup, sheetFirst: times.some((t) => t !== null) ? sheetFirst : setup.first };
  return { ...dated, sheet: times.map((t, i) => (t !== null && !sheetProblem(dated, i, t) ? t : null)) as Sheet };
}
/** The date in a city now. */
export const todayIn = (place: Place, now: number): number => local(place, Math.floor(now / 60_000)).day;
