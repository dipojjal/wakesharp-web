/**
 * The calendar alarm's rules as the apps apply them, and the drawings of them
 * on /features/google-calendar-alarm: a morning in the calendar, the alarm time
 * and the app's calendar alarm card.
 *
 * The build prints the first state with these functions and the browser redraws
 * it with the same ones. Nothing here imports, reads the clock or touches the
 * DOM.
 */
export interface AgendaEvent {
  title: string;
  /** Minutes after midnight, or null for an all-day event. */
  start: number | null;
  /** In minutes. */
  length?: number;
  calendar: 'google' | 'outlook';
  declined?: boolean;
}
type TimedEvent = AgendaEvent & { start: number };

export type Alarm =
  | { kind: 'event'; time: number; event: TimedEvent }
  /** Nothing scheduled, and "Still wake me at" is on. */
  | { kind: 'fallback'; time: number }
  | { kind: 'none' };

/** The choices of "Wake me before", in minutes. */
export const LEADS = [30, 45, 60, 75, 90, 105, 120];
const NOON = 720;

const isTimed = (event: AgendaEvent): event is TimedEvent => event.start !== null;

/** The event the alarm belongs to: the day's first that starts before noon, and whose alarm still falls on that day. */
export function firstEvent(events: AgendaEvent[], lead: number): TimedEvent | null {
  const counting = events.filter(isTimed).filter((e) => !e.declined && e.start < NOON && e.start >= lead);
  return counting.sort((a, b) => a.start - b.start)[0] ?? null;
}

/** `fallback` is the "Still wake me at" time, or null while "Nothing scheduled?" is off. */
export function alarmFor(events: AgendaEvent[], lead: number, fallback: number | null): Alarm {
  const event = firstEvent(events, lead);
  if (event) return { kind: 'event', time: event.start - lead, event };
  return fallback === null ? { kind: 'none' } : { kind: 'fallback', time: fallback };
}

/** 390 is "6:30 AM". */
export function clock(minutes: number): string {
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}
const alarmClock = (alarm: Alarm): string => (alarm.kind === 'none' ? 'No alarm' : clock(alarm.time));

const escape = (text: string): string => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/* ---- The calendar ---- */

export interface AgendaDay {
  /** Shown over the column, e.g. "Mon". */
  name?: string;
  events: AgendaEvent[];
  lead: number;
  /** Where the named event stood before it was moved. */
  ghost?: { start: number; length: number };
}

/** One column per day between two full hours. The first event is solid; what does not count is dimmed and, with room for it, says so. */
export function renderAgenda(days: AgendaDay[], from: number, to: number): string {
  const block = (start: number, length: number) => `--at:${start - from * 60};--len:${length}`;
  const tag = (text: string) => `<em>${text}</em>`;

  const timed = ({ name, events, lead, ghost }: AgendaDay) => {
    const list = events.filter(isTimed).sort((a, b) => a.start - b.start);
    const first = firstEvent(events, lead);
    const end = (e: TimedEvent) => e.start + (e.length ?? 30);
    const items = list.map((e) => {
      // Two events at once stand side by side, as in a calendar.
      const together = list.filter((o) => o.start < end(e) && end(o) > e.start);
      const kind = e === first ? 'ca-first' : e.declined ? 'ca-off ca-declined' : 'ca-later';
      const shared = together.length > 1;
      const note = shared || days.length > 1 ? '' : e === first ? tag('First event') : e.declined ? tag('Doesn’t count') : '';
      return `<li class="ca-event ca-${e.calendar} ${kind}${shared ? ' ca-shared' : ''}" style="${block(e.start, e.length ?? 30)};--lane:${together.indexOf(e)};--lanes:${together.length}">${name ? `<span class="sr-only">${escape(name)}: </span>` : ''}<b>${escape(e.title)}</b> <span>${clock(e.start)}</span>${note}</li>`;
    });
    if (ghost) items.unshift(`<li class="ca-ghost" style="${block(ghost.start, ghost.length)}">was ${clock(ghost.start)}</li>`);
    return `<ul class="ca-day">${items.join('')}</ul>`;
  };

  const allDay = days.map((day) => day.events.filter((e) => !isTimed(e)));
  const names = days.some((day) => day.name) ? `<i></i>${days.map((day) => `<span class="ca-name" aria-hidden="true">${escape(day.name ?? '')}</span>`).join('')}` : '';
  const top = allDay.some((events) => events.length)
    ? `<span class="ca-hour-name">All day</span>${allDay.map((events) => `<ul class="ca-allday">${events.map((e) => `<li class="ca-event ca-off"><b>${escape(e.title)}</b>${tag('Doesn’t count')}</li>`).join('')}</ul>`).join('')}`
    : '';
  const hours = Array.from({ length: to - from + 1 }, (_, i) => `<span style="--at:${i * 60}">${(from + i) % 12 || 12} ${from + i < 12 ? 'AM' : 'PM'}</span>`).join('');
  return `<div class="ca-agenda" style="--days:${days.length};--span:${(to - from) * 60}">${names}${top}<div class="ca-hours" aria-hidden="true">${hours}</div>${days.map(timed).join('')}</div>`;
}

/* ---- The alarm ---- */

/** The time the phone will ring, and the time it would have rung before the event moved. */
export function renderTime(alarm: Alarm, was?: Alarm): string {
  const before = was && was.kind !== 'none' && alarmClock(was) !== alarmClock(alarm) ? `was ${alarmClock(was)}` : '';
  const note = alarm.kind === 'none'
    ? 'Days without a morning event are skipped. Sleep in.'
    : alarm.kind === 'fallback' ? 'Nothing scheduled, so it rings at your own time.' : before;
  return `<p class="ca-time${alarm.kind === 'none' ? ' ca-silent' : ''}">${alarmClock(alarm)}</p><p class="ca-note${note === before ? ' ca-was' : ''}">${note || '&nbsp;'}</p>`;
}

const GLYPH = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M11 20H5.5A2.5 2.5 0 0 1 3 17.5v-11A2.5 2.5 0 0 1 5.5 4h12A2.5 2.5 0 0 1 20 6.5V10M3 8.5h17"/><circle cx="17.5" cy="17.5" r="4.5"/><path d="M17.5 15.4v2.3l1.5.9"/></svg>';

/** The card the app's Alarms screen shows for it (src/assets/store/2.29/en/home.webp). The switch is part of the drawing. */
export function renderCard(alarm: Alarm, lead: number, day: string): string {
  const next = alarm.kind === 'none' ? `No alarm on ${day}` : `${day} ${clock(alarm.time)}${alarm.kind === 'event' ? ` · ${escape(alarm.event.title)}` : ''}`;
  return `<div class="ca-card"><div><p class="ca-card-name">${GLYPH}Calendar alarm</p><p class="ca-card-rule">${lead} min before your first event</p><p class="ca-card-next">${next}</p></div><span class="ca-switch" aria-hidden="true"></span></div>`;
}

/** Alarm times side by side, each under its day or setting. */
export function renderStrip(cells: { label: string; alarm: Alarm }[]): string {
  return `<ul class="ca-strip">${cells.map(({ label, alarm }) => `<li class="${alarm.kind === 'none' ? 'ca-silent' : ''}"><span>${escape(label)}</span> <b>${alarmClock(alarm)}</b></li>`).join('')}</ul>`;
}

/** What a screen reader hears after a change. */
export function alarmText(alarm: Alarm, lead: number): string {
  if (alarm.kind === 'none') return 'No alarm. Days without a morning event are skipped.';
  if (alarm.kind === 'fallback') return `Alarm at ${clock(alarm.time)}. Nothing is scheduled.`;
  return `Alarm at ${clock(alarm.time)}, ${lead} minutes before ${alarm.event.title} at ${clock(alarm.event.start)}.`;
}
