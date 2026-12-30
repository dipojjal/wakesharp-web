/**
 * The words on the shift schedule pages. Build only: the browser never loads
 * this file. Every figure is computed from the cycles in shift-patterns.ts for
 * SCHEDULE_YEAR, with the cycle starting on the year's first Monday, so moving
 * that year forward moves the numbers too. HTML strings, set as they are.
 */
import { holidaysFor } from './holidays';
import { patternBySlug, SCHEDULE_YEAR as Y, SHIFT_PATTERNS } from './shift-patterns';
import {
  codeOn, dateLabel, defaultSetup, describe, esc, firstMonday, hoursOver, num, plural, renderStrip, rotaOf, roundText, toDay, toIso, TOOL_PATH, WEEKDAYS,
  weekday, weekHours, weekMix, windowHours, yearStats, type Setup,
} from '../lib/tools/shift-schedule';

export interface Section { h2: string; html: string }
export interface ShiftPage {
  title: string;
  h1: string;
  description: string;
  /** The sentence under the H1. */
  lede: string;
  sections: Section[];
  faq?: { q: string; a: string }[];
  /** Pattern pages worth opening next, by slug. */
  related: string[];
  /** The line in the app block that says how to enter this pattern. */
  app: string;
}

/* ── Sources ───────────────────────────────────────────────────────────── */
const cite = (href: string, text: string) => `<a href="${href}" rel="noreferrer">${text}</a>`;
const wiki = (text = 'Wikipedia') => cite('https://en.wikipedia.org/wiki/Shift_plan', text);
const FLSA = 'https://www.law.cornell.edu/uscode/text/29/207';
const FIRE = 'https://www.law.cornell.edu/cfr/text/29/553.230';
const NYC = 'https://nycadmincode.readthedocs.io/t15/c01/';
const SOON_DUPONT = 'https://soon.works/shift-patterns/dupont';

/* ── Figures and small pieces of markup ────────────────────────────────── */
const fig = (slug: string, version = 0) => yearStats(defaultSetup(slug, version));
const weekendsOff = (slug: string, version = 0) => { const s = fig(slug, version); return `${s.weekendsOff} of ${s.weekends}`; };
const nameOf = (slug: string) => patternBySlug(slug)!.name;
const to = (slug: string, text = nameOf(slug)) => `<a href="${TOOL_PATH}/${slug}">${text}</a>`;
const p = (...text: string[]) => text.map((t) => `<p>${t}</p>`).join('');
const list = (...items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
/** Loads a pattern into the calendar at the top; shown once the calendar can take it. */
const load = (slug: string, version: number, text: string) => `<button type="button" class="ss-load" data-needs-tool hidden data-load-pattern="${slug}" data-load-version="${version}">${text}</button>`;
const own = (pattern: string, text = pattern, hours?: number) => `<button type="button" class="ss-load" data-needs-tool hidden data-load-own="${esc(pattern)}"${hours ? ` data-load-hours="${hours}"` : ''}>${text}</button>`;
/** Cycles drawn day by day, each under its name. */
const strips = (...items: [text: string, cycle: string, words?: Parameters<typeof renderStrip>[1]][]) => `<ul class="ss-lines">${items.map(([text, cycle, words]) => `<li>${text}${renderStrip(cycle, words)}</li>`).join('')}</ul>`;
const versions = (slug: string) => { const pattern = patternBySlug(slug)!; return strips(...pattern.variants.map((v): [string, string, typeof pattern.words] => [`<b>${v.label}</b>`, v.cycle, pattern.words])); };
const table = (caption: string, head: string[], rows: string[][]) => `<table class="ss-table${head.length > 3 ? ' ss-cards' : ''}"><caption class="sr-only">${caption}</caption><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([first, ...cells]) => `<tr><th scope="row">${first}</th>${cells.map((c, i) => `<td data-label="${esc(head[i + 1])}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

/** Each day the cycle can start on, and the weekly hours it gives. */
function byStartDay(slug: string, version = 0, first = 'First shift falls on a'): string {
  const rota = rotaOf(defaultSetup(slug, version));
  const monday = toDay(firstMonday(Y));
  const n = weekHours(rota, monday).length;
  return table(`${rota.name}: hours in each week by start day`, [first, 'Hours in each week', `Hours over 40 in ${n} weeks`], WEEKDAYS.map((day, i) => {
    const weeks = weekHours(rota, monday + i);
    return [day, weeks.map(num).join(', '), plural(hoursOver(weeks), 'hour')];
  }));
}
/** A pattern's longest run of nights. One that keeps people on a shift answers for its night version too. */
function nightRun(slug: string, version: number): string {
  const here = fig(slug, version).nightsInRow;
  const { variants } = patternBySlug(slug)!;
  const { cycle } = variants[version];
  const nights = variants.findIndex((v) => v.cycle === cycle.replaceAll('D', 'N'));
  return here ? num(here) : nights >= 0 ? `None on days, ${num(fig(slug, nights).nightsInRow)} on nights` : 'None';
}
/** Patterns against each other on what a person feels: nights, breaks, weekends, the week's hours. */
function against(caption: string, ...rows: [slug: string, version: number, text?: string][]): string {
  const nights = rows.some(([slug]) => patternBySlug(slug)!.group !== '24');
  return table(caption, ['Pattern', 'One round', ...(nights ? ['Nights in a row'] : []), 'Longest break', `Weekends off in ${Y}`, 'Hours, week by week'], rows.map(([slug, version, text], i) => {
    const s = fig(slug, version);
    const { cycle } = patternBySlug(slug)!.variants[version];
    const weeks = s.weeks.length <= 4 ? s.weeks.map(num).join(', ') : `${num(Math.min(...s.weeks))} to ${num(s.heaviest)}`;
    const round = roundText(cycle, patternBySlug(slug)!.words);
    return [i && patternBySlug(slug)!.hasPage ? to(slug, text) : text ?? nameOf(slug), round, ...(nights ? [nightRun(slug, version)] : []), plural(s.longestOff, 'day'), `${s.weekendsOff} of ${s.weekends}`, weeks];
  }));
}
/** The first weekends of the year until they repeat. */
function weekendsTable(slug: string): string {
  const setup = defaultSetup(slug);
  const { cycle } = rotaOf(setup);
  const monday = toDay(setup.date);
  const say = (day: number) => (codeOn(cycle, setup, day) === 'O' ? 'Off' : '<mark>Work</mark>');
  return table(`${nameOf(slug)}: weekends until they repeat`, ['Weekend of', 'Saturday', 'Sunday'], fig(slug).weeks.map((_, w) => [dateLabel(monday + w * 7 + 5), say(monday + w * 7 + 5), say(monday + w * 7 + 6)]));
}
/** The federal holidays each half of a two-sided rota works. */
function holidaySides(slug: string, apart: number): string {
  const side = (position: number) => yearStats({ ...defaultSetup(slug), position }).worked.map((w) => `${esc(w.holiday.name)} (${dateLabel(toDay(w.holiday.date))})`).join(', ');
  const monday = dateLabel(toDay(firstMonday(Y)));
  return table(`${nameOf(slug)}: holidays worked by each side`, ['If you are', `US holidays you work in ${Y}`], [[`Starting work on ${monday}`, side(0)], [`Starting time off on ${monday}`, side(apart)]]);
}
/** What the same days give at other shift lengths. */
function byLength(slug: string, lengths: number[]): string {
  return table(`${nameOf(slug)}: weekly hours by shift length`, ['Shift length', 'Average week', `Hours in ${Y}`], lengths.map((hours) => { const s = yearStats({ ...defaultSetup(slug), hours }); return [`${num(hours)} hours`, `${num(s.average)} hours`, num(s.hours)]; }));
}
/** Overtime thresholds for public fire departments (29 CFR 553.230), against what the rota adds up to. */
const FIRE_LIMIT: Record<number, number> = { 28: 212, 27: 204, 25: 189, 21: 159, 14: 106, 7: 53 };
function fireLimits(...rows: [slug: string, days: number][]): string {
  return table('Hours worked against the federal overtime threshold for public fire departments', ['Schedule', 'Work period', 'Hours you work', 'Overtime starts after'], rows.map(([slug, days]) => [nameOf(slug), plural(days, 'day'), windowHours(rotaOf(defaultSetup(slug)), days).map(num).join(' or '), `${FIRE_LIMIT[days]} hours`]));
}
const flsa = (text = 'federal law') => cite(FLSA, text);
const mix = (slug: string, version = 0) => weekMix(defaultSetup(slug, version)).map(([hours, n]) => `${plural(n, 'week')} of ${num(hours)} hours`).join(', ').replace(/, (?=[^,]*$)/, ' and ');
/** Fridays off on a 9/80, in the group that gets the second Friday of the first cycle. */
function fridaysOff(): string[] {
  const setup: Setup = defaultSetup('9-80');
  const { cycle } = rotaOf(setup);
  const days: string[] = [];
  for (let day = toDay(`${Y}-01-01`); toIso(day) < `${Y + 1}-01-01`; day++) if (weekday(day) === 4 && codeOn(cycle, setup, day) === 'O') days.push(dateLabel(day).replace('Fri, ', ''));
  return days;
}
const holidaysOnFridays = () => holidaysFor('us', Y).filter((h) => weekday(toDay(h.date)) === 4).map((h) => `${esc(h.name)} (${dateLabel(toDay(h.date))})`);
const appLine = (slug: string, version = 0) => `For this pattern, add the phases in this order: ${describe(patternBySlug(slug)!.variants[version].cycle, patternBySlug(slug)!.words)}. Then set the start to your first day.`;

const dupont = fig('dupont');
const fourOn = fig('4-on-4-off');

export const SHIFT_PAGES: Record<string, ShiftPage> = {
  dupont: {
    title: `DuPont Schedule ${Y}: Free Calendar and Crew Chart`,
    h1: `DuPont Schedule ${Y}`,
    description: `Make your DuPont schedule for ${Y} from any date you know. See all four crews, weekly hours, weekends off and holidays worked, then print or export it.`,
    lede: `The DuPont schedule repeats every 28 days in 12-hour shifts: 4 nights, 3 off, 3 days, 1 off, 3 nights, 3 off, 4 days, 7 off. Set one date you know and the whole year follows.`,
    sections: [
      {
        h2: 'How the DuPont schedule works',
        html: p('Four crews follow the same 28 days, each a week ahead of the one before. On any date one crew is on days, one is on nights and two are off. The crew chart under the calendar shows all four on real dates.')
          + versions('dupont')
          + p(`The reversed order works the same shifts starting on days, and ${cite(SOON_DUPONT, 'Soon describes it')} as a common variation. If your plant runs it, choose it under Version.`),
      },
      {
        h2: 'DuPont hours and overtime, week by week',
        html: p('The average is 42 hours a week, but no week has 42 hours in it. What each payroll week holds depends on the weekday your first night falls on. This table counts Monday to Sunday, with a night shift on the day it starts.')
          + byStartDay('dupont', 0, 'First night falls on a')
          + p(`In the US, ${flsa()} sets time and a half past 40 hours in a workweek for most hourly workers, so the same shifts can hold anywhere from 16 to 48 overtime hours every four weeks. That is why, as ${wiki()} notes, many US companies start the cycle on a Friday night: the weeks become 36 and 48 hours.`, 'Your employer decides which day the workweek starts. If it is not Monday, the split moves, so check the first full month against your pay stub.'),
      },
      {
        h2: 'What is hard about it, and what people like',
        html: list(
          `<b>Four 12-hour nights in a row.</b> ${cite(SOON_DUPONT, 'Soon’s guide')} calls this “a serious fatigue risk that needs active management.”`,
          '<b>A 72-hour week.</b> Start on a Monday and the second week is three days, one day off and three nights.',
          '<b>One day off between days and nights.</b> You finish the third day shift at 7 pm and start nights 48 hours later.',
          `<b>Seven days off in a row, every 28 days.</b> That is 13 free weeks a year before you touch your vacation.`,
          `<b>Half your weekends.</b> The calendar above has ${dupont.weekendsOff} of ${dupont.weekends} free in ${Y}.`,
        ),
      },
      {
        h2: 'DuPont vs Pitman, Panama and southern swing',
        html: p('All four average 42 hours with four crews. They differ in how long you stay on nights and how the time off is packed.')
          + against('DuPont against three other four-crew schedules', ['dupont', 0], ['pitman', 0], ['panama', 0], ['southern-swing', 0])
          + p('DuPont gives the longest break and the shortest gap between days and nights. Pitman and Panama never go past three shifts in a row. Southern swing keeps shifts to 8 hours and pays for it with seven in a row.'),
      },
    ],
    faq: [
      { q: 'How many crews does a DuPont schedule need?', a: 'Four. Each works 14 shifts in 28 days, which covers a day and a night shift on every date.' },
      { q: 'How many hours a week is a DuPont schedule?', a: `42 on average: 168 hours in four weeks. In ${Y} the calendar above comes to ${num(dupont.shifts)} shifts and ${num(dupont.hours)} hours before vacation.` },
      { q: 'Does a DuPont schedule have overtime built in?', a: 'Yes, where overtime starts after 40 hours a week. How much depends on the start day: 16 hours in four weeks with a Thursday or Friday start, 48 with a Monday start.' },
      { q: 'Why is it called the DuPont schedule?', a: `After the company. ${cite(SOON_DUPONT, 'Soon’s guide')} says DuPont introduced it in the 1950s.` },
      { q: 'Is the DuPont schedule healthy?', a: 'It asks a lot of your sleep: seven nights in each round, in runs of four and three, with days in between. The week off helps you recover, but it does not shorten the runs. Knowing the change dates early lets you plan sleep around them. If you stay exhausted, talk to a doctor.' },
      { q: 'Can I get it in Excel?', a: 'Yes. Press Spreadsheet (.csv) and open the file in Excel, Numbers or Google Sheets. It has one row for each day of the year with your shift, its start and end, the hours and any holiday, then a column for each crew, Crew A to Crew D. Crew A is yours.' },
    ],
    related: ['pitman', 'panama', 'southern-swing', '4-on-4-off'],
    app: appLine('dupont'),
  },

  '2-2-3': {
    title: `2-2-3 Work Schedule ${Y}: Calendar and Crew Chart`,
    h1: `2-2-3 Work Schedule ${Y}`,
    description: `See a 2-2-3 work schedule for all of ${Y}: 12-hour shifts, never more than three in a row, every other weekend off. Set your start date, print it or export it.`,
    lede: 'Two on, two off, three on, then the reverse: 12-hour shifts, never more than three in a row, and every other Friday to Sunday off. This page opens on the version that changes between days and nights after every break.',
    sections: [
      {
        h2: '2-2-3, Panama and Pitman: what is the difference?',
        html: p('All three use the same rhythm of days on and days off, and plenty of workplaces use the names for the same rota. What usually separates them is when a crew moves between days and nights. Each page here opens on a different answer.')
          + against('2-2-3, Panama and Pitman as these pages open', ['2-2-3', 0, '2-2-3, swap at every break'], ['panama', 0, 'Panama, swap every 2 weeks'], ['pitman', 0, 'Pitman, no swap'])
          + p('Go by your roster rather than the name. If you keep the same shift all year, choose Days only or Nights only under Version.'),
      },
      {
        h2: 'Every other weekend, as a three-day break',
        html: p(`Counted from a Monday, week one has five shifts, including Friday, Saturday and Sunday. Week two has two shifts and a free Friday to Sunday. That makes ${weekendsOff('2-2-3')} weekends off in ${Y}.`, `It also makes the weeks uneven: ${fig('2-2-3').weeks.slice(0, 2).map(num).join(' hours, then ')}. The average is 42.`)
          + `<p>${load('2-2-3', 1, 'Swap every 2 weeks')}${load('2-2-3', 2, 'Days only')}${load('2-2-3', 3, 'Nights only')}</p>`,
      },
      {
        h2: 'What a swap at every break feels like',
        html: strips(['<b>28 days, one crew</b>', patternBySlug('2-2-3')!.variants[0].cycle])
          + p(`You change between days and nights six times in 28 days, with two or three days off before each change. ${wiki()} describes firefighters working this way. The upside is that no run of nights is longer than three. The cost is that your body never gets a settled week, so the breaks do double duty: rest and changing your sleep hours.`),
      },
    ],
    faq: [
      { q: 'Is 2-2-3 the same as 2-3-2?', a: 'They are the same 14 days read from a different starting point. The start day changes which shifts share a payroll week, and so the overtime.' },
      { q: 'How many hours a week is a 2-2-3 schedule?', a: '42 on average with 12-hour shifts, or 84 in two weeks. If your meal break is unpaid, set Hours in a shift to 11.5 and the average drops to 40.3.' },
      { q: 'How many crews does it take?', a: 'Four for round-the-clock cover. The crew chart under the calendar shows one on days and one on nights on every date.' },
    ],
    related: ['panama', 'pitman', 'dupont', '2-on-2-off'],
    app: appLine('2-2-3'),
  },

  panama: {
    title: `Panama Schedule ${Y}: Days, Nights and Weekends Off`,
    h1: `Panama Schedule ${Y}`,
    description: `A Panama schedule for ${Y} that swaps days and nights every two weeks, every four, or not at all. Set a day you know to see your year, hours and weekends off.`,
    lede: 'The Panama schedule shares its days on and off with the 2-2-3 and the Pitman: 2 on, 2 off, 3 on, 2 off, 2 on, 3 off, in 12-hour shifts. How long you stay on days or nights is your employer’s choice, from two weeks to six months. This calendar opens on two weeks.',
    sections: [
      {
        h2: 'When do you swap between days and nights?',
        html: p(`There is no single Panama answer. ${wiki()} says crews most often spend six months on nights and six on days. Other workplaces swap every two or four weeks. Pick the one your roster uses.`)
          + versions('panama')
          + `<p>${load('panama', 1, 'Swap every 4 weeks')}${load('panama', 2, 'Days only')}${load('panama', 3, 'Nights only')}</p>`
          + p('If you swap twice a year, load Days only or Nights only, print it, then make a second one from the date you change.'),
      },
      {
        h2: 'A 60-hour week, then a 24-hour one',
        html: p(`With the first shift on a Monday, the first week holds five shifts and the second holds two. Over ${Y} that is ${mix('panama')}. Overtime past 40 hours a week lands entirely in the long week: 20 hours every two weeks.`, `Start the same 14 days on another weekday and the split changes.`)
          + byStartDay('panama', 2)
          + p(`The hours do not change if you swap to nights, because each shift counts on the day it starts. The 40-hour line is from ${flsa()}; your employer sets the day the workweek begins.`),
      },
      {
        h2: 'What is the difference between Panama and 2-2-3?',
        html: p(`Often nothing but the name. On this site the ${to('2-2-3')} page opens on a crew that changes shift after every break, Panama on a crew that stays put for two weeks, and ${to('pitman')} on crews that never change. The days you work are the same, so the ${weekendsOff('panama')} weekends off are too.`),
      },
    ],
    faq: [
      { q: 'How many people does a Panama schedule need?', a: 'Four crews of equal size. Two share the day shift and two share the night shift, so each date has one crew on each.' },
      { q: 'How many days off do you get?', a: `Seven in every 14. The calendar above has ${num(fig('panama').shifts)} shifts in ${Y}, which leaves ${365 - fig('panama').shifts} days off before vacation.` },
    ],
    related: ['2-2-3', 'pitman', 'dupont', '4-on-4-off'],
    app: appLine('panama'),
  },

  pitman: {
    title: `Pitman Schedule ${Y}: 2-3-2 and 2-2-3 Shift Calendar`,
    h1: `Pitman Schedule ${Y}`,
    description: `A Pitman schedule for ${Y} on fixed days or fixed nights, counted 2-3-2 or 2-2-3. Check weekly hours, weekends off and holidays, then print or export it.`,
    lede: 'The Pitman schedule runs on the same 14 days as the 2-2-3 and the Panama. The difference is that a crew stays on days, or on nights. This calendar opens on fixed days counted 2-3-2, which keeps the two weeks at 48 and 36 hours.',
    sections: [
      {
        h2: '2-3-2 or 2-2-3: same days, different paycheck',
        html: p('Both names describe one 14-day loop. The only question is where the workweek cuts it.')
          + strips(['<b>2-3-2, first shift on Monday:</b> 48 hours, then 36', patternBySlug('pitman')!.variants[0].cycle], ['<b>2-2-3, first shift on Monday:</b> 60 hours, then 24', patternBySlug('pitman')!.variants[2].cycle])
          + p(`Past 40 hours a week, 2-3-2 has ${hoursOver(fig('pitman').weeks)} overtime hours in two weeks and 2-2-3 has ${hoursOver(fig('pitman', 2).weeks)}, for the same 84 hours worked. The 40-hour rule is in ${flsa()}.`)
          + `<p>${load('pitman', 0, '2-3-2 days')}${load('pitman', 1, '2-3-2 nights')}${load('pitman', 2, '2-2-3 days')}${load('pitman', 3, '2-2-3 nights')}</p>`,
      },
      {
        h2: 'Fixed days, fixed nights',
        html: p('Two crews share the days and two share the nights, and nobody crosses over. Your sleep hours can stay the same all year, days off included, if you keep them there. The other side is that the night crews carry every night.', `Some employers rotate a Pitman anyway. If yours does, open the ${to('panama')} for a swap every two or four weeks, or the ${to('2-2-3')} for one after every break.`),
      },
      {
        h2: 'Who works it',
        html: p(`${wiki()} lists the seven-day fortnight, 2-3-2, in broadcast television, law enforcement, nursing and clinical laboratories in the US. Those are jobs that run through the night and the weekend. The pattern gives everyone ${weekendsOff('pitman')} weekends off without anybody working more than three shifts in a row.`),
      },
    ],
    related: ['2-2-3', 'panama', 'dupont', '3-12s'],
    app: appLine('pitman'),
  },

  '4-on-4-off': {
    title: `4 On 4 Off Shift Pattern ${Y}: Make Your Calendar`,
    h1: `4 On 4 Off Shift Pattern ${Y}`,
    description: `Make a 4 on 4 off shift calendar for ${Y} on days, nights or both. See your weekends off, weekly hours and bank holidays worked, then print or share it.`,
    lede: 'Four 12-hour shifts, then four days off, all year. Because the pattern is eight days long, every round starts one weekday later than the last, and the calendar is the easiest way to see where that leaves your weekends.',
    sections: [
      {
        h2: 'Four ways to work 4 on 4 off',
        html: versions('4-on-4-off')
          + `<p>${load('4-on-4-off', 1, 'Nights only')}${load('4-on-4-off', 2, '4 days, 4 off, 4 nights, 4 off')}${load('4-on-4-off', 3, '2 days, 2 nights, 4 off')}</p>`
          + p(`${wiki()} places it mainly in the UK and parts of the US, and says most people stay on one shift. The two days, two nights version, also written 2-2-4, is used by HM Coastguard and some ambulance services. Fire services such as the London Fire Brigade use a similar pattern with nights longer than days.`),
      },
      {
        h2: 'Why your weekends drift',
        html: p(`Eight days is a week plus one. If this round starts on Monday, the next starts on Tuesday, and after eight weeks you are back where you began. In those eight weeks you get three full weekends off in a row and part of two more.`)
          + weekendsTable('4-on-4-off')
          + p(`Over ${Y} that comes to ${fourOn.weekendsOff} of ${fourOn.weekends} full weekends, fewer than the ${fig('2-2-3').weekendsOff} on a ${to('2-2-3')}, in return for a longer break every time.`),
      },
      {
        h2: 'Hours a week, and what an unpaid break does to them',
        html: p('Twelve hours at work gives a 42-hour average. If an hour of that is unpaid, your paid week is 38.5. Set your own figure under Times, year and holidays and the numbers in the calendar follow.')
          + byLength('4-on-4-off', [10, 11, 11.5, 12]),
      },
    ],
    faq: [
      { q: 'How many days a year do you work on 4 on 4 off?', a: `${fourOn.shifts} in ${Y} with the start date shown, or half the year. Vacation and holidays come off that.` },
      { q: 'Can I show UK bank holidays?', a: 'Yes. Open Times, year and holidays and choose England and Wales, Scotland or Northern Ireland. The ones you work are listed under the calendar.' },
      { q: 'How many teams does it need?', a: 'Four for 24-hour cover: two on days and two on nights, or four that rotate through both.' },
    ],
    related: ['3-on-3-off', '2-on-2-off', '6-on-4-off', 'dupont'],
    app: '4 on / 4 off and 2 days / 2 nights / 4 off are already in the list, so you only set the start date and the alarm times.',
  },

  '3-on-3-off': {
    title: `3 On 3 Off Schedule ${Y}: 12-Hour Shift Calendar`,
    h1: `3 On 3 Off Schedule ${Y}`,
    description: `Fill in a 3 on 3 off schedule for ${Y} from one date you know. Days, nights or alternating, with weekly hours, weekends off and holidays worked, ready to print.`,
    lede: 'Three 12-hour shifts, three days off, on a loop of six days. No run is long and no break is short, but six days never line up with a seven-day week.',
    sections: [
      {
        h2: 'Six weeks until your weekends repeat',
        html: p('Each week starts one step further into the pattern. After six weeks, or seven rounds, it comes back to the same weekday. This is what a Monday start looks like.')
          + weekendsTable('3-on-3-off')
          + p(`Two of the six weekends are completely free, which adds up to ${weekendsOff('3-on-3-off')} in ${Y}. Swap your start date by a day to see which holidays move.`),
      },
      {
        h2: '3 on 3 off against 2 on 2 off and 4 on 4 off',
        html: p('The hours are identical: half the days, 42 a week on average. The length of the run decides how many weekends stay whole.')
          + against('Three even patterns compared', ['3-on-3-off', 0], ['2-on-2-off', 0], ['4-on-4-off', 0]),
      },
      {
        h2: 'If you alternate days and nights',
        html: strips(['<b>12 days: 3 days, 3 off, 3 nights, 3 off</b>', patternBySlug('3-on-3-off')!.variants[2].cycle])
          + p('You finish the last day shift at 7 pm and start nights 96 hours later, so there is time to move your sleep. Coming off nights is tighter. The last one ends at 7 am on your first day off, which leaves two full days before a 7 am start.')
          + `<p>${load('3-on-3-off', 2, 'Load the alternating version')}</p>`,
      },
    ],
    related: ['4-on-4-off', '2-on-2-off', '2-2-3', '3-12s'],
    app: appLine('3-on-3-off'),
  },

  '2-on-2-off': {
    title: `2 On 2 Off Schedule ${Y}: Days, Nights, Weekends`,
    h1: `2 On 2 Off Schedule ${Y}`,
    description: `A 2 on 2 off schedule for ${Y} with 12-hour shifts. Pick a date you know to see each work day, your weekends off and weekly hours, then print or export it.`,
    lede: 'Two shifts, two days off, repeated every four days. It is the shortest run of any 12-hour pattern, and the one that leaves the fewest whole weekends.',
    sections: [
      {
        h2: 'One free weekend in four',
        html: p('Four days fit into 28 exactly seven times, so your weekends repeat every four weeks: one worked, one free and two split down the middle.')
          + weekendsTable('2-on-2-off')
          + p(`That is ${weekendsOff('2-on-2-off')} weekends off in ${Y}. If a split weekend counts as time off for you, the picture is better than the number.`),
      },
      {
        h2: '2 on 2 off or 2-2-3',
        html: p(`A ${to('2-2-3')} uses the same number of shifts in 28 days. By stretching every other run to three, it lines the breaks up with the calendar week and frees every second weekend.`)
          + against('2 on 2 off against 2-2-3', ['2-on-2-off', 0], ['2-2-3', 2, '2-2-3 on days'])
          + p('The trade is an extra shift in the long run. If a third 12-hour day in a row is the one you dread, 2 on 2 off never asks for it.'),
      },
      {
        h2: 'Days, nights, or two of each',
        html: versions('2-on-2-off') + `<p>${load('2-on-2-off', 1, 'Nights only')}${load('2-on-2-off', 2, '2 days, 2 off, 2 nights, 2 off')}</p>`,
      },
    ],
    related: ['2-2-3', '3-on-3-off', '4-on-4-off', 'pitman'],
    app: appLine('2-on-2-off'),
  },

  '7-on-7-off': {
    title: `7 On 7 Off Schedule ${Y}: Calendar and Holidays`,
    h1: `7 On 7 Off Schedule ${Y}`,
    description: `See a 7 on 7 off schedule for ${Y}: which weeks you work, which holidays fall in them, and your overtime by start day. Print it, share it or export .ics.`,
    lede: 'Seven 12-hour shifts, then a week off. The dates are easy to work out and hard to change, so the useful question is which side of the rota you are on.',
    sections: [
      {
        h2: `Which holidays do you work in ${Y}?`,
        html: p('Two people who share a job on 7 on 7 off split the year between them. Start on the first Monday or a week later and the holidays change hands.')
          + holidaySides('7-on-7-off', 7)
          + p('If your week starts on another day, set it above and read the list under the calendar.'),
      },
      {
        h2: '84 hours in one week, or 48 and 36',
        html: p(`Everything depends on where the workweek cuts your run. When both start on the same day, all 84 hours sit in one week and 44 of them are past 40. When your run starts mid-week, the hours spread over two weeks.`)
          + byStartDay('7-on-7-off', 0)
          + p(`The 40-hour line comes from ${flsa()}. Salaried and contract roles often work differently, so check your agreement.`),
      },
      {
        h2: 'Days, nights, or one week of each',
        html: strips(...patternBySlug('7-on-7-off')!.variants.slice(1).map((v): [string, string] => [`<b>${v.label}</b>`, v.cycle]))
          + p(`Every version has ${weekendsOff('7-on-7-off')} weekends off, always every other one. With 10-hour shifts the average week is 35 hours, not 42.`)
          + `<p>${load('7-on-7-off', 1, 'Nights only')}${load('7-on-7-off', 2, '7 days, 7 off, 7 nights, 7 off')}</p>`,
      },
    ],
    faq: [
      { q: 'How many days a year do you work on 7 on 7 off?', a: `${num(fig('7-on-7-off').shifts)} in ${Y} from the start date shown. At 12 hours that is ${num(fig('7-on-7-off').hours)} hours.` },
      { q: 'Is 7 on 7 off full time?', a: 'By hours, yes: 12-hour shifts average 42 a week and 10-hour shifts average 35. Whether your employer counts it as full time is a question for your contract.' },
    ],
    related: ['14-on-14-off', '4-on-4-off', 'dupont', '3-12s'],
    app: appLine('7-on-7-off'),
  },

  '14-on-14-off': {
    title: `14 On 14 Off Rotation ${Y}: Calendar to Print`,
    h1: `14 On 14 Off Rotation ${Y}`,
    description: `Plan a 14 on 14 off rotation for ${Y}: every hitch on one page, the holidays that fall in it and your hours. Set your crew-change date, print it or export it.`,
    lede: 'Two weeks at work, two weeks at home. Set the date of one crew change and this page lays out every hitch of the year, so family, flights and appointments can go around it.',
    sections: [
      {
        h2: `Who is away for Christmas in ${Y}?`,
        html: p('Fourteen on and fourteen off is 28 days, so the two sides never trade places during the year. If you are on for one holiday, count forward in steps of four weeks to see the rest.')
          + holidaySides('14-on-14-off', 14),
      },
      {
        h2: 'Hours in a hitch',
        html: p(`Fourteen 12-hour shifts is 168 hours. Averaged over four weeks that is 42, but by the week it is ${fig('14-on-14-off').weeks.map(num).join(', ')}. Over ${Y} it comes to ${num(fig('14-on-14-off').shifts)} shifts and ${num(fig('14-on-14-off').hours)} hours.`, 'Travel days are not in the pattern. If your crew change eats a day at each end, count the first shift, not the flight, as Day 1.'),
      },
      {
        h2: 'A week of days, then a week of nights',
        html: strips(['<b>7 days, 7 nights, 14 off</b>', patternBySlug('14-on-14-off')!.variants[2].cycle])
          + p('Some rotations split the hitch in half, with the change to nights in the middle and no day off for it. The first night starts 24 hours after the last day shift ends.')
          + `<p>${load('14-on-14-off', 2, '7 days, 7 nights, 14 off')}${load('14-on-14-off', 1, 'Nights only')}</p>`,
      },
      {
        h2: 'Other rotations',
        html: p('Uneven and longer hitches work too. Load one and set your own date.') + `<p>${own('14 on 7 off')}${own('14 on 21 off')}${own('21 on 21 off')}${own('28 on 28 off')}</p>`,
      },
    ],
    related: ['7-on-7-off', '4-on-4-off', 'dupont', '2-2-3'],
    app: appLine('14-on-14-off'),
  },

  '3-12s': {
    title: `3 12s Schedule ${Y}: 36-Hour Week Calendar for Nurses`,
    h1: `3 12s Schedule ${Y}`,
    description: `Lay out three 12-hour shifts a week for all of ${Y}. See 36-hour weeks, stacked shifts, weekends off and holidays worked, then print it or add it to your phone.`,
    lede: 'Three 12-hour shifts and four days off each week: 36 hours, common in hospital nursing. The calendar opens on three days in a row. If your unit self-schedules, type your own week.',
    sections: [
      {
        h2: 'Stacking: six shifts, then eight days off',
        html: p('Put one week’s three shifts at the end and the next week’s three at the start, and you work six in a row for eight days off. The hours are the same over two weeks. Where they fall in the payroll week is not.')
          + strips(['<b>Three and four</b>', patternBySlug('3-12s')!.variants[0].cycle.repeat(2)], ['<b>Stacked, six on, eight off</b>', patternBySlug('3-12s')!.variants[2].cycle])
          + byStartDay('3-12s', 2)
          + p('A stack only stays at 36 hours a week if the workweek ends in the middle of it, three shifts on each side. With a Monday workweek that means starting on a Friday.')
          + `<p>${load('3-12s', 2, 'Days stacked')}${load('3-12s', 3, 'Nights stacked')}</p>`,
      },
      {
        h2: 'Do you get overtime on 3 12s?',
        html: p(`Under the usual 40-hour rule, no: 36 hours is under it. Hospitals have a second option. ${cite(FLSA, 'Section 207(j)')} lets them agree with staff on a 14-day period, with overtime past 8 hours in a day or 80 hours in the 14 days. Under that rule each 12-hour shift has 4 overtime hours.`, 'State law or a union contract can add more. Ask which rule your unit uses.'),
      },
      {
        h2: 'Shifts that are not in a row',
        html: p('Write a letter for each day of your week, D or N for a shift and O for off. Repeat it for two weeks or more if every other weekend is yours.')
          + `<p>${own('DDOODOO', 'Two, then one')}${own('DODODOO', 'Every other day')}${own('DDDOOOOODOODDO', 'Two different weeks')}${own('NNOONOO', 'Nights, two then one')}</p>`,
      },
    ],
    faq: [
      { q: 'How many days a year do you work on 3 12s?', a: `${fig('3-12s').shifts} in ${Y}, against ${fig('swing-shift', 1).shifts} on five 8-hour shifts a week.` },
      { q: 'Why does the calendar show no crew chart?', a: 'Because there is no standard one. Units fill the week from a list of staff, so the calendar shows your shifts only.' },
    ],
    related: ['4-10', '7-on-7-off', 'pitman', '3-on-3-off'],
    app: appLine('3-12s'),
  },

  '4-10': {
    title: `4/10 Work Schedule ${Y}: Four-Day Week Calendar`,
    h1: `4/10 Work Schedule ${Y}`,
    description: `See a 4/10 work schedule for ${Y}: four 10-hour days, three off, every weekend free. Move your day off, compare it with 5/8 and 9/80, then print or export it.`,
    lede: 'Four 10-hour days make a full 40-hour week and leave three days off. The calendar opens on Monday to Thursday, which frees every Friday.',
    sections: [
      {
        h2: `Same hours, ${fig('swing-shift', 1).shifts - fig('4-10').shifts} fewer trips to work`,
        html: p(`Four days instead of five is ${fig('4-10').shifts} work days in ${Y} instead of ${fig('swing-shift', 1).shifts}. The hours are the same 40 a week. A 9/80 sits in between.`)
          + table('4/10, 9/80 and five 8-hour days compared', ['Schedule', `Work days in ${Y}`, 'Hours in a day', 'Days off in two weeks'], [['4/10', num(fig('4-10').shifts), '10', '6'], [to('9-80'), num(fig('9-80').shifts), '9, and one 8', '5'], ['5/8', num(fig('swing-shift', 1).shifts), '8', '4']]),
      },
      {
        h2: 'Friday, Monday or the middle of the week',
        html: p('To move your day off, change the date rather than the pattern. Set the day you know to a Tuesday and choose Day 1 of 4, and Monday becomes the free day. For a day off in the middle, load one of these.')
          + `<p>${own('DDODDOO', 'Wednesday off', 10)}${own('DODDDOO', 'Tuesday off', 10)}</p>`
          + p('The two buttons assume the week starts on Monday, as the calendar does.'),
      },
      {
        h2: 'Does a 10-hour day count as overtime?',
        html: p(`Not under ${flsa()}, which counts hours in the workweek: 40 is the line and a 4/10 stops on it. A state law or a contract can count by the day, so check yours. One extra shift, though, is ten hours past 40.`),
      },
      {
        h2: 'The night version',
        html: p(`${wiki()} gives 9 pm to 7 am as a typical 10-hour night shift, and also calls the pattern 4 on 3 off. Your last night ends on the morning of your first day off, so three days off feel closer to two and a half.`) + `<p>${load('4-10', 1, 'Load 4/10 nights')}</p>`,
      },
    ],
    related: ['9-80', '3-12s', '6-on-4-off', '2nd-3rd-shift'],
    app: appLine('4-10'),
  },

  '6-on-4-off': {
    title: `6 On 4 Off Shift Pattern ${Y}: Early, Late, Night`,
    h1: `6 On 4 Off Shift Pattern ${Y}`,
    description: `Build a 6 on 4 off shift pattern for ${Y}: two earlies, two lates, two nights, four off. See all five teams, weekends off and bank holidays, then print it.`,
    lede: 'Two early shifts, two late, two nights, then four days off. The pattern is ten days long and is best known from British police forces, where five teams share it.',
    sections: [
      {
        h2: 'Earlies to lates to nights',
        html: strips(['<b>Ten days, one team</b>', patternBySlug('6-on-4-off')!.variants[0].cycle, patternBySlug('6-on-4-off')!.words])
          + p(`Each change moves later in the day, so you gain hours between shifts instead of losing them. With the start times shown here, the last early ends at 5 pm and the first late begins at 2 pm the next day, 21 hours on. ${wiki()} describes police shifts of 9 to 10 hours on this pattern.`, 'Your force’s times will differ. Put them in under Times, year and holidays, and the files you download will use them.'),
      },
      {
        h2: 'Why it takes five teams',
        html: p('Three teams are at work on any date and two are off. Three 10-hour shifts add up to 30 hours in a 24-hour day, so six of them overlap. That puts two teams on duty together for part of each day. The chart under the calendar shows all five teams.'),
      },
      {
        h2: 'Weekends off',
        html: p(`Ten days and seven days meet every ten weeks, and in that time you get three full weekends off. In ${Y} that is ${weekendsOff('6-on-4-off')}. Four days off after every block makes up for some of it.`)
          + weekendsTable('6-on-4-off'),
      },
    ],
    faq: [
      { q: 'How many hours a week is 6 on 4 off?', a: `42 on average with 10-hour shifts, and up to ${num(fig('6-on-4-off').heaviest)} in the busiest week. With 9-hour shifts it averages 37.8.` },
      { q: 'Can I see UK bank holidays?', a: 'Yes. Choose England and Wales, Scotland or Northern Ireland under Times, year and holidays.' },
    ],
    related: ['4-on-4-off', '6-on-3-off', 'continental', '4-10'],
    app: appLine('6-on-4-off'),
  },

  '9-80': {
    title: `9/80 Work Schedule ${Y}: Calendar With Fridays Off`,
    h1: `9/80 Work Schedule ${Y}`,
    description: `See every Friday off on a 9/80 work schedule in ${Y}. Eight 9-hour days and one 8-hour Friday make 80 hours in two weeks. Print the calendar or export it.`,
    lede: 'Eighty hours in nine days: eight 9-hour days, one 8-hour Friday, and the other Friday off. Set a day you know to see which Fridays are yours.',
    sections: [
      {
        h2: `Fridays off in ${Y}`,
        html: (() => {
          const days = fridaysOff();
          return p(`With a cycle that starts on ${dateLabel(toDay(firstMonday(Y)))}, these ${days.length} Fridays are free:`, `${days.join(', ')}.`, `If your group has the other Friday, choose Day 1 of 4 on ${dateLabel(toDay(firstMonday(Y)))} instead. ${holidaysOnFridays().join(' and ')} ${holidaysOnFridays().length === 1 ? 'falls' : 'fall'} on a Friday this year, so ask what your employer does when a holiday lands on your day off.`);
        })(),
      },
      {
        h2: 'How a 9/80 avoids overtime',
        html: strips(['<b>Two weeks: 9, 9, 9, 9, 8, then 9, 9, 9, 9 and Friday off</b>', patternBySlug('9-80')!.variants[0].cycle])
          + p(`Count Monday to Sunday and the weeks are 44 and 36 hours, which would put four hours past the 40 in ${flsa()}. The usual fix is to start the workweek in the middle of the 8-hour Friday. Four of its hours close one week and four open the next, so both come to 40.`, 'That is why your timesheet may split one Friday in two, and why swapping your Friday off is harder than it looks.'),
      },
      {
        h2: '9/80 or 4/10',
        html: p(`A ${to('4-10')} gives you every Friday and asks for ten hours a day. A 9/80 gives you every other Friday and asks for nine. Over ${Y} that is ${fig('9-80').shifts} work days against ${fig('4-10').shifts}, for the same 40 hours a week. It is also called 5/4/9, and ${wiki()} gives 6 am to 3:30 pm as a typical day.`),
      },
    ],
    faq: [
      { q: 'How long is a 9/80 day at work?', a: 'Nine hours of work plus the unpaid break. With a half-hour lunch, 7 am to 4:30 pm. The downloaded files count the nine paid hours from your start time.' },
    ],
    related: ['4-10', '3-12s', '2nd-3rd-shift', 'swing-shift'],
    app: appLine('9-80'),
  },

  continental: {
    title: `Continental Shift Pattern ${Y}: 8-Hour Rota Calendar`,
    h1: `Continental Shift Pattern ${Y}`,
    description: `Make a continental shift calendar for ${Y}: 8-hour days, evenings and nights on a 2-2-3 rotation. See four crews, weekends off and hours, then print it.`,
    lede: 'The continental pattern moves through mornings, evenings and nights two or three shifts at a time. Eight-hour shifts, four crews, and a new shift twice a week.',
    sections: [
      {
        h2: 'Four weeks, row by row',
        html: (() => { const { cycle } = patternBySlug('continental')!.variants[0]; return strips(...[0, 1, 2, 3].map((w): [string, string] => { const week = cycle.slice(w * 7, w * 7 + 7); return [`<b>Week ${w + 1}:</b> ${describe(week)}`, week]; })); })()
          + p(`${wiki()} places this fast-changing three-shift system in central Europe. Every change runs forward, from day to evening to night, and leaves 24 hours between the two shifts.`),
      },
      {
        h2: 'Fast rotation or slow',
        html: p(`The ${to('southern-swing')} covers the same hours with the same four crews, but stays on each shift for a week. Compare what that does to your nights.`)
          + against('Continental against southern swing', ['continental', 0], ['southern-swing', 0])
          + p('On a continental you meet nights more often, but never more than three at a time. Southern swing gives you one long stretch, then three weeks without any.'),
      },
      {
        h2: 'One free weekend in four',
        html: p(`The fourth week ends with Friday, Saturday and Sunday off. The other three weekends are worked, so ${Y} has ${weekendsOff('continental')} free. A 2-2-3 with ${to('2-2-3', '12-hour shifts')} doubles that, at the price of longer days.`),
      },
    ],
    faq: [
      { q: 'How many hours a week is a continental shift?', a: `42 on average. Counted from a Monday the weeks are ${fig('continental').weeks.map(num).join(', ')} hours.` },
      { q: 'Is continental always 8 hours?', a: 'Some employers use the name for 12-hour rotas. If yours does, load the 2-2-3 or the 2 days, 2 nights, 4 off version of 4 on 4 off and see which one matches your roster.' },
    ],
    related: ['southern-swing', '2-2-3', '6-on-3-off', 'swing-shift'],
    app: appLine('continental'),
  },

  'southern-swing': {
    title: `Southern Swing Shift Schedule ${Y}: 28-Day Calendar`,
    h1: `Southern Swing Shift Schedule ${Y}`,
    description: `See a southern swing schedule for ${Y}: seven days, seven evenings, seven nights in 8-hour shifts. Set your date for four crews, hours and weekends off.`,
    lede: 'Seven day shifts, two off, seven evenings, two off, seven nights, three off. The southern swing keeps shifts to 8 hours and makes up for it in length: seven in a row, three times in 28 days.',
    sections: [
      {
        h2: 'One long weekend in 28 days',
        html: strips(['<b>28 days, one crew</b>', patternBySlug('southern-swing')!.variants[0].cycle])
          + p(`Start on a Monday and the short breaks fall on Monday and Tuesday, then Wednesday and Thursday. Only the last one, after nights, covers a weekend: Friday to Sunday. That leaves ${weekendsOff('southern-swing')} weekends off in ${Y}.`),
      },
      {
        h2: 'Hours in each week',
        html: p(`Twenty-one 8-hour shifts make 168 hours, the same as a ${to('dupont')}. The seven-shift stretches push some weeks past 40 whatever day you start.`) + byStartDay('southern-swing', 0),
      },
      {
        h2: 'Which way it turns',
        html: p('This calendar rotates forward: days, evenings, nights. Some plants run it backward, with nights before evenings. If yours does, load the reversed order and set your date.')
          + `<p>${own('7 nights 2 off 7 evenings 2 off 7 days 3 off', 'Nights, evenings, days')}</p>`
          + p('Moving to a later shift adds hours to the break. Your last day shift ends at 2 pm and your first evening starts at 2 pm three days later, so two days off become 72 hours.'),
      },
      {
        h2: 'Other ways to cover the same hours',
        html: against('Southern swing against two other four-crew schedules', ['southern-swing', 0], ['continental', 0], ['dupont', 0]),
      },
    ],
    related: ['continental', 'dupont', 'swing-shift', '2nd-3rd-shift'],
    app: appLine('southern-swing'),
  },

  'swing-shift': {
    title: `Swing Shift: Meaning, Hours and a ${Y} Schedule`,
    h1: `Swing Shift Schedule ${Y}`,
    description: `A swing shift is the evening shift, often 2 pm to 10 pm, or a rota that moves through all three. See both as a ${Y} calendar you can set, print and share.`,
    lede: 'A swing shift is the evening shift, often 2 pm to 10 pm, between days and nights. The same words also describe a rota that swings through all three. This calendar opens on the rota, one week each.',
    sections: [
      {
        h2: 'Which one do you work?',
        html: strips(['<b>A rotating swing:</b> a week of days, a week of evenings, a week of nights', patternBySlug('swing-shift')!.variants[0].cycle], ['<b>A fixed swing shift:</b> evenings every week', patternBySlug('swing-shift')!.variants[1].cycle.repeat(3)])
          + `<p>${load('swing-shift', 0, 'Rotating')}${load('swing-shift', 1, 'Evenings only')}</p>`
          + p('If a job ad says “swing shift, Monday to Friday”, it usually means evenings. If it says “rotating swing” or “must be able to work all shifts”, it means the rota. Ask before you accept.'),
      },
      {
        h2: 'Swing shift hours',
        html: table('Usual hours of the three shifts', ['Shift', 'Also called', 'Usual hours'], [['Day', '1st shift', '6 am to 2 pm'], ['Swing', '2nd shift, evening shift', '2 pm to 10 pm'], ['Night', '3rd shift, graveyard', '10 pm to 6 am']])
          + p(`These are the hours in ${wiki('Wikipedia’s shift plan article')}. Many workplaces run everything an hour later, so 3 pm to 11 pm is just as normal. Change the start times and the calendar files will match.`),
      },
      {
        h2: 'What changes over between weeks',
        html: p('Rotating forward gives you a longer weekend twice and a shorter one once:')
          + list('<b>Days to evenings:</b> Friday 2 pm to Monday 2 pm, 72 hours.', '<b>Evenings to nights:</b> Friday 10 pm to Monday 10 pm, 72 hours.', '<b>Nights to days:</b> Saturday 6 am to Monday 6 am, 48 hours.')
          + p('The last one is the hard one. You come home on Saturday morning and have to be up before 6 am on Monday.'),
      },
    ],
    faq: [
      { q: 'Is swing shift the same as second shift?', a: 'In most US workplaces, yes. Both mean the evening shift that starts in the afternoon and ends around 10 pm or 11 pm.' },
      { q: 'How many crews does a rotating swing need?', a: `Three for Monday to Friday, one on each shift. For all seven days you need four, as in the ${to('southern-swing')} or the ${to('continental')}.` },
    ],
    related: ['2nd-3rd-shift', 'southern-swing', 'continental', '4-10'],
    app: appLine('swing-shift'),
  },

  '2nd-3rd-shift': {
    title: `2nd and 3rd Shift Hours, With a ${Y} Calendar`,
    h1: '2nd and 3rd Shift Hours and Calendar',
    description: `2nd shift usually runs 2 pm to 10 pm and 3rd shift 10 pm to 6 am. See either as a ${Y} calendar with your own times, holidays worked and a phone export.`,
    lede: 'Second shift usually runs 2 pm to 10 pm and third shift 10 pm to 6 am. The calendar opens on third shift, Monday to Friday; switch the version for second or first.',
    sections: [
      {
        h2: '1st, 2nd and 3rd shift hours',
        html: table('Usual hours of first, second and third shift', ['Shift', 'Usual hours', 'An hour later', 'Other names'], [['1st', '6 am to 2 pm', '7 am to 3 pm', 'Day, morning'], ['2nd', '2 pm to 10 pm', '3 pm to 11 pm', 'Evening, swing'], ['3rd', '10 pm to 6 am', '11 pm to 7 am', 'Night, graveyard, overnight']])
          + p(`${wiki()} uses the first set. No law fixes them, so go by your offer letter and enter your real times under Times, year and holidays.`)
          + `<p>${load('2nd-3rd-shift', 1, '2nd shift')}${load('2nd-3rd-shift', 0, '3rd shift')}${load('2nd-3rd-shift', 2, '1st shift')}</p>`,
      },
      {
        h2: 'Which day does a third shift belong to?',
        html: p('The calendar puts a night on the date it starts. Friday’s third shift ends on Saturday at 6 am, so your weekend begins with sleep and ends on Monday at 10 pm.', 'Plenty of employers start third shift on Sunday night instead, so it ends on Friday morning. To see that, set the day you know to a Sunday and choose Night 1 of 5. You gain Friday night and lose Sunday night.', 'The same question decides holiday pay. A shift that starts at 10 pm on Christmas Eve is mostly Christmas Day; the calendar lists it under the day it starts.'),
      },
      {
        h2: 'If your days off are not the weekend',
        html: p(`Places that run all week, such as hospitals and warehouses, often give you a fixed shift with two other days off. Set the day you know to your first shift of the week and the rest follows. If the days off move, look at ${to('4-on-2-off')} or ${to('5-on-3-off')}.`),
      },
    ],
    faq: [
      { q: 'Is 3rd shift the same as graveyard shift?', a: 'Yes. Night shift, overnight, graveyard and third shift all mean the one that covers midnight.' },
      { q: 'How many hours is third shift?', a: 'Eight in a three-shift workplace. Where the day is split into two 12-hour shifts, there is a night shift but no third.' },
      { q: 'Does 3rd shift pay more?', a: 'Often, but not by law. A shift differential is set by the employer or the union contract.' },
    ],
    related: ['swing-shift', '4-on-2-off', '5-on-3-off', '4-10'],
    app: appLine('2nd-3rd-shift'),
  },

  '4-on-2-off': {
    title: `4 On 2 Off Schedule ${Y}: Calendar and Weekly Hours`,
    h1: `4 On 2 Off Schedule ${Y}`,
    description: `Make a 4 on 2 off schedule for ${Y} from one date you know. See each work day, weekly hours for 8 to 12-hour shifts, weekends off and holidays worked.`,
    lede: 'Four shifts, two days off, every six days. With 8-hour shifts it averages 37⅓ hours a week, and your days off move back through the week as the year goes on.',
    sections: [
      {
        h2: 'Your days off, week by week',
        html: p('Six days is one short of a week, so each round starts a weekday earlier. In six weeks every pair of weekdays gets its turn as your days off.')
          + weekendsTable('4-on-2-off')
          + p(`That single full weekend in six adds up to ${weekendsOff('4-on-2-off')} in ${Y}. Two more in every six are half free.`),
      },
      {
        h2: 'Hours a week at each shift length',
        html: p('You work two days out of three, so longer shifts add up fast. At 9 hours it is already 42 a week, and at 12 it is the same 56 as a firefighter’s 24/48.')
          + byLength('4-on-2-off', [8, 8.5, 9, 10, 12]),
      },
      {
        h2: 'How many people it takes',
        html: p(`Three crews cover one shift, seven days a week, with two of the three at work each day. ${wiki()} counts nine groups for round-the-clock cover, three for each shift. The chart under the calendar shows the three that share yours.`),
      },
    ],
    related: ['5-on-3-off', '6-on-3-off', '4-on-4-off', '2nd-3rd-shift'],
    app: appLine('4-on-2-off'),
  },

  '5-on-3-off': {
    title: `5 On 3 Off Schedule ${Y}: Calendar and Hours`,
    h1: `5 On 3 Off Schedule ${Y}`,
    description: `See a 5 on 3 off schedule for all of ${Y}: which days you work, how your days off move, and weekly hours by shift length. Set your date, print it or share it.`,
    lede: 'Five shifts, then three days off. It looks like a normal week with a day added to the weekend, except that the pattern is eight days long and drifts through the calendar.',
    sections: [
      {
        h2: 'Eight days, so everything moves by one',
        html: p('If your five shifts start on a Monday, the next five start on a Tuesday. Two weeks running, your break covers the weekend. Then it slips past, and you work four weekends in a row.')
          + weekendsTable('5-on-3-off')
          + p(`In ${Y} that gives ${weekendsOff('5-on-3-off')} full weekends off.`),
      },
      {
        h2: 'Is 5 on 3 off full time?',
        html: p(`With 8-hour shifts it averages 35 hours a week, five short of 40. Employers who use it usually lengthen the shift.`)
          + byLength('5-on-3-off', [8, 8.5, 9, 9.5, 10])
          + p(`Against Monday to Friday you go in ${fig('swing-shift', 1).shifts - fig('5-on-3-off').shifts} fewer times: ${fig('5-on-3-off').shifts} shifts in ${Y} instead of ${fig('swing-shift', 1).shifts}.`),
      },
      {
        h2: 'Rotating through three shifts',
        html: strips(['<b>24 days: five days, five evenings, five nights, three off after each</b>', patternBySlug('5-on-3-off')!.variants[3].cycle])
          + p('Because there is no standard number of crews for it, the page shows your shifts only.')
          + `<p>${load('5-on-3-off', 3, 'Load the rotating version')}</p>`,
      },
    ],
    related: ['4-on-2-off', '6-on-3-off', '2nd-3rd-shift', '4-on-4-off'],
    app: appLine('5-on-3-off'),
  },

  '6-on-3-off': {
    title: `6 On 3 Off Schedule ${Y}: Calendar and Weekends Off`,
    h1: `6 On 3 Off Schedule ${Y}`,
    description: `Work out a 6 on 3 off schedule for ${Y}: six shifts, three off, on one shift or through all three. See weekends off, weekly hours and holidays, then print it.`,
    lede: 'Six 8-hour shifts, then three days off. The nine-day pattern averages 37⅓ hours a week, though some weeks hold six shifts and others four.',
    sections: [
      {
        h2: 'All on one shift, or two of each',
        html: strips(['<b>Six on the same shift</b>', patternBySlug('6-on-3-off')!.variants[0].cycle], ['<b>2 days, 2 evenings, 2 nights</b>', patternBySlug('6-on-3-off')!.variants[1].cycle])
          + p('The second one is the short rotation: you meet every shift in every round, and you are off after nights. Each change leaves 24 hours between shifts.')
          + `<p>${load('6-on-3-off', 1, '2 days, 2 evenings, 2 nights')}${load('6-on-3-off', 2, 'Evenings')}${load('6-on-3-off', 3, 'Nights')}</p>`,
      },
      {
        h2: '6 on 3 off or 4 on 2 off',
        html: p('Both are two days on for each day off, so the hours and pay are the same. The longer round gives a break you can travel in and more whole weekends.')
          + against('6 on 3 off against 4 on 2 off', ['6-on-3-off', 0], ['4-on-2-off', 0])
          + p(`In ${Y} the calendar has ${mix('6-on-3-off')}. The 48-hour weeks are the ones with overtime, if yours starts at 40.`),
      },
      {
        h2: 'Weekends',
        html: p(`It takes nine weeks for the pattern to line up with the calendar again, and two of those nine weekends are completely free. For ${Y} that means ${weekendsOff('6-on-3-off')}.`) + weekendsTable('6-on-3-off'),
      },
    ],
    related: ['4-on-2-off', '5-on-3-off', '6-on-4-off', 'continental'],
    app: appLine('6-on-3-off'),
  },

  '24-48': {
    title: `24/48 Firefighter Schedule ${Y}: A, B and C Shift`,
    h1: `24/48 Schedule ${Y}`,
    description: `Make a 24/48 firefighter calendar for ${Y}. Pick a day you are on and see A, B and C shift, weekends off, holidays worked and the hours that count for overtime.`,
    lede: 'One 24-hour shift, then 48 hours off, with three platoons taking turns. Choose any date you know you are on duty and every tour of the year falls into place.',
    sections: [
      {
        h2: 'A, B and C shift',
        html: p('Three platoons cover every day, so your shift comes round every third date. The chart under the calendar marks yours as crew A. Departments name them differently; match by date, not by letter.', `Three does not divide into seven, so your duty day moves through the week and repeats every three weeks. You are off for the whole weekend one time in three: ${weekendsOff('24-48')} in ${Y}.`),
      },
      {
        h2: 'Hours and overtime on a 24/48',
        html: p(`The average is 56 hours a week. Public fire departments in the US may count overtime over a work period of 7 to 28 days instead of a 40-hour week. ${cite(FIRE, '29 CFR 553.230')} sets the line for each length.`)
          + fireLimits(['24-48', 28], ['24-48', 27])
          + p('Twenty-seven days is the tidy one: nine shifts every time, 12 hours past the limit. The longer work periods are for public departments. A private service follows the 40-hour week, so the same shifts can pay very differently.'),
      },
      {
        h2: 'How it compares with 48/96, Kelly days and 24/72',
        html: against('24/48 against other fire service schedules', ['24-48', 0], ['48-96', 0], ['kelly-day', 0], ['24-72', 0])
          + p(`A ${to('48-96')} is the same 56 hours with half the trips in. A ${to('kelly-day')} takes one shift out to bring the average down. 24/72 adds a fourth platoon and cuts the week to 42.`),
      },
    ],
    faq: [
      { q: 'How many shifts a year is a 24/48?', a: `${fig('24-48').shifts} in ${Y} from the start date shown, or ${num(fig('24-48').hours)} hours before vacation and Kelly days.` },
      { q: 'How many days a month do you work?', a: 'Ten or eleven, and nine or ten in February.' },
    ],
    related: ['48-96', 'kelly-day', 'fdny', '7-on-7-off'],
    app: 'A 24/48 is two phases: one working day, then two days off. Put the alarm on the working day and set the start to a day you are on duty.',
  },

  '48-96': {
    title: `48/96 Firefighter Schedule ${Y}: Shift Calendar`,
    h1: `48/96 Schedule ${Y}`,
    description: `Make a 48/96 firefighter schedule for ${Y}: two 24-hour shifts, then four days off. See three platoons, weekends off, holidays worked and overtime hours.`,
    lede: 'Two 24-hour shifts back to back, then 96 hours at home. Start from a day you know, and say whether it is your first or your second 24.',
    sections: [
      {
        h2: 'The same hours as a 24/48, packed differently',
        html: p(`Both average 56 hours a week and about ${fig('48-96').shifts} shifts a year. On a 48/96 the shifts come in pairs, so you drive in 61 times instead of 122.`)
          + against('48/96 against 24/48', ['48-96', 0], ['24-48', 0])
          + p(`Weekends improve too: ${weekendsOff('48-96')} in ${Y}, against ${weekendsOff('24-48')}. The price is the second 24. After a busy first night, there is no going home to sleep it off.`),
      },
      {
        h2: 'Overtime over 28 days',
        html: p(`Under ${cite(FIRE, '29 CFR 553.230')}, a public fire department on a 28-day work period pays overtime past 212 hours. A six-day pattern does not fit evenly into 28, so what you work changes from one period to the next.`)
          + fireLimits(['48-96', 28], ['24-48', 28])
          + p('Some periods hold no overtime at all and others hold 28 hours. Over the year it evens out; on a single paycheck it does not.'),
      },
      {
        h2: 'Long weekends',
        html: p('With four days off after every tour, one platoon can be free for a whole holiday weekend while another is on duty for two days of it. Change the start date by two days to see what the other platoons have, or read down the crew chart.'),
      },
    ],
    faq: [
      { q: 'How do I set the second day of my 48?', a: 'Enter the date and choose 24-hour shift 2 of 2. The day before it becomes your first 24.' },
      { q: 'Does it need more staff than a 24/48?', a: 'No. Three platoons run both.' },
    ],
    related: ['24-48', 'kelly-day', 'fdny', '4-on-4-off'],
    app: 'A 48/96 is two phases: two working days, then four days off. Set the start to the first day of a tour.',
  },

  'kelly-day': {
    title: `Kelly Day Schedule ${Y}: Firefighter Shift Calendar`,
    h1: `Kelly Day Schedule ${Y}`,
    description: `Mark your Kelly days on a 24/48 firefighter calendar for ${Y}. Every seventh shift off brings 56 hours a week down to 48. Set your date, print or export it.`,
    lede: 'A Kelly day is a scheduled extra day off that shortens a firefighter’s average week. This calendar is a 24/48 with every seventh shift off, one Kelly day every three weeks. Tell it how far away your next one is.',
    sections: [
      {
        h2: 'What a Kelly day does to your hours',
        html: strips(['<b>21 days: six shifts and a Kelly day</b>', patternBySlug('kelly-day')!.variants[0].cycle])
          + p(`Without it a 24/48 averages 56 hours a week. ${wiki()} gives this exact example: a 24-hour Kelly day every three weeks brings the average to 48. Over ${Y} that is ${fig('kelly-day').shifts} shifts instead of ${fig('24-48').shifts}.`, 'It also joins two short breaks into five days off in a row.'),
      },
      {
        h2: 'Kelly days and overtime',
        html: p(`Seven shifts in 21 days is 168 hours, which is past the federal line for public fire crews: 159 hours, in ${cite(FIRE, '29 CFR 553.230')}. The Kelly day takes you back under it.`)
          + fireLimits(['kelly-day', 21], ['kelly-day', 28])
          + p('At 144 hours you have 15 left in the period before overtime starts.'),
      },
      {
        h2: 'If your department does it another way',
        html: p('How often Kelly days fall, and whether you pick them, is local. Some departments also call the plain 24/48 rotation a Kelly schedule. If yours is not every seventh shift, load the closest version and set your date.')
          + `<p>${own('FOOFOOFOOFOOKOO', 'Every 5th shift')}${own('FOOFOOFOOFOOFOOFOOFOOFOOKOO', 'Every 9th shift')}${load('24-48', 0, 'Plain 24/48')}</p>`
          + p('In these, F is a 24-hour shift, K the Kelly day and O a day off. The crew chart shows your own Kelly days on the first row; the other two platoons are drawn without theirs, because each firefighter’s falls on a different date.'),
      },
    ],
    faq: [
      { q: 'Is a Kelly day paid?', a: 'It is a day you are not scheduled, so it lowers your hours rather than using leave. How it shows on your pay depends on whether you are paid by the hour or an even salary.' },
      { q: 'Does a Kelly day use vacation?', a: 'No. It is part of the schedule.' },
    ],
    related: ['24-48', '48-96', 'fdny', '4-on-4-off'],
    app: 'A 24/48 is two phases: one working day, then two days off. When your Kelly day comes, skip that single date and the rest of the pattern stays put.',
  },

  fdny: {
    title: `FDNY Work Schedule ${Y}: 9 and 15-Hour Tour Calendar`,
    h1: `FDNY Work Schedule ${Y}`,
    description: `See 9-hour day tours and 15-hour night tours over the FDNY’s 25-day cycle for ${Y}. Start from your own tour to get your year, hours and weekends off.`,
    lede: 'FDNY firefighters work two 9-hour day tours, rest, two 15-hour night tours, rest, and repeat over 25 days. Enter one tour you know from your own chart and the calendar carries it through the year.',
    sections: [
      {
        h2: 'Six day tours and six night tours in 25 days',
        html: strips(['<b>25 days</b>', patternBySlug('fdny')!.variants[0].cycle, patternBySlug('fdny')!.words])
          + p(`The limits are written into ${cite(NYC, 'section 15-112 of the New York City Administrative Code')}:`)
          + list('No more than two tours of up to 9 hours, then at least 48 hours off.', 'No more than two tours of up to 15 hours, then at least 72 hours off.', 'No more than six of each in any 25 days in a row.')
          + p('Day tours here run 9 am to 6 pm and night tours 6 pm to 9 am.'),
      },
      {
        h2: 'Check this against your group chart',
        html: p('Three rounds of days and nights with the shortest legal rests take 24 days. The 25th is an extra day off, and the Code does not say where it goes. This calendar puts it after the third pair of day tours. Compare a full month with your official chart before you rely on it, and move the date by a day if they differ.', 'It also knows nothing about swaps. If you trade tours to work 24 hours straight, the calendar still shows the tours you were assigned. It is not made or checked by the FDNY.'),
      },
      {
        h2: 'Hours and overtime',
        html: p(`Twelve tours add up to 144 hours in 25 days, or ${num(fig('fdny').average)} a week. The federal line for public fire crews over 25 days is 189 hours, in ${cite(FIRE, '29 CFR 553.230')}; a contract can start overtime earlier.`)
          + fireLimits(['fdny', 25])
          + p(`In ${Y}, with the first day tour on ${dateLabel(toDay(firstMonday(Y)))}, that comes to ${fig('fdny').shifts} tours, ${num(fig('fdny').hours)} hours and ${weekendsOff('fdny')} weekends off. Many US departments work longer weeks in 24-hour shifts, such as the ${to('24-48')}.`),
      },
    ],
    faq: [
      { q: 'Why is there no crew chart?', a: 'The groups and their order come from the department’s own chart. Guessing them would put people on the wrong day, so the page shows your tours only.' },
    ],
    related: ['24-48', '48-96', 'kelly-day', '6-on-4-off'],
    app: 'Enter the 25 days as phases of day tours, night tours and rest, in the order your chart shows. Give days and nights their own alarm time.',
  },
};

/* ── Hub and groups ────────────────────────────────────────────────────── */
export interface GroupPage extends Omit<ShiftPage, 'app'> {
  /** The tables under the maker: a heading, a line, and the rows. The first row is what the maker opens on. */
  tables: { h2: string; text: string; rows: { slug: string; version?: number }[] }[];
}

export const GROUP_PAGES: Record<string, GroupPage> = {
  '12-hour': {
    title: `12-Hour Shift Schedule ${Y}: Rotating Patterns Compared`,
    h1: `12-Hour Shift Schedules for ${Y}`,
    description: `Compare 12-hour shift schedules over all of ${Y}: DuPont, Panama, 2-2-3, 4 on 4 off and more, by nights in a row, heaviest week and weekends off.`,
    lede: 'Two 12-hour shifts cover a day, and four crews cover the week. The patterns below only differ in how they hand out the nights and the time off, so pick by what you mind most. Open any of them in the calendar.',
    tables: [
      {
        h2: 'Patterns that rotate between days and nights',
        text: 'Everyone takes a share of the nights. Look at how many come in a row, and how long the break is before you change.',
        rows: [{ slug: 'dupont' }, { slug: '2-2-3' }, { slug: 'panama' }, { slug: '4-on-4-off', version: 3 }, { slug: '4-on-4-off', version: 2 }, { slug: '3-on-3-off', version: 2 }, { slug: '2-on-2-off', version: 2 }, { slug: '7-on-7-off', version: 2 }, { slug: '14-on-14-off', version: 2 }],
      },
      {
        h2: 'Patterns that keep you on one shift',
        text: 'Shown on days. Each one works the same on nights: open it and change the version.',
        rows: [{ slug: 'pitman' }, { slug: '3-12s' }, { slug: '4-on-4-off' }, { slug: '3-on-3-off' }, { slug: '2-on-2-off' }, { slug: '7-on-7-off' }, { slug: '14-on-14-off' }],
      },
    ],
    sections: [
      {
        h2: 'How to choose a 12-hour schedule',
        html: list(
          `<b>Weekends matter most:</b> 2-2-3, Panama, Pitman and DuPont all give ${fig('dupont').weekendsOff} of ${fig('dupont').weekends}. The 2-2-3 family spaces them evenly, every other one.`,
          '<b>Fewest nights in a row:</b> 2 days, 2 nights, 4 off never has more than two, and neither does an alternating 2 on 2 off.',
          '<b>Longest regular break:</b> DuPont has seven days off in every 28 without a longer run than four.',
          '<b>Even paychecks:</b> 3 12s is 36 hours every week, and a Pitman counted 2-3-2 is 48 and 36.',
        ),
      },
      {
        h2: 'Why they nearly all average 42 hours',
        html: p(`A week has 168 hours. Four crews share them equally, which is 42 each. The only pattern here that breaks the rule is ${to('3-12s')}, at 36, because it is built around a person’s week and not around crews. The two extra hours past 40 land differently in each pattern, and in the US that decides the ${flsa('overtime')}.`),
      },
    ],
    related: ['dupont', '2-2-3', 'panama', '4-on-4-off'],
  },
  '8-hour': {
    title: `8-Hour Shift Schedule ${Y}: Rotating Patterns Compared`,
    h1: `8-Hour Shift Schedules for ${Y}`,
    description: `Compare 8-hour shift schedules for ${Y}: continental, southern swing, 4 on 2 off and others, by weekends off, nights in a row and weekly hours. Print yours.`,
    lede: 'Three 8-hour shifts to a day: mornings, evenings and nights. Shorter days mean more of them, so weekends are the scarce thing here. Compare the year each pattern gives you.',
    tables: [
      {
        h2: 'Seven patterns side by side',
        text: 'The first three rotate through every shift. The rest are drawn on one shift; open them to change it.',
        rows: [{ slug: 'continental' }, { slug: 'southern-swing' }, { slug: 'swing-shift' }, { slug: '2nd-3rd-shift' }, { slug: '4-on-2-off' }, { slug: '5-on-3-off' }, { slug: '6-on-3-off' }],
      },
    ],
    sections: [
      {
        h2: 'Three crews or four',
        html: p('Three crews can cover all three shifts from Monday to Friday, 40 hours each. Add the weekend and there are 168 hours to fill: three crews would need 56 each, so round-the-clock rotas use four and average 42.', `That is the real difference between a ${to('swing-shift', 'weekly swing rota')} and a ${to('southern-swing')} or ${to('continental')}: the first has every weekend off, the others ${weekendsOff('continental')}.`),
      },
      {
        h2: 'Would 12-hour shifts give you more time off?',
        html: p(`More days, not more hours. A four-crew rota averages 42 hours either way, but with 12-hour shifts you go in ${fig('2-2-3').shifts} times in ${Y} instead of ${fig('continental').shifts}, and you can have ${fig('2-2-3').weekendsOff} weekends off instead of ${fig('continental').weekendsOff}. See the <a href="${TOOL_PATH}/12-hour">12-hour schedules</a>.`),
      },
    ],
    related: ['continental', 'southern-swing', 'swing-shift', '2nd-3rd-shift'],
  },
  firefighter: {
    title: `Firefighter Shift Schedule ${Y}: 24/48, 48/96, Kelly, FDNY`,
    h1: `Firefighter Shift Schedules for ${Y}`,
    description: `Compare firefighter shift schedules for ${Y}: 24/48, 48/96, Kelly days, 24/72, the California roll and FDNY tours, with weekly hours and weekends off.`,
    lede: 'Many US fire departments run 24-hour shifts with three platoons or four. This page draws the whole year of seven schedules, so you can see what a change at your department would do to your weekends.',
    tables: [
      {
        h2: 'Seven fire service schedules',
        text: 'Pink is a 24-hour shift, and green is a Kelly day. FDNY tours are shorter, so they show as days and nights.',
        rows: [{ slug: '24-48' }, { slug: '48-96' }, { slug: 'kelly-day' }, { slug: '24-72' }, { slug: '24-48-24-96' }, { slug: 'california-roll' }, { slug: 'fdny' }],
      },
    ],
    sections: [
      {
        h2: 'Hours a week, and how many platoons they need',
        html: table('Average weekly hours and platoons', ['Schedule', 'Average week', 'Platoons', `Shifts in ${Y}`], ['24-48', '48-96', 'california-roll', 'kelly-day', '24-72', '24-48-24-96', 'fdny'].map((slug) => {
          const s = fig(slug);
          return [patternBySlug(slug)!.hasPage ? to(slug) : nameOf(slug), `${num(s.average)} hours`, slug === 'fdny' ? 'Set by the department' : slug === 'kelly-day' ? '3, with cover for Kelly days' : num(patternBySlug(slug)!.variants[0].crews!.length), num(s.shifts)];
        })) + p('Three platoons sharing 168 hours comes to 56 each. Getting below that takes either Kelly days or a fourth platoon, and both mean hiring.'),
      },
      {
        h2: 'Federal overtime for public fire departments',
        html: p(`Under ${cite(FLSA, 'section 207(k)')}, a public department can count hours over a work period of 7 to 28 days. ${cite(FIRE, '29 CFR 553.230')} sets the thresholds.`)
          + fireLimits(['24-48', 28], ['48-96', 28], ['kelly-day', 21], ['24-72', 28], ['fdny', 25])
          + p('A contract can start overtime earlier. The rule does not cover private ambulance companies.'),
      },
    ],
    related: ['24-48', '48-96', 'kelly-day', 'fdny'],
  },
};

export const HUB = {
  title: `Shift Schedule Maker ${Y}: DuPont, Panama, Pitman and More`,
  h1: `Shift Schedule Maker ${Y}`,
  description: `Pick a shift pattern and one day you know. All of ${Y} fills in by color, with hours, weekends off and holidays worked. Print it, share a link or export .ics.`,
  lede: `Choose your pattern and one day you know. All of ${Y} fills in, with your hours, weekends off and the holidays you work.`,
  rows: SHIFT_PATTERNS.filter((x) => x.hasPage).map((x) => ({ slug: x.slug })),
  own: p('Your rota does not need a name. Choose My own pattern and type it the way you would say it, or write a letter for each day: D for day, S for evening, N for night, F for 24 hours, O for off. The line under the field shows how it was read.')
    + `<p>${own('3 days 3 nights 6 off')}${own('5 on 2 off 4 on 3 off', undefined, 8)}${own('6 on 2 off', undefined, 8)}${own('DDNNOOOO')}${own('4 nights 3 off')}</p>`,
  app: 'It has 4 on / 4 off, 2 days / 2 nights / 4 off and alternating weeks ready to use. For anything else, add your own phases in order and set where they start.',
};
export const HUB_GROUPS = [
  { path: `${TOOL_PATH}/12-hour`, name: '12-hour shift schedules', text: 'Rotating and fixed patterns by nights in a row and weekends off.' },
  { path: `${TOOL_PATH}/8-hour`, name: '8-hour shift schedules', text: 'Days, evenings and nights with three crews or four.' },
  { path: `${TOOL_PATH}/firefighter`, name: 'Firefighter shift schedules', text: '24/48, 48/96, Kelly days and FDNY tours, with overtime limits.' },
];

for (const pattern of SHIFT_PATTERNS) {
  if (pattern.hasPage !== (pattern.slug in SHIFT_PAGES)) throw new Error(`Shift pattern "${pattern.slug}": hasPage and shift-pages.ts disagree.`);
}
