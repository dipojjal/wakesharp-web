/**
 * Dates and calendar-file text shared by the tools that lay out days: the shift
 * schedule maker and the sleep schedule planner. No DOM and no Intl, so the
 * build and every browser give the same text.
 *
 * Days are whole numbers since 1970-01-01 in UTC, so no time zone or clock
 * change can move one.
 */
export const DAY = 86_400_000;
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const mod = (n: number, m: number): number => ((n % m) + m) % m;
export const two = (n: number): string => String(n).padStart(2, '0');

export function toDay(iso: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const day = m ? Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / DAY : NaN;
  if (!Number.isFinite(day) || toIso(day) !== iso) throw new RangeError(`Not a date: ${iso}`);
  return day;
}
export const toIso = (day: number): string => new Date(day * DAY).toISOString().slice(0, 10);
/** 0 is Monday. */
export const weekday = (day: number): number => mod(day + 3, 7);

/** Text inside an .ics property, with its separators escaped. */
export const icsText = (s: string): string => s.replace(/([\\;,])/g, '\\$1');
/** Lines end in CRLF and break at 75 octets, continuing after a space (RFC 5545, 3.1). */
export function fold(line: string): string {
  const out: string[] = [];
  let part = '', size = 0;
  for (const ch of line) {
    const bytes = new TextEncoder().encode(ch).length;
    if (size + bytes > (out.length ? 74 : 75)) { out.push(part); part = ''; size = 0; }
    part += ch; size += bytes;
  }
  return [...out, part].join('\r\n ');
}
