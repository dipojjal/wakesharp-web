/**
 * The sleep schedule planner's arithmetic, calendar file and markup, with no
 * DOM and no Intl. The build prints the first plan with these functions and the
 * browser redraws it with the same ones, so both give the same text.
 *
 * A moment is minutes since 1970-01-01 on the visitor's own clock (day * 1440 +
 * minutes), so a bedtime after midnight keeps its right date.
 */
import { clockMinutes, sleepTime } from './calculators';
import { DAY, fold, icsText, mod, MONTHS, toIso, two, weekday, WEEKDAYS } from './calendar';

/** Minutes the alarm moves each morning, minutes to fall asleep, and minutes of warning before bed. */
const STEP = 15;
const LATENCY = 15;
const WIND_DOWN = 45;
/** Mornings listed after the new time is reached, when the date is further off. */
const HELD = 7;
/** Mornings on screen before the visitor asks for all of them, and the longest plan shown whole. */
const SHOWN = 7;
const SHOWN_WHOLE = 10;
export const FURTHEST = 365;
export const SLEEP_HOURS = [7, 7.5, 8, 8.5, 9, 9.5, 10];

export interface PlanInput {
  /** "HH:MM": when they get up now, and when they need to. */
  now: string;
  need: string;
  /** Hours of sleep a night. */
  sleep: number;
  /** Day numbers: the date it has to work by, and the plan's first morning. */
  by: number;
  start: number;
  /** Positions of the mornings that were missed; 0 is the first. */
  missed: number[];
}
export interface PlanRow {
  day: number;
  alarm: number;
  bed: number;
  missed: boolean;
  /** The alarm is at the new time. */
  held: boolean;
}
export interface Plan {
  input: PlanInput;
  rows: PlanRow[];
  status: 'done' | 'ontime' | 'late';
  /** Minutes to move: below zero is earlier. */
  gap: number;
  /** Position of the first morning at the new time. */
  arrival: number;
  /** The time they get up at on the date, and the days left over before it. */
  reach: number;
  spare: number;
  /** Mornings missed on the way. */
  repeats: number;
}

/** The first plan on the page: 8:30 AM to 7:00 AM by the seventh morning. */
export const example = (start: number): PlanInput => ({ now: '08:30', need: '07:00', sleep: 8, by: start + 6, start, missed: [] });

export const localDay = (now: Date): number => Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY;
/** Someone planning at 1 AM means the morning that is coming, not the one after. */
export const firstMorning = (now: Date): number => localDay(now) + (now.getHours() < 4 ? 0 : 1);

export function validInput(input: PlanInput): boolean {
  try {
    clockMinutes(input.now);
    clockMinutes(input.need);
  } catch { return false; }
  return SLEEP_HOURS.includes(input.sleep) && Number.isInteger(input.by) && input.by >= input.start && input.by <= input.start + FURTHEST;
}
export const inputError = (start: number): string => `Choose both times and a date from ${dateLabel(start)} on, within a year.`;

export function buildPlan(input: PlanInput): Plan {
  const now = clockMinutes(input.now);
  // The shorter way round the clock; exactly twelve hours goes earlier.
  const gap = mod(clockMinutes(input.need) - now + 720, 1440) - 720;
  const rows: PlanRow[] = [];
  let moved = 0, arrival = -1, reach = now;
  for (let i = 0; ; i++) {
    const target = Math.abs(gap - moved) <= STEP ? gap : moved + Math.sign(gap) * STEP;
    const alarm = (input.start + i) * 1440 + now + target;
    const day = Math.floor(alarm / 1440);
    const missed = input.missed.includes(i);
    rows.push({ day, alarm, bed: day * 1440 + sleepTime(mod(alarm, 1440), input.sleep, LATENCY, 'bedtime'), missed, held: target === gap });
    // A missed morning does not move the clock, so the next one repeats its alarm.
    if (!missed) moved = target;
    if (arrival < 0 && !missed && moved === gap) arrival = i;
    if (day <= input.by) reach = now + moved;
    if (arrival >= 0 && (day >= input.by || i - arrival >= HELD)) break;
  }
  const spare = input.by - rows[arrival].day;
  return { input, rows, status: gap === 0 ? 'done' : spare >= 0 ? 'ontime' : 'late', gap, arrival, reach, spare, repeats: rows.slice(0, arrival).filter((r) => r.missed).length };
}

/* ── Text ──────────────────────────────────────────────────────────────── */
/** "8:15 AM" */
export function timeLabel(moment: number): string {
  const m = mod(moment, 1440);
  const h = Math.floor(m / 60);
  return `${h % 12 || 12}:${two(m % 60)} ${h < 12 ? 'AM' : 'PM'}`;
}
/** "Fri, Jan 1" */
export function dateLabel(day: number): string {
  const date = new Date(day * DAY);
  return `${WEEKDAYS[weekday(day)].slice(0, 3)}, ${MONTHS[date.getUTCMonth()].slice(0, 3)} ${date.getUTCDate()}`;
}
const count = (n: number): string => `${n} ${n === 1 ? 'morning' : 'mornings'}`;

/** "6 mornings of 15 minutes and one of 10" */
function effort({ gap, repeats }: Plan): string {
  const full = Math.floor(Math.abs(gap) / STEP);
  const rest = Math.abs(gap) % STEP;
  const steps = !full ? `1 morning of ${rest} minutes` : `${count(full)} of ${STEP} minutes${rest ? ` and one of ${rest}` : ''}`;
  return steps + (repeats ? `, ${repeats} repeated` : '');
}
export function leadText({ gap }: Plan): string {
  const way = gap > 0 ? 'later' : 'earlier';
  return `Get up ${STEP} minutes ${way} each day, and go to bed ${STEP} minutes ${way} to match.`;
}
export const sheetTitle = ({ input }: Plan): string => `Sleep schedule: ${timeLabel(clockMinutes(input.now))} to ${timeLabel(clockMinutes(input.need))}`;

/** The answer in words. A static page cannot know the date, so there days are "Day 1" to "Day 7". */
export function verdict(plan: Plan, dated: boolean, today = plan.input.start): { ok: boolean; headline: string; about: string; tooSoon: boolean } {
  const { input, rows, arrival, status, spare } = plan;
  const need = timeLabel(clockMinutes(input.need));
  const on = (day: number) => (dated ? dateLabel(day) : `Day ${day - input.start + 1}`);
  const arrives = on(rows[arrival].day);
  if (status === 'done') return { ok: true, headline: `You already get up at ${need}.`, about: 'Keep that alarm every day, weekends included.', tooSoon: false };
  if (status === 'ontime') return { ok: true, headline: `You get up at ${need} from ${arrives}.`, about: `${effort(plan)}, ${spare ? `${spare} to spare before` : 'in time for'} ${on(input.by)}.`, tooSoon: false };
  // The date has gone by and the plan is still running: only the arrival matters now.
  if (dated && today > input.by) return { ok: false, headline: `You get up at ${need} from ${arrives}.`, about: `${effort(plan)}.`, tooSoon: false };
  return { ok: false, headline: `${on(input.by)} is too soon for ${need}.`, about: `By then you can reach ${timeLabel(plan.reach)}. At ${STEP} minutes a day you get to ${need} on ${arrives}.`, tooSoon: true };
}

/* ── Markup ────────────────────────────────────────────────────────────── */
/** The heading in the article that the "too soon" answer links to. */
const TOO_SOON = '#if-your-date-is-too-soon-or-the-gap-is-over-two-hours';

export function renderVerdict(plan: Plan, dated: boolean, today?: number): string {
  const v = verdict(plan, dated, today);
  const mark = v.ok ? '<path d="m7 12.5 3.4 3.4L17 9"/>' : '<path d="M12 6.8v6.4"/><path d="M12 17v.1"/>';
  return `<div class="sp-verdict ${v.ok ? 'sp-ok' : 'sp-late'}"><svg class="sp-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/>${mark}</svg><div><p class="sp-headline">${v.headline}</p><p class="sp-about">${v.about}${v.tooSoon ? ` <a href="${TOO_SOON}">If the date cannot move</a>` : ''}</p></div></div>`;
}

/** Seven mornings are on screen, from yesterday's so that it can still be marked as missed. The rest wait for "Show all" or for print. */
export function hiddenRows(plan: Plan, today: number): Set<number> {
  if (plan.rows.length <= SHOWN_WHOLE) return new Set();
  const at = plan.rows.findIndex((r) => r.day >= today - 1);
  const from = Math.max(0, Math.min(at < 0 ? plan.rows.length : at, plan.rows.length - SHOWN));
  return new Set(plan.rows.flatMap((_, i) => (i < from || i >= from + SHOWN ? [i] : [])));
}
export function renderRows(plan: Plan, dated: boolean, today: number): string {
  const hidden = hiddenRows(plan, today);
  return plan.rows
    .map((row, i) => {
      const now = dated && row.day === today;
      const goal = row.day === plan.input.by;
      const name = `Day ${i + 1}`;
      const classes = [now && 'sp-today', goal && 'sp-goal', row.held && 'sp-held', row.missed && 'sp-missed', hidden.has(i) && 'sp-more'].filter(Boolean).join(' ');
      return (
        `<tr${classes ? ` class="${classes}"` : ''}><th scope="row"><b>${name}${now ? ', today' : goal ? ', your date' : ''}</b><span>${dated ? dateLabel(row.day) : '&nbsp;'}</span></th>` +
        `<td>${timeLabel(row.bed)}</td><td class="sp-alarm">${timeLabel(row.alarm)}</td>` +
        `<td><label><input type="checkbox" name="missed" value="${i}"${row.missed ? ' checked' : ''}><span class="sr-only">Missed ${dated ? dateLabel(row.day) : name}</span></label><i class="sp-box" aria-hidden="true"></i></td></tr>`
      );
    })
    .join('');
}

/* ── Calendar file ─────────────────────────────────────────────────────── */
/** A bedtime and a get-up time for every morning from today on, in floating local time: 7 AM stays 7 AM when the clocks change. */
export function toIcs(plan: Plan, now: Date, today: number): string {
  const { input, rows } = plan;
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  const at = (moment: number) => {
    const m = mod(moment, 1440);
    return `${toIso(Math.floor(moment / 1440)).replaceAll('-', '')}T${two(Math.floor(m / 60))}${two(m % 60)}00`;
  };
  const event = (i: number, kind: 'bed' | 'up', from: number, summary: string, extra: string[] = []) => [
    'BEGIN:VEVENT',
    `UID:sleep-plan-${toIso(input.start)}-${i + 1}-${kind}@wakesharp.app`,
    `SEQUENCE:${input.missed.length}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${at(from)}`,
    `DTEND:${at(from + 15)}`,
    `SUMMARY:${icsText(summary)}`,
    'TRANSP:TRANSPARENT',
    ...extra,
    'END:VEVENT',
  ];
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WakeSharp//Sleep Schedule Planner//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${icsText(sheetTitle(plan))}`];
  rows.forEach((row, i) => {
    if (row.day < today) return;
    lines.push(
      ...event(i, 'bed', row.bed, `Bed. Alarm set for ${timeLabel(row.alarm)}`, ['BEGIN:VALARM', 'ACTION:DISPLAY', `TRIGGER:-PT${WIND_DOWN}M`, 'DESCRIPTION:Start winding down', 'END:VALARM']),
      ...event(i, 'up', row.alarm, 'Get up'),
    );
  });
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
