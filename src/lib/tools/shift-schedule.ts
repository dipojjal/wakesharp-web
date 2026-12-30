/**
 * The shift schedule maker's arithmetic, files and markup, with no DOM. The
 * build prints a page's first calendar with these functions and the browser
 * redraws it with the same ones, so both give the same text.
 *
 * Days are whole numbers since 1970-01-01 in UTC, so no time zone or clock
 * change can move a shift. A shift belongs to the day it starts on.
 */
import { holidaysFor, HOLIDAY_REGIONS, type Holiday, type HolidayRegion } from '../../data/holidays';
import { patternBySlug, SCHEDULE_YEAR, SCHEDULE_YEARS, SHIFT_PATTERNS, type Crew, type ShiftCode, type ShiftPattern } from '../../data/shift-patterns';

export const CUSTOM = 'custom';
export const TOOL_PATH = '/tools/shift-schedule';

export interface Setup {
  /** A pattern's slug, or CUSTOM. */
  pattern: string;
  version: number;
  /** The cycle of a typed pattern, in codes. Empty otherwise. */
  custom: string;
  /** The day the visitor knows, and where in the cycle it falls (0 = first day). */
  date: string;
  position: number;
  year: number;
  region: HolidayRegion;
  /** The visitor's own times; the pattern's usual ones apply where empty. */
  starts: Partial<Record<ShiftCode, string>>;
  hours: number | null;
}

/* ── Dates ─────────────────────────────────────────────────────────────── */
const DAY = 86_400_000;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const mod = (n: number, m: number) => ((n % m) + m) % m;
const two = (n: number) => String(n).padStart(2, '0');

export function toDay(iso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const day = m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / DAY : NaN;
  if (!Number.isFinite(day) || toIso(day) !== iso) throw new RangeError(`Not a date: ${iso}`);
  return day;
}
export const toIso = (day: number): string => new Date(day * DAY).toISOString().slice(0, 10);
/** 0 is Monday. */
export const weekday = (day: number): number => mod(day + 3, 7);
const firstDay = (year: number) => Date.UTC(year, 0, 1) / DAY;
export function firstMonday(year: number): string {
  const day = firstDay(year);
  return toIso(day + mod(7 - weekday(day), 7));
}
/** "Mon, Jan 4", or "Mon 4 Jan" beside British holidays. */
export function dateLabel(day: number, region: HolidayRegion = 'us', year = false): string {
  const date = new Date(day * DAY);
  const name = WEEKDAYS[weekday(day)].slice(0, 3);
  const month = MONTHS[date.getUTCMonth()].slice(0, 3);
  const n = date.getUTCDate();
  const british = region !== 'us' && region !== 'none';
  return (british ? `${name} ${n} ${month}` : `${name}, ${month} ${n}`) + (year ? `${british ? '' : ','} ${date.getUTCFullYear()}` : '');
}

/* ── Numbers and times ─────────────────────────────────────────────────── */
/** 2184 → "2,184", 40.32 → "40.3". Plain string work: the same in Node and in every browser. */
export function num(value: number): string {
  const [whole, part] = String(Math.round(value * 10) / 10).split('.');
  return whole.replace(/\B(?=(\d{3})+$)/g, ',') + (part ? `.${part}` : '');
}
export const plural = (n: number, one: string, many = `${one}s`): string => `${num(n)} ${n === 1 ? one : many}`;
const minutesOf = (time: string): number => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
const validTime = (time: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
export function clock(minutes: number): string {
  const m = mod(minutes, 1440);
  if (m === 0) return 'midnight';
  if (m === 720) return 'noon';
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}${m % 60 ? `:${two(m % 60)}` : ''} ${h < 12 ? 'am' : 'pm'}`;
}
/** "12", "11,5", "11h30", "11:30" and "12 hours" are all shift lengths. Null when it is not one. */
export function parseHours(text: string): number | null {
  const t = text.trim().toLowerCase().replace(',', '.').replace(/\s*(hours?|hrs?)\.?$/, '');
  const clockLike = /^(\d{1,2})\s*[h:]\s*(\d{1,2})?\s*m?$/.exec(t);
  const hours = clockLike ? Number(clockLike[1]) + Number(clockLike[2] ?? 0) / 60 : /^\d{1,2}(\.\d+)?$/.test(t) ? Number(t) : NaN;
  return hours >= 1 && hours <= 24 ? Math.round(hours * 100) / 100 : null;
}
export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ── The pattern a setup means ─────────────────────────────────────────── */
export interface Rota {
  slug: string;
  name: string;
  label: string;
  cycle: string;
  crews: Crew[];
  words: Partial<Record<ShiftCode, string>>;
  /** Codes worked in this cycle, in day order. */
  codes: ShiftCode[];
  fixedHours: boolean;
  hoursOf(code: string): number;
  startOf(code: string): string;
}
const WORK: ShiftCode[] = ['D', 'd', 'S', 'N', 'F'];
const isWork = (code: string): boolean => code !== 'O' && code !== 'K';

const customPattern = (cycle: string): ShiftPattern => {
  const own = { slug: CUSTOM, name: 'My shift', group: '12', hasPage: false, variants: [{ label: 'My own pattern', cycle }] } as const;
  if (cycle.includes('d')) return { ...own, variants: [...own.variants], fixedHours: true, hours: { D: 9, d: 8 }, start: { D: '07:00', d: '07:00' } };
  return {
    ...own, variants: [...own.variants],
    hours: /S/.test(cycle) ? { D: 8, S: 8, N: 8, F: 24 } : { D: 12, N: 12, F: 24 },
    start: /S/.test(cycle) ? { D: '06:00', S: '14:00', N: '22:00', F: '07:00' } : { D: '07:00', N: '19:00', F: '07:00' },
  };
};

export function rotaOf(setup: Pick<Setup, 'pattern' | 'version' | 'custom'> & Partial<Pick<Setup, 'starts' | 'hours'>>): Rota {
  const pattern = setup.pattern === CUSTOM ? customPattern(setup.custom) : patternBySlug(setup.pattern);
  const variant = pattern?.variants[setup.version];
  if (!pattern || !variant) throw new RangeError(`No shift pattern "${setup.pattern}", version ${setup.version}`);
  const codes = WORK.filter((c) => variant.cycle.includes(c));
  const fixedHours = pattern.fixedHours === true || codes.includes('F');
  return {
    slug: pattern.slug, name: pattern.name, label: variant.label, cycle: variant.cycle, crews: variant.crews ?? [], words: pattern.words ?? {}, codes, fixedHours,
    hoursOf(code) {
      if (!isWork(code)) return 0;
      if (setup.hours && !fixedHours) return setup.hours;
      return typeof pattern.hours === 'number' ? pattern.hours : pattern.hours[code as ShiftCode] ?? 0;
    },
    startOf: (code) => setup.starts?.[code === 'd' ? 'D' : code as ShiftCode] ?? pattern.start[code as ShiftCode] ?? '07:00',
  };
}

export function defaultSetup(pattern: string, version = 0, year: number = SCHEDULE_YEAR): Setup {
  return { pattern, version, custom: '', date: firstMonday(year), position: 0, year, region: 'us', starts: {}, hours: null };
}

/** The code on any day, before or after the day the visitor knows. */
export const codeOn = (cycle: string, setup: Pick<Setup, 'date' | 'position'>, day: number): string => cycle[mod(day - toDay(setup.date) + setup.position, cycle.length)];

/** What a crew works on any day. Crew A is the visitor, on the setup's own day and place in the cycle. */
export function crewCodeOn(rota: Rota, crew: Crew, setup: Pick<Setup, 'date' | 'position'>, day: number): string {
  const cycle = crew.cycle ?? rota.cycle;
  return cycle[mod(day - toDay(setup.date) + setup.position + crew.offset, cycle.length)];
}
const CREW_NAMES = 'ABCDE';

/* ── Words for codes and runs ──────────────────────────────────────────── */
const WORDS: Record<string, string> = { D: 'Day', S: 'Evening', N: 'Night', F: '24 hours', d: 'Day', K: 'Kelly day', O: 'Off' };
export const wordFor = (code: string, words: Rota['words'] = {}): string => words[code as ShiftCode] ?? WORDS[code];
const letterFor = (code: string, words: Rota['words']): string => (code === 'O' ? '' : code === 'F' ? '24' : wordFor(code, words)[0]);
const CELL: Record<string, string> = { D: 'c-d', S: 'c-s', N: 'c-n', F: 'c-f', d: 'c-d', K: 'c-k', O: 'c-o' };

export interface Run { code: string; length: number; start: number }
/** Unbroken stretches of one code, joined across the end of the cycle. */
export function runsOf(cycle: string): Run[] {
  const c = cycle.replaceAll('d', 'D');
  const runs: Run[] = [];
  for (let i = 0; i < c.length; i++) {
    const last = runs.at(-1);
    if (last && last.code === c[i]) last.length++;
    else runs.push({ code: c[i], length: 1, start: i });
  }
  if (runs.length > 1 && runs[0].code === runs.at(-1)!.code) {
    const tail = runs.pop()!;
    runs[0] = { code: tail.code, length: runs[0].length + tail.length, start: tail.start };
  }
  return runs;
}
function runText(run: Run, words: Rota['words'], hours: boolean): string {
  const n = run.length;
  if (run.code === 'O') return hours ? `${n * 24} hours off` : `${n} off`;
  if (run.code === 'K') return 'a Kelly day';
  if (run.code === 'F') return `${n * 24} hours on`;
  const word = wordFor(run.code, words).toLowerCase();
  return `${n} ${word}${n === 1 || words[run.code as ShiftCode] && !/tour/.test(word) ? '' : 's'}`;
}
/** "4 nights, 3 off, 3 days, 1 off, ...": the cycle in words, starting on its first day. */
export function describe(cycle: string, words: Rota['words'] = {}): string {
  const hours = cycle.includes('F');
  const parts: Run[] = [];
  for (const code of cycle.replaceAll('d', 'D')) {
    const last = parts.at(-1);
    if (last?.code === code) last.length++;
    else parts.push({ code, length: 1, start: 0 });
  }
  return parts.map((r) => runText(r, words, hours)).join(', ');
}

/** One round for a table cell. A Kelly day cycle repeats itself six times over, so it is said once. */
export const roundText = (cycle: string, words: Rota['words'] = {}): string => (cycle.includes('K') ? `${[...cycle].filter((c) => c === 'F').length} shifts, 48 hours apart, then a Kelly day in place of the next` : describe(cycle, words));

/**
 * What a visitor can say they work on the day they know, one label for each day
 * of the cycle: "Night 2 of 4", "Off 2 of 3, then 3 days". Where two days would
 * read the same, the label says what follows, then which round it is.
 */
export function positionLabels(cycle: string, words: Rota['words'] = {}): string[] {
  const L = cycle.length;
  const runs = runsOf(cycle);
  const labels: string[] = new Array(L);
  const next: string[] = new Array(L);
  runs.forEach((run, r) => {
    const after = runText(runs[(r + 1) % runs.length], words, false);
    for (let i = 0; i < run.length; i++) {
      const at = (run.start + i) % L;
      const word = run.code === 'F' ? '24-hour shift' : wordFor(run.code, words);
      labels[at] = `${word}${run.length > 1 ? ` ${i + 1} of ${run.length}` : ''}`;
      next[at] = `, then ${after}`;
      if (run.code === 'O') { labels[at] += next[at]; next[at] = ''; }
      if (cycle[at] === 'd') labels[at] += ' (short Friday)';
    }
  });
  const count = (list: string[]) => { const seen = new Map<string, number>(); for (const l of list) seen.set(l, (seen.get(l) ?? 0) + 1); return seen; };
  const plain = count(labels);
  const long = labels.map((l, i) => (plain.get(l)! > 1 ? l + next[i] : l));
  const same = count(long);
  if (same.size === L) return long;
  const kelly = cycle.indexOf('K');
  const round = new Map<string, number>();
  const placed = labels.map((l, i) => {
    round.set(l, (round.get(l) ?? 0) + 1);
    if (same.get(long[i]) === 1) return long[i];
    if (kelly >= 0) return `${l.replace(/, then.*/, '')}, Kelly day in ${plural(mod(kelly - i, L), 'day')}`;
    if (L % 7 === 0) return `${l}, week ${Math.floor(i / 7) + 1} of ${L / 7}`;
    return `${l}, set ${round.get(l)} of ${plain.get(l)}`;
  });
  return count(placed).size === L ? placed : labels.map((l, i) => `${l}, cycle day ${i + 1} of ${L}`);
}

/* ── Figures ───────────────────────────────────────────────────────────── */
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** Monday-to-Sunday hours for each week until the weeks repeat, from the week holding cycle day 1 on `first`. */
export function weekHours(rota: Rota, first: number): number[] {
  const L = rota.cycle.length;
  const monday = first - weekday(first);
  return Array.from({ length: L / gcd(L, 7) }, (_, w) => {
    let total = 0;
    for (let d = 0; d < 7; d++) total += rota.hoursOf(rota.cycle[mod(monday + w * 7 + d - first, L)]);
    return total;
  });
}
/** Every total that any `days` days in a row can add up to, smallest first. */
export function windowHours(rota: Rota, days: number): number[] {
  const totals = new Set<number>();
  for (let from = 0; from < rota.cycle.length; from++) {
    let total = 0;
    for (let d = 0; d < days; d++) total += rota.hoursOf(rota.cycle[(from + d) % rota.cycle.length]);
    totals.add(total);
  }
  return [...totals].sort((a, b) => a - b);
}
export interface HolidayWorked { holiday: Holiday; code: string }
export interface YearStats {
  shifts: number;
  hours: number;
  average: number;
  weekends: number;
  weekendsOff: number;
  longestOn: number;
  longestOff: number;
  nightsInRow: number;
  weeks: number[];
  heaviest: number;
  holidays: Holiday[];
  worked: HolidayWorked[];
}
export function yearStats(setup: Setup): YearStats {
  const rota = rotaOf(setup);
  const { cycle } = rota;
  const code = (day: number) => codeOn(cycle, setup, day);
  const from = firstDay(setup.year);
  const to = firstDay(setup.year + 1);
  let shifts = 0, hours = 0, weekends = 0, weekendsOff = 0;
  for (let day = from; day < to; day++) {
    const c = code(day);
    if (isWork(c)) { shifts++; hours += rota.hoursOf(c); }
    if (weekday(day) === 5 && day + 1 < to) { weekends++; if (!isWork(c) && !isWork(code(day + 1))) weekendsOff++; }
  }
  const longest = (test: (c: string) => boolean): number => {
    let best = 0, run = 0;
    for (const c of cycle + cycle) { run = test(c) ? run + 1 : 0; best = Math.max(best, run); }
    return Math.min(best, cycle.length);
  };
  const holidays = holidaysFor(setup.region, setup.year);
  const weeks = weekHours(rota, toDay(setup.date) - setup.position);
  return {
    shifts, hours, weekends, weekendsOff, weeks, holidays,
    average: ([...cycle].reduce((sum, c) => sum + rota.hoursOf(c), 0) / cycle.length) * 7,
    longestOn: longest(isWork),
    longestOff: longest((c) => !isWork(c)),
    nightsInRow: longest((c) => c === 'N'),
    heaviest: Math.max(...weeks),
    worked: holidays.filter((h) => !h.substitute).map((holiday) => ({ holiday, code: code(toDay(holiday.date)) })).filter((w) => isWork(w.code)),
  };
}
/** Hours past `limit` in each week, added up. */
export const hoursOver = (weeks: number[], limit = 40): number => weeks.reduce((sum, w) => sum + Math.max(0, w - limit), 0);

/* ── A pattern in the visitor's own words ──────────────────────────────── */
export const PATTERN_HINT = 'Type the days on and the days off, for example 4 on 4 off, or a letter for each day, such as DDNNOOOO.';
const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen'];
/** Numbers that name a pattern rather than count its days, with the shift length some of them carry. */
const KNOWN: Record<string, { cycle: string; hours?: number }> = {
  '2-2-4': { cycle: 'DDNNOOOO' }, '9-80': { cycle: 'DDDDdOODDDDOOO' }, '5-4-9': { cycle: 'DDDDdOODDDDOOO' }, '4-10': { cycle: 'DDDDOOO', hours: 10 }, '5-8': { cycle: 'DDDDDOO', hours: 8 },
  '3-12': { cycle: 'DDDOOOO', hours: 12 }, '4-12': { cycle: 'DDDDOOO', hours: 12 }, '12-36': { cycle: 'DO', hours: 12 }, '12-24-12-48': { cycle: 'DNOO', hours: 12 },
};
export type Parsed = { cycle: string; hours?: number } | { error: string };
const LONGEST = 120;

function finish(cycle: string): Parsed {
  if (!cycle) return { error: PATTERN_HINT };
  if (cycle.length > LONGEST) return { error: `Type one round of the pattern, up to ${LONGEST} days.` };
  if (![...cycle].some((c) => !isWork(c))) return { error: `Add the days off too, for example ${cycle.length} on ${cycle.length} off.` };
  if (![...cycle].some(isWork)) return { error: `Add the days you work too, for example 4 on ${cycle.length} off.` };
  return { cycle };
}
const alternate = (numbers: number[]): string => {
  // An odd list such as 2-2-3 runs twice, so days on become days off the second time round.
  const list = numbers.length % 2 ? [...numbers, ...numbers] : numbers;
  return list.map((n, i) => (i % 2 ? 'O' : 'D').repeat(n)).join('');
};

const HOURS_ERROR = 'Hours work when each number is a multiple of 24, such as 24/48. Otherwise type days, for example 4 on 4 off.';
const EDGES = /^[\s,./|+&;:()-]+|[\s,./|+&;:()-]+$/g;
/** "12 hour", "12h", "11.5 hours", "11h30". Not "12 hours on": that counts hours, it does not name a length. */
const LENGTH = /(?<![\d.])(\d{1,2}(?:\.\d{1,2}|,(?:25|5|50|75))?)\s*-?\s*(?:h(\d{2})(?!\d)|h(?:(?:ou)?rs?)?)(?![a-z])(?!\s*-?\s*(?:on|off|o|working|work|rest|free)\b)/g;
/** Takes a shift length under 24 hours out of the text, when there is just one. */
function takeLength(t: string): { rest: string; hours?: number } {
  const lengths = new Set([...t.matchAll(LENGTH)].map((m) => parseHours(m[2] ? `${m[1]}h${m[2]}` : m[1])));
  const [hours] = lengths;
  if (lengths.size !== 1 || !hours || hours >= 24) return { rest: t };
  const rest = t.replace(LENGTH, ' ').replace(/\s+/g, ' ').replace(EDGES, '');
  return rest ? { rest, hours } : { rest: t };
}
const SHIFT_WORD = '(?:all )?(days?|nights?|evenings?|swings?|afternoons?|lates?|earl(?:y|ies)|mornings?)(?: only)?';
const FIRST_WORD = new RegExp(`^${SHIFT_WORD}(?![a-z])[\\s,:-]*(?=.)`);
const LAST_WORD = new RegExp(`^(.*?[^a-z])${SHIFT_WORD}$`);
const codeOfWord = (word: string): ShiftCode => (/^n/.test(word) ? 'N' : /^(ev|sw|af|la)/.test(word) ? 'S' : 'D');
/** Takes one shift word for the whole pattern off either end: "nights 4 on 4 off", "2-2-3 nights". */
function takeWord(t: string): { rest: string; shift?: ShiftCode } {
  t = t.replace(EDGES, '');
  const first = FIRST_WORD.exec(t);
  if (first) return { rest: t.slice(first[0].length), shift: codeOfWord(first[1]) };
  const last = LAST_WORD.exec(t);
  const rest = last?.[1].replace(EDGES, '');
  // In "7 off 7 nights" the word belongs to its own number; after a bare list such as 2-2-3 it covers them all.
  if (!last || !rest || (/\d$/.test(rest) && !/^\d+([ ,/x-]+\d+)+$/.test(rest))) return { rest: t };
  return { rest, shift: codeOfWord(last[2]) };
}
const lookUp = (t: string): { cycle: string; hours?: number } | undefined => {
  const key = t.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const named = SHIFT_PATTERNS.find((p) => !/^\d/.test(p.slug) && (p.slug === key || p.name.toLowerCase() === t));
  return named ? { cycle: named.variants[0].cycle } : KNOWN[key.replace(/s$/, '')];
};
const PAIRS = /^(?:\d+\s*[dwslnfkoxre](?![a-z])[\s,./|+-]*)+$/;

export function parsePattern(input: string): Parsed {
  let t = input.toLowerCase().replace(/[‐-―−]/g, '-').replace(/[×]/g, 'x').replace(/\s+/g, ' ').trim();
  t = t.replace(/\b(shift|shifts|schedule|pattern|rota|roster|rotation)\b/g, '').replace(/\s+/g, ' ').trim();
  if (!t) return { error: PATTERN_HINT };
  const known = lookUp(t);
  if (known) return known;
  t = t.replace(/\b[a-z]+\b/g, (w) => (NUMBER_WORDS.indexOf(w) > 0 ? String(NUMBER_WORDS.indexOf(w)) : w));

  // What holds for the whole pattern comes off first: "12 hour 4 on 4 off nights" is 4 on 4 off.
  const { rest: unsized, hours } = takeLength(t);
  const { rest, shift } = takeWord(unsized);
  const read = readDays(rest, shift, hours);
  return 'error' in read || !hours ? read : { ...read, hours };
}

/** Reads the days. `shift` is the shift of every working run that does not name its own. */
function readDays(t: string, shift?: ShiftCode, hours?: number): Parsed {
  // "3 12-hour shifts" is the 3-12 of KNOWN.
  const known = lookUp(t) ?? (hours && /^\d+$/.test(t) ? KNOWN[`${t}-${hours}`] : undefined);
  if (known) {
    if (!shift) return known;
    return /^[DOK]+$/.test(known.cycle) ? { ...known, cycle: known.cycle.replaceAll('D', shift) } : { error: PATTERN_HINT };
  }

  // A number and a letter for each run: "2d2n4o", "2D 2N 4O".
  if (PAIRS.test(t)) {
    const pairs = [...t.matchAll(/(\d+)\s*([a-z])/g)];
    if (pairs.some((m) => Number(m[1]) < 1)) return { error: PATTERN_HINT };
    t = pairs.map((m) => m[2].repeat(Math.min(Number(m[1]), LONGEST + 1))).join('');
  }

  // One letter for each day: "ddnn oooo", "D D N N O O O O", "EELLNNOOOO".
  if (!/\d/.test(t) && !/\b(on|off|days?|nights?)\b/.test(t)) {
    const letters = t.replace(/[\s,./|-]+/g, '');
    if (!/^[dsnoelfkwxr]+$/.test(letters)) return { error: PATTERN_HINT };
    const early = letters.includes('l');
    if (shift && !letters.includes('w')) return { error: PATTERN_HINT };
    const map: Record<string, string> = { d: 'D', w: shift ?? 'D', s: 'S', l: 'S', n: 'N', f: 'F', k: 'K', o: 'O', x: 'O', r: 'O', e: early ? 'D' : 'S' };
    return finish([...letters].map((c) => map[c]).join(''));
  }

  // Numbers alone: 24/48 is hours; 4-4, 5-2-5-3 and 2-2-3 are days on, days off.
  if (/^\d+([ ,/x-]+\d+)*$/.test(t)) {
    const numbers = t.split(/[ ,/x-]+/).map(Number);
    if (numbers.some((n) => n < 1)) return { error: PATTERN_HINT };
    if (numbers.every((n) => n % 24 === 0)) {
      if (shift) return { error: PATTERN_HINT };
      return finish(numbers.map((n, i) => (i % 2 ? 'O' : 'F').repeat(Math.min(n / 24, LONGEST + 1))).join(''));
    }
    if (numbers.length === 1) return numbers[0] > LONGEST ? { error: PATTERN_HINT } : { error: `Say on and off, for example ${numbers[0]} on ${numbers[0]} off.` };
    if (numbers.some((n) => n > 31)) return { error: HOURS_ERROR };
    return finish(alternate(numbers).replaceAll('D', shift ?? 'D'));
  }

  // Words: "4on/4off", "5 days 2 off 5 nights 3 off", "24 hours on 48 hours off".
  const parts = [...t.matchAll(/(\d+)\s*-?\s*(h|hrs?|hours?)?\s*(days?|nights?|evenings?|swings?|afternoons?|lates?|earl(?:y|ies)|mornings?|d|n)?\s*(on|off|o|working|work|rest|free)?(?![a-z])/g)];
  const left = parts.reduce((rest, m) => rest.replace(m[0], ' '), t).replace(/\b(and|then|of|by|x)\b/g, ' ').replace(/[\s,./|+&;:-]+/g, '');
  if (!parts.length || left) return { error: PATTERN_HINT };
  const inHours = parts.every((m) => Number(m[1]) >= 24 && Number(m[1]) % 24 === 0) || parts.some((m) => m[2]);
  let cycle = '';
  // "4 nights 4 off days" needs no shift for the whole; anywhere else an unused one means we misread.
  let used = !shift || (shift === 'D' && /(off|rest|free)$/.test(t));
  for (const [index, m] of parts.entries()) {
    let n = Number(m[1]);
    const unit = m[3] ?? '';
    const off = m[4] ? /^(o|off|rest|free)$/.test(m[4]) : !unit && index % 2 === 1;
    if (n < 1) return { error: PATTERN_HINT };
    if (inHours) {
      if (n % 24) return { error: HOURS_ERROR };
      n /= 24;
    }
    // In "4 days on" the word counts days; in "4 days" it names the shift.
    const whole = !off && !inHours && shift && (!unit || (/^d/.test(unit) && Boolean(m[4])));
    if (whole) used = true;
    const code = off ? 'O' : inHours ? 'F' : whole ? shift : codeOfWord(unit);
    cycle += code.repeat(Math.min(n, LONGEST + 1));
  }
  if (!used) return { error: PATTERN_HINT };
  return finish(cycle);
}

/* ── The link that restores a setup ────────────────────────────────────── */
/** Dates and pattern only; nothing the visitor typed as text. */
export function encodeSetup(s: Setup): string {
  const q = new URLSearchParams({ p: s.pattern });
  if (s.pattern === CUSTOM) q.set('c', s.custom);
  if (s.version) q.set('v', String(s.version + 1));
  q.set('d', s.date);
  q.set('n', String(s.position + 1));
  if (s.year !== SCHEDULE_YEAR) q.set('y', String(s.year));
  if (s.region !== 'us') q.set('h', s.region);
  const times = Object.entries(s.starts).map(([code, time]) => code + time!.replace(':', '')).join('');
  if (times) q.set('t', times);
  if (s.hours) q.set('l', String(s.hours));
  return q.toString();
}
export function decodeSetup(hash: string): Setup | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  const pattern = q.get('p');
  const date = q.get('d');
  if (!pattern || !date) return null;
  try {
    const custom = pattern === CUSTOM ? q.get('c') ?? '' : '';
    if (pattern === CUSTOM && (!/^[DSNFdKO]+$/.test(custom) || 'error' in finish(custom))) return null;
    const version = Number(q.get('v') ?? 1) - 1;
    const rota = rotaOf({ pattern, version, custom });
    const position = Number(q.get('n') ?? 1) - 1;
    const year = Number(q.get('y') ?? SCHEDULE_YEAR);
    const region = q.get('h') ?? 'us';
    if (!Number.isInteger(position) || position < 0 || position >= rota.cycle.length) return null;
    if (!(SCHEDULE_YEARS as readonly number[]).includes(year) || !HOLIDAY_REGIONS.some((r) => r.id === region)) return null;
    toDay(date);
    const starts: Setup['starts'] = {};
    for (const [, code, h, m] of (q.get('t') ?? '').matchAll(/([DSNF])(\d{2})(\d{2})/g)) if (validTime(`${h}:${m}`)) starts[code as ShiftCode] = `${h}:${m}`;
    const hours = q.get('l');
    return { pattern, version, custom, date, position, year, region: region as HolidayRegion, starts, hours: hours ? parseHours(hours) : null };
  } catch { return null; }
}
/** The page a setup belongs to: its own pattern page, or the hub when it has none. */
export const pathFor = (s: Pick<Setup, 'pattern'>): string => (patternBySlug(s.pattern)?.hasPage ? `${TOOL_PATH}/${s.pattern}` : TOOL_PATH);

/* ── Files ─────────────────────────────────────────────────────────────── */
/** The first day a calendar file covers: the visitor's day when it is in the year shown, else 1 January. */
export const fileStart = (s: Setup): number => (s.date.startsWith(`${s.year}-`) ? toDay(s.date) : firstDay(s.year));
const icsText = (s: string) => s.replace(/([\\;,])/g, '\\$1');
/** Lines end in CRLF and break at 75 octets, continuing after a space (RFC 5545, 3.1). */
function fold(line: string): string {
  const out: string[] = [];
  let part = '', size = 0;
  for (const ch of line) {
    const bytes = new TextEncoder().encode(ch).length;
    if (size + bytes > (out.length ? 74 : 75)) { out.push(part); part = ''; size = 0; }
    part += ch; size += bytes;
  }
  return [...out, part].join('\r\n ');
}
/** Floating local times: 7 pm stays 7 pm wherever the phone is and when the clocks change. */
export function toIcs(setup: Setup, now: Date): string {
  const rota = rotaOf(setup);
  const L = rota.cycle.length;
  const from = fileStart(setup);
  const last = firstDay(setup.year + 1) - 1;
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  const at = (day: number, minutes: number) => {
    const m = mod(minutes, 1440);
    return `${toIso(day + Math.floor(minutes / 1440)).replaceAll('-', '')}T${two(Math.floor(m / 60))}${two(m % 60)}00`;
  };
  const title = sheetTitle(setup);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WakeSharp//Shift Schedule Maker//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${icsText(title)}`];
  for (let day = from; day < from + L && day <= last; day++) {
    const code = codeOn(rota.cycle, setup, day);
    if (!isWork(code)) continue;
    const start = minutesOf(rota.startOf(code));
    const word = code === 'F' ? '24-hour shift' : /tour/.test(wordFor(code, rota.words)) ? wordFor(code, rota.words) : `${wordFor(code, rota.words)} shift`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:${rota.slug}-${setup.version + 1}-${rota.cycle.length}d-${toIso(day)}-${code}@wakesharp.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${at(day, start)}`,
      `DTEND:${at(day, start + Math.round(rota.hoursOf(code) * 60))}`,
      `RRULE:FREQ=DAILY;INTERVAL=${L};UNTIL=${setup.year}1231T235959`,
      `SUMMARY:${icsText(word)}`,
      `DESCRIPTION:${icsText(`${title}, ${rota.label}`)}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
const csvCell = (s: string) => (/[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);
/** One row for each day of the year shown, with a column for each crew when the pattern has crews. */
export function toCsv(setup: Setup): string {
  const rota = rotaOf(setup);
  const holidays = new Map<string, string[]>();
  for (const h of holidaysFor(setup.region, setup.year)) holidays.set(h.date, [...(holidays.get(h.date) ?? []), h.name]);
  const rows = [['Date', 'Weekday', 'Shift', 'Start', 'End', 'Hours', 'Holiday', ...rota.crews.map((_, c) => `Crew ${CREW_NAMES[c]}`)]];
  const moment = (day: number, minutes: number) => `${toIso(day + Math.floor(minutes / 1440))} ${two(Math.floor(mod(minutes, 1440) / 60))}:${two(mod(minutes, 60))}`;
  for (let day = firstDay(setup.year); day < firstDay(setup.year + 1); day++) {
    const code = codeOn(rota.cycle, setup, day);
    const start = minutesOf(rota.startOf(code));
    const hours = rota.hoursOf(code);
    rows.push([toIso(day), WEEKDAYS[weekday(day)], wordFor(code, rota.words), ...(hours ? [moment(day, start), moment(day, start + Math.round(hours * 60)), String(hours)] : ['', '', '0']), (holidays.get(toIso(day)) ?? []).join('; '), ...rota.crews.map((crew) => wordFor(crewCodeOn(rota, crew, setup, day), rota.words))]);
  }
  return '\ufeff' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
export const fileName = (s: Setup, extension: string): string => `${s.pattern === CUSTOM ? 'my-shift' : s.pattern}-schedule-${s.year}.${extension}`;

/* ── Markup ────────────────────────────────────────────────────────────── */
export const sheetTitle = (s: Setup): string => `${rotaOf(s).name} schedule ${s.year}`;
export function sheetNote(s: Setup): string {
  const rota = rotaOf(s);
  return `${s.pattern === CUSTOM ? describe(rota.cycle) : rota.label}. ${dateLabel(toDay(s.date), s.region, true)}: ${positionLabels(rota.cycle, rota.words)[s.position].replace(/^(?!Kelly|24)./, (c) => c.toLowerCase())}.`;
}
/** The whole year, a table for each month, weeks from Monday. */
export function renderYear(setup: Setup): string {
  const rota = rotaOf(setup);
  const holidays = new Map(holidaysFor(setup.region, setup.year).map((h) => [h.date, h]));
  const head = `<tr>${WEEKDAYS.map((d) => `<th scope="col" abbr="${d}">${d[0]}</th>`).join('')}</tr>`;
  return MONTHS.map((name, m) => {
    const from = Date.UTC(setup.year, m, 1) / DAY;
    const to = Date.UTC(setup.year, m + 1, 1) / DAY;
    let rows = '', row = '<td></td>'.repeat(weekday(from));
    for (let day = from; day < to; day++) {
      const code = codeOn(rota.cycle, setup, day);
      const holiday = holidays.get(toIso(day));
      const letter = letterFor(code, rota.words);
      row += `<td class="${CELL[code]}${holiday ? ' c-h' : ''}"${holiday ? ` title="${esc(holiday.name)}"` : ''}>${day - from + 1}${letter ? `<b>${letter}</b>` : ''}</td>`;
      if (weekday(day) === 6 || day === to - 1) { rows += `<tr>${row}</tr>`; row = ''; }
    }
    return `<table class="ss-month"><caption>${name}</caption><thead>${head}</thead><tbody>${rows}</tbody></table>`;
  }).join('');
}
export function renderStats(setup: Setup): string {
  const s = yearStats(setup);
  const shift = /FDNY/.test(rotaOf(setup).name) ? 'Tours' : 'Shifts';
  const tiles: [string, string][] = [
    [shift, num(s.shifts)],
    ['Hours', num(s.hours)],
    ['Average week', `${num(s.average)} h`],
    ['Weekends off', `${s.weekendsOff} of ${s.weekends}`],
    ['Longest run', `${s.longestOn} on, ${s.longestOff} off`],
    s.weeks.length <= 4 ? ['Hours by week', s.weeks.map(num).join(', ')] : ['Heaviest week', `${num(s.heaviest)} h`],
  ];
  if (setup.region !== 'none') tiles.push(['Holidays worked', `${s.worked.length} of ${s.holidays.filter((h) => !h.substitute).length}`]);
  return tiles.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
}
/** "Night, 7 pm to 7 am". */
function shiftText(rota: Rota, code: ShiftCode): string {
  const start = minutesOf(rota.startOf(code));
  const hours = rota.hoursOf(code);
  const times = hours === 24 ? `from ${clock(start)}` : `${clock(start)} to ${clock(start + Math.round(hours * 60))}`;
  return `${code === 'd' ? 'Short Friday' : wordFor(code, rota.words)}, ${times}`;
}
export function renderLegend(setup: Setup): string {
  const rota = rotaOf(setup);
  const items = rota.codes.map((code) => `<li><i class="${CELL[code]}">${letterFor(code, rota.words)}</i>${shiftText(rota, code)}</li>`);
  if (rota.cycle.includes('K')) items.push('<li><i class="c-k">K</i>Kelly day, off</li>');
  items.push('<li><i class="c-o"></i>Off</li>');
  if (setup.region !== 'none') items.push('<li><i class="c-o c-h"></i>Holiday</li>');
  return items.join('');
}
export function renderHolidays(setup: Setup): string {
  if (setup.region === 'none') return '';
  const { worked } = yearStats(setup);
  const { words } = rotaOf(setup);
  if (!worked.length) return `<p>You work no public holidays in ${setup.year}.</p>`;
  return `<p>Holidays you work:</p><ul>${worked.map(({ holiday, code }) => `<li><b>${dateLabel(toDay(holiday.date), setup.region)}</b> ${esc(holiday.name)} (${wordFor(code, words).toLowerCase()})</li>`).join('')}</ul>`;
}
/** Every crew for one round of the cycle, on real dates. Empty when the pattern has no usual crews. The caption shows in print only, where the chart is a sheet of its own. */
export function renderCrews(setup: Setup): string {
  const rota = rotaOf(setup);
  if (!rota.crews.length) return '';
  const L = rota.cycle.length;
  const span = L >= 14 ? L : Math.ceil(14 / L) * L;
  const first = toDay(setup.date) - setup.position;
  const days = Array.from({ length: span }, (_, i) => first + i);
  const months: { name: string; days: number }[] = [];
  for (const day of days) {
    const date = new Date(day * DAY);
    const name = `${MONTHS[date.getUTCMonth()].slice(0, 3)} ${date.getUTCFullYear()}`;
    if (months.at(-1)?.name === name) months.at(-1)!.days++;
    else months.push({ name, days: 1 });
  }
  const row = (crew: Crew, c: number) => {
    return `<tr${c ? '' : ' class="ss-you"'}><th scope="row">${CREW_NAMES[c]}${c ? '' : ' (you)'}</th>${days.map((day) => {
      const code = crewCodeOn(rota, crew, setup, day);
      return `<td class="${CELL[code]}">${letterFor(code, rota.words)}</td>`;
    }).join('')}</tr>`;
  };
  const worked = WORK.filter((code) => rota.crews.some((crew) => (crew.cycle ?? rota.cycle).includes(code)));
  const key = [...worked.map((code) => `${letterFor(code, rota.words)}: ${shiftText(rota, code)}.`), ...(rota.cycle.includes('K') ? ['K: Kelly day, off.'] : [])].join(' ');
  return `<table class="ss-crew"><caption>${sheetTitle(setup)}: ${rota.label}. ${key}</caption><thead><tr><th scope="col" rowspan="2">Crew</th>${months.map((m) => `<th scope="colgroup" colspan="${m.days}">${m.name}</th>`).join('')}</tr><tr>${days.map((day) => `<th scope="col"${weekday(day) > 4 ? ' class="ss-we"' : ''}>${new Date(day * DAY).getUTCDate()}<span>${WEEKDAYS[weekday(day)].slice(0, 2)}</span></th>`).join('')}</tr></thead><tbody>${rota.crews.map(row).join('')}</tbody></table>`;
}
/** One round of a cycle as colored cells. */
export function renderStrip(cycle: string, words: Rota['words'] = {}): string {
  return `<span class="ss-strip" role="img" aria-label="${esc(describe(cycle, words))}">${[...cycle].map((c) => `<i class="${CELL[c]}"></i>`).join('')}</span>`;
}
/** A year at a glance: a column for each week, Monday at the top, the weekend in the two rows below the gap. */
export function renderYearStrip(setup: Setup): string {
  const rota = rotaOf(setup);
  const from = firstDay(setup.year);
  const to = firstDay(setup.year + 1);
  const monday = from - weekday(from);
  const paths: Record<string, string> = {};
  for (let day = from; day < to; day++) {
    const code = CELL[codeOn(rota.cycle, setup, day)];
    const y = weekday(day);
    paths[code] = `${paths[code] ?? ''}M${Math.floor((day - monday) / 7) * 5} ${y * 5 + (y > 4 ? 2 : 0)}h4v4h-4z`;
  }
  const width = (Math.floor((to - 1 - monday) / 7) + 1) * 5 - 1;
  const s = yearStats(setup);
  return `<svg class="ss-mini" viewBox="0 0 ${width} 36" role="img" aria-label="${esc(`${rota.name} in ${setup.year}: ${s.shifts} shifts, ${s.weekendsOff} of ${s.weekends} weekends off`)}">${Object.entries(paths).map(([c, d]) => `<path class="${c}" d="${d}"/>`).join('')}</svg>`;
}
/** Monday-to-Sunday weeks that start in the year, by their hours: [48, 26], [36, 26]. */
export function weekMix(setup: Setup): [hours: number, weeks: number][] {
  const rota = rotaOf(setup);
  const mix = new Map<number, number>();
  for (let monday = toDay(firstMonday(setup.year)); monday < firstDay(setup.year + 1); monday += 7) {
    let total = 0;
    for (let d = 0; d < 7; d++) total += rota.hoursOf(codeOn(rota.cycle, setup, monday + d));
    mix.set(total, (mix.get(total) ?? 0) + 1);
  }
  return [...mix].sort((a, b) => b[0] - a[0]);
}
