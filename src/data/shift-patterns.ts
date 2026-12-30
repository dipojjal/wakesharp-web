/**
 * The shift patterns behind /tools/shift-schedule: each cycle day by day, its
 * versions, its crews and its usual hours. The maker, every pattern page, the
 * tables and the link previews read this file, in the build and in the browser,
 * so it imports nothing. The words on each page are in shift-pages.ts.
 *
 * Codes: D day, S evening, N night, F 24 hours, d the 8-hour Friday of a 9/80,
 * K a Kelly day (a 24-hour shift given back as time off), O off. A day carries
 * the code of the shift that STARTS on it.
 *
 * A crew is where that crew stands in the cycle on the day crew A is on its
 * first day. A crew that never shares crew A's cycle (the night crews of a
 * fixed pattern) names its own.
 *
 * Cycles: Wikipedia, "Shift plan". DuPont and its crews also match Teambridge
 * and Soon; 2-2-3, Pitman, southern swing, continental and 4 on 4 off match Soon.
 * FDNY: New York City Administrative Code 15-112.
 */
export type ShiftCode = 'D' | 'S' | 'N' | 'F' | 'd' | 'K' | 'O';
export type ShiftGroup = '8' | '10' | '12' | '24';

export interface Crew { offset: number; cycle?: string }
export interface ShiftVariant {
  label: string;
  cycle: string;
  crews?: Crew[];
  /** One crew on every shift, every day of the cycle. Checked below. */
  full24x7?: boolean;
}
export interface ShiftPattern {
  slug: string;
  name: string;
  /** The filter it answers to in the hub's table. */
  group: ShiftGroup;
  /** Hours of each shift; one number covers every code. */
  hours: number | Partial<Record<ShiftCode, number>>;
  /** Shift lengths that belong to the pattern, so the maker does not offer to change them. */
  fixedHours?: boolean;
  start: Partial<Record<ShiftCode, string>>;
  /** What a shift is called, where it is not simply Day, Evening or Night. */
  words?: Partial<Record<ShiftCode, string>>;
  variants: ShiftVariant[];
  /** False: selectable in the maker and in the group tables, no page of its own. */
  hasPage: boolean;
}

/** The year the pages are built for. Titles, calendars and figures follow it. */
export const SCHEDULE_YEAR = 2027;
export const SCHEDULE_YEARS = [2026, 2027, 2028, 2029] as const;

const nights = (cycle: string) => cycle.replaceAll('D', 'N');
const at = (...offsets: number[]): Crew[] => offsets.map((offset) => ({ offset }));
/** Two crews on days and two on nights, each pair half a cycle apart. */
const fixedCrews = (days: string, apart: number, first: 'D' | 'N'): Crew[] => {
  const own = first === 'D' ? days : nights(days);
  const other = first === 'D' ? nights(days) : days;
  return [{ offset: 0 }, { offset: apart, cycle: own }, { offset: 0, cycle: other }, { offset: apart, cycle: other }];
};
const fixedPair = (days: string, apart: number, suffix = ''): ShiftVariant[] => [
  { label: `Days only${suffix}`, cycle: days, crews: fixedCrews(days, apart, 'D'), full24x7: true },
  { label: `Nights only${suffix}`, cycle: nights(days), crews: fixedCrews(days, apart, 'N'), full24x7: true },
];

const PANAMA_DAYS = 'DDOODDDOODDOOO';
const PITMAN_DAYS = 'DDOOODDOODDDOO';
const PANAMA = PANAMA_DAYS + nights(PANAMA_DAYS);
const TWELVE = { D: '07:00', N: '19:00' } as const;
const EIGHT = { D: '06:00', S: '14:00', N: '22:00' } as const;

export const SHIFT_PATTERNS: ShiftPattern[] = [
  {
    slug: 'dupont', name: 'DuPont', group: '12', hours: 12, start: TWELVE, hasPage: true,
    variants: [
      { label: 'Standard, nights first', cycle: 'NNNNOOODDDONNNOOODDDDOOOOOOO', crews: at(0, 7, 14, 21), full24x7: true },
      { label: 'Reversed, days first', cycle: 'DDDDOOONNNODDDOOONNNNOOOOOOO', crews: at(0, 7, 14, 21), full24x7: true },
    ],
  },
  {
    slug: '2-2-3', name: '2-2-3', group: '12', hours: 12, start: TWELVE, hasPage: true,
    variants: [
      { label: 'Swap at every break', cycle: 'DDOONNNOODDOOONNOODDDOONNOOO', crews: at(0, 7, 14, 21), full24x7: true },
      { label: 'Swap every 2 weeks', cycle: PANAMA, crews: at(0, 7, 14, 21), full24x7: true },
      ...fixedPair(PANAMA_DAYS, 7),
    ],
  },
  {
    slug: 'panama', name: 'Panama', group: '12', hours: 12, start: TWELVE, hasPage: true,
    variants: [
      { label: 'Swap every 2 weeks', cycle: PANAMA, crews: at(0, 7, 14, 21), full24x7: true },
      { label: 'Swap every 4 weeks', cycle: PANAMA_DAYS.repeat(2) + nights(PANAMA_DAYS).repeat(2), crews: at(0, 7, 28, 35), full24x7: true },
      ...fixedPair(PANAMA_DAYS, 7),
    ],
  },
  {
    slug: 'pitman', name: 'Pitman', group: '12', hours: 12, start: TWELVE, hasPage: true,
    variants: [...fixedPair(PITMAN_DAYS, 7, ', 2-3-2'), ...fixedPair(PANAMA_DAYS, 7, ', 2-2-3')],
  },
  {
    slug: '4-on-4-off', name: '4 on 4 off', group: '12', hours: 12, start: TWELVE, hasPage: true,
    variants: [
      ...fixedPair('DDDDOOOO', 4),
      { label: '4 days, 4 off, 4 nights, 4 off', cycle: 'DDDDOOOONNNNOOOO', crews: at(0, 4, 8, 12), full24x7: true },
      { label: '2 days, 2 nights, 4 off', cycle: 'DDNNOOOO', crews: at(0, 2, 4, 6), full24x7: true },
    ],
  },
  {
    slug: '3-on-3-off', name: '3 on 3 off', group: '12', hours: 12, start: TWELVE, hasPage: true,
    variants: [...fixedPair('DDDOOO', 3), { label: '3 days, 3 off, 3 nights, 3 off', cycle: 'DDDOOONNNOOO', crews: at(0, 3, 6, 9), full24x7: true }],
  },
  {
    slug: '2-on-2-off', name: '2 on 2 off', group: '12', hours: 12, start: TWELVE, hasPage: true,
    variants: [...fixedPair('DDOO', 2), { label: '2 days, 2 off, 2 nights, 2 off', cycle: 'DDOONNOO', crews: at(0, 2, 4, 6), full24x7: true }],
  },
  {
    slug: '7-on-7-off', name: '7 on 7 off', group: '12', hours: 12, start: TWELVE, hasPage: true,
    variants: [...fixedPair('DDDDDDDOOOOOOO', 7), { label: '7 days, 7 off, 7 nights, 7 off', cycle: 'DDDDDDDOOOOOOONNNNNNNOOOOOOO', crews: at(0, 7, 14, 21), full24x7: true }],
  },
  {
    slug: '14-on-14-off', name: '14 on 14 off', group: '12', hours: 12, start: TWELVE, hasPage: true,
    variants: [
      ...fixedPair('D'.repeat(14) + 'O'.repeat(14), 14),
      { label: '7 days then 7 nights, 14 off', cycle: 'D'.repeat(7) + 'N'.repeat(7) + 'O'.repeat(14), crews: at(0, 7, 14, 21), full24x7: true },
    ],
  },
  {
    slug: '3-12s', name: '3 12s', group: '12', hours: 12, start: TWELVE, hasPage: true,
    variants: [
      { label: 'Days, 3 in a row', cycle: 'DDDOOOO' },
      { label: 'Nights, 3 in a row', cycle: 'NNNOOOO' },
      { label: 'Days stacked, 6 on 8 off', cycle: 'DDDDDDOOOOOOOO' },
      { label: 'Nights stacked, 6 on 8 off', cycle: 'NNNNNNOOOOOOOO' },
    ],
  },
  {
    slug: '4-10', name: '4/10', group: '10', hours: 10, start: { D: '07:00', N: '21:00' }, hasPage: true,
    variants: [{ label: 'Days', cycle: 'DDDDOOO' }, { label: 'Nights', cycle: 'NNNNOOO' }],
  },
  {
    slug: '6-on-4-off', name: '6 on 4 off', group: '10', hours: 10, start: { D: '07:00', S: '14:00', N: '21:00' }, hasPage: true,
    words: { D: 'Early', S: 'Late' },
    variants: [{ label: '2 early, 2 late, 2 nights', cycle: 'DDSSNNOOOO', crews: at(0, 2, 4, 6, 8), full24x7: true }],
  },
  {
    slug: '9-80', name: '9/80', group: '10', hours: { D: 9, d: 8 }, fixedHours: true, start: { D: '07:00', d: '07:00' }, hasPage: true,
    variants: [{ label: 'Every other Friday off', cycle: 'DDDDdOODDDDOOO' }],
  },
  {
    slug: 'continental', name: 'Continental', group: '8', hours: 8, start: EIGHT, hasPage: true,
    variants: [{ label: '2-2-3 through three shifts', cycle: 'DDSSNNNOODDSSSNNOODDDSSNNOOO', crews: at(0, 7, 14, 21), full24x7: true }],
  },
  {
    slug: 'southern-swing', name: 'Southern swing', group: '8', hours: 8, start: EIGHT, hasPage: true,
    variants: [{ label: '7 days, 7 evenings, 7 nights', cycle: 'DDDDDDDOOSSSSSSSOONNNNNNNOOO', crews: at(0, 7, 14, 21), full24x7: true }],
  },
  {
    slug: 'swing-shift', name: 'Swing shift', group: '8', hours: 8, start: EIGHT, hasPage: true,
    variants: [
      { label: 'Rotating: days, evenings, nights', cycle: 'DDDDDOOSSSSSOONNNNNOO', crews: at(0, 7, 14) },
      { label: 'Evenings only', cycle: 'SSSSSOO' },
    ],
  },
  {
    slug: '2nd-3rd-shift', name: '2nd and 3rd shift', group: '8', hours: 8, start: EIGHT, hasPage: true,
    variants: [
      { label: '3rd shift (nights)', cycle: 'NNNNNOO', crews: [{ offset: 0 }, { offset: 0, cycle: 'DDDDDOO' }, { offset: 0, cycle: 'SSSSSOO' }] },
      { label: '2nd shift (evenings)', cycle: 'SSSSSOO', crews: [{ offset: 0 }, { offset: 0, cycle: 'NNNNNOO' }, { offset: 0, cycle: 'DDDDDOO' }] },
      { label: '1st shift (days)', cycle: 'DDDDDOO', crews: [{ offset: 0 }, { offset: 0, cycle: 'SSSSSOO' }, { offset: 0, cycle: 'NNNNNOO' }] },
    ],
  },
  {
    slug: '4-on-2-off', name: '4 on 2 off', group: '8', hours: 8, start: EIGHT, hasPage: true,
    variants: [
      { label: 'Days', cycle: 'DDDDOO', crews: at(0, 2, 4) },
      { label: 'Evenings', cycle: 'SSSSOO', crews: at(0, 2, 4) },
      { label: 'Nights', cycle: 'NNNNOO', crews: at(0, 2, 4) },
    ],
  },
  {
    slug: '5-on-3-off', name: '5 on 3 off', group: '8', hours: 8, start: EIGHT, hasPage: true,
    variants: [
      { label: 'Days', cycle: 'DDDDDOOO' },
      { label: 'Evenings', cycle: 'SSSSSOOO' },
      { label: 'Nights', cycle: 'NNNNNOOO' },
      { label: 'Rotating: days, evenings, nights', cycle: 'DDDDDOOOSSSSSOOONNNNNOOO' },
    ],
  },
  {
    slug: '6-on-3-off', name: '6 on 3 off', group: '8', hours: 8, start: EIGHT, hasPage: true,
    variants: [
      { label: 'Days', cycle: 'DDDDDDOOO', crews: at(0, 3, 6) },
      { label: '2 days, 2 evenings, 2 nights', cycle: 'DDSSNNOOO' },
      { label: 'Evenings', cycle: 'SSSSSSOOO', crews: at(0, 3, 6) },
      { label: 'Nights', cycle: 'NNNNNNOOO', crews: at(0, 3, 6) },
    ],
  },
  {
    slug: '24-48', name: '24/48', group: '24', hours: 24, start: { F: '07:00' }, hasPage: true,
    variants: [{ label: '24 on, 48 off', cycle: 'FOO', crews: at(0, 2, 1), full24x7: true }],
  },
  {
    slug: '48-96', name: '48/96', group: '24', hours: 24, start: { F: '07:00' }, hasPage: true,
    variants: [{ label: '48 on, 96 off', cycle: 'FFOOOO', crews: at(0, 4, 2), full24x7: true }],
  },
  {
    slug: 'kelly-day', name: 'Kelly day', group: '24', hours: 24, start: { F: '07:00' }, hasPage: true,
    // Kelly days are staggered inside a platoon, so the other two rows show the platoon's own 24/48.
    variants: [{ label: '24/48, every 7th shift off', cycle: 'FOOFOOFOOFOOFOOFOOKOO', crews: [{ offset: 0 }, { offset: 2, cycle: 'FOO' }, { offset: 1, cycle: 'FOO' }] }],
  },
  {
    slug: 'fdny', name: 'FDNY', group: '24', hours: { D: 9, N: 15 }, fixedHours: true, start: { D: '09:00', N: '18:00' }, hasPage: true,
    words: { D: 'Day tour', N: 'Night tour' },
    // The Code sets the tours and the rests, not which off day is the 25th. Here it follows the third pair of day tours.
    variants: [{ label: '25-day cycle', cycle: 'DDONNOOODDONNOOODDOONNOOO' }],
  },
  {
    slug: '24-72', name: '24/72', group: '24', hours: 24, start: { F: '07:00' }, hasPage: false,
    variants: [{ label: '24 on, 72 off', cycle: 'FOOO', crews: at(0, 3, 2, 1), full24x7: true }],
  },
  {
    slug: '24-48-24-96', name: '24/48/24/96', group: '24', hours: 24, start: { F: '07:00' }, hasPage: false,
    variants: [{ label: '24 on, 48 off, 24 on, 96 off', cycle: 'FOOFOOOO', crews: at(0, 6, 4, 2), full24x7: true }],
  },
  {
    slug: 'california-roll', name: 'California roll', group: '24', hours: 24, start: { F: '07:00' }, hasPage: false,
    variants: [{ label: '3 shifts in 5 days, 4 off', cycle: 'FOFOFOOOO', crews: at(0, 3, 6), full24x7: true }],
  },
];

export const patternBySlug = (slug: string): ShiftPattern | undefined => SHIFT_PATTERNS.find((p) => p.slug === slug);

/* ── Checked once at import, so a mistyped cycle stops the build ─────────── */
{
  const slugs = new Set<string>();
  for (const p of SHIFT_PATTERNS) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)) throw new Error(`Shift pattern "${p.slug}": not a slug.`);
    if (slugs.has(p.slug)) throw new Error(`Shift pattern "${p.slug}" is declared twice.`);
    slugs.add(p.slug);
    for (const v of p.variants) {
      const name = `Shift pattern "${p.slug}", ${v.label}`;
      if (!/^[DSNFdKO]+$/.test(v.cycle)) throw new Error(`${name}: unknown code in ${v.cycle}.`);
      const codes = new Set(v.cycle.replace(/[OK]/g, '')) as Set<ShiftCode>;
      for (const code of codes) {
        if (!p.start[code]) throw new Error(`${name}: no start time for ${code}.`);
        if (typeof p.hours !== 'number' && !p.hours[code]) throw new Error(`${name}: no hours for ${code}.`);
      }
      if (!v.full24x7) continue;
      const crews = v.crews ?? [];
      const all = new Set([...codes, ...crews.flatMap((c) => [...(c.cycle ?? '').replace(/[OK]/g, '')])]);
      for (let day = 0; day < v.cycle.length; day++) {
        const working = crews.map((c) => { const cycle = c.cycle ?? v.cycle; return cycle[(day + c.offset) % cycle.length]; }).filter((c) => c !== 'O');
        if (working.length !== all.size || new Set(working).size !== all.size) {
          throw new Error(`${name}: cycle day ${day + 1} has ${working.join(', ') || 'nobody'} at work, not one crew on each shift.`);
        }
      }
    }
  }
}
