/**
 * The Stroop rounds saved on the device, and just woken beside wide awake.
 * No DOM.
 */
import { LENGTHS, LIST_LENGTH, ms, type ListScore, type Score, type Version } from './stroop';

/* ---- Saved rounds ---- */

export type When = '' | 'woke' | 'awake';
export const WHEN_NAMES: Record<Exclude<When, ''>, string> = { woke: 'Just woke up', awake: 'Wide awake' };
/** Milliseconds for each word. All null when too few answers were right; errors are null when nobody counted them. */
export interface StroopSummary { match: number | null; clash: number | null; effect: number | null; errors: number | null }
export interface Round { id: string; at: number; when: When; version: Version; count: number; stroop: StroopSummary }
export const MOST_ROUNDS = 30;

export const summarize = (s: Score): StroopSummary =>
  s.effect === null ? { match: null, clash: null, effect: null, errors: s.errors } : { match: s.match.mean, clash: s.clash.mean, effect: s.effect, errors: s.errors };
export const summarizeLists = (s: ListScore): StroopSummary =>
  ({ match: s.matchMs / LIST_LENGTH, clash: s.clashMs / LIST_LENGTH, effect: s.perWord, errors: s.errors });

const isNumber = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const isCount = (x: unknown): x is number => Number.isInteger(x) && (x as number) >= 0;
const numberOrNull = (x: unknown): boolean => x === null || isNumber(x);
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
function validRound(r: unknown): r is Round {
  if (!isObject(r)) return false;
  const { id, at, when, version, count, stroop } = r;
  return typeof id === 'string' && /^[a-z0-9-]{1,40}$/.test(id) && isNumber(at) && at > 0
    && (when === '' || when === 'woke' || when === 'awake')
    && (version === 'colors' || version === 'numbers' || version === 'aloud')
    && (LENGTHS as readonly unknown[]).includes(count)
    && isObject(stroop) && ['match', 'clash', 'effect'].every((k) => numberOrNull(stroop[k])) && (stroop.errors === null || isCount(stroop.errors))
    && (stroop.effect === null) === (stroop.match === null) && (stroop.effect === null) === (stroop.clash === null);
}
/** What storage gave back, newest first, without anything that is not a round. */
export function readRounds(saved: string | null): Round[] {
  try {
    const list: unknown = JSON.parse(saved ?? '[]');
    return Array.isArray(list) ? list.filter(validRound).sort((a, b) => b.at - a.at).slice(0, MOST_ROUNDS) : [];
  } catch { return []; }
}

/* ---- Just woken beside wide awake ---- */

export interface CompareRow { key: 'word' | 'errors'; label: string; woke: number; awake: number; wokeText: string; awakeText: string }
export interface Comparison { version: Version; rounds: { woke: number; awake: number }; rows: CompareRow[] }

/**
 * The averages under each tag, within one version. A row needs a value on both
 * sides, so mistakes nobody counted never get in. The time for a word comes
 * first. Null while there is nothing to compare.
 */
export function compare(rounds: readonly Round[], version: Version): Comparison | null {
  const tagged = (when: When) => rounds.filter((r) => r.version === version && r.when === when);
  const woke = tagged('woke'), awake = tagged('awake');
  if (!woke.length || !awake.length) return null;
  const rows: CompareRow[] = [];
  const add = (key: CompareRow['key'], label: string, value: (r: Round) => number | null, text: (n: number) => string) => {
    const average = (side: Round[]) => {
      const values = side.map(value).filter(isNumber);
      return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
    };
    const a = average(woke), b = average(awake);
    if (a !== null && b !== null) rows.push({ key, label, woke: a, awake: b, wokeText: text(a), awakeText: text(b) });
  };
  add('word', 'Time for a word', (r) => (r.stroop.effect !== null ? (r.stroop.match! + r.stroop.clash!) / 2 : null), ms);
  add('errors', 'Wrong answers', (r) => (r.stroop.errors !== null ? (r.stroop.errors / r.count) * 100 : null), (n) => `${Math.round(n * 10) / 10}%`);
  return rows.length ? { version, rounds: { woke: woke.length, awake: awake.length }, rows } : null;
}
/** The version on the stage when it can be compared, else the latest one that can. */
export const comparedVersion = (rounds: readonly Round[], onStage: Version): Version =>
  compare(rounds, onStage) ? onStage : rounds.find((r) => compare(rounds, r.version))?.version ?? onStage;

export function compareText(c: Comparison): string {
  const [row] = c.rows;
  if (row.key === 'word') {
    // From the rounded figures, so that the sentence adds up.
    const gap = Math.round(row.woke) - Math.round(row.awake);
    const verdict = gap ? `: ${ms(Math.abs(gap))} ${gap > 0 ? 'slower' : 'faster'}` : ', the same';
    return `Just woken you needed ${row.wokeText} a word, wide awake ${row.awakeText.replace(' ms', '')}${verdict}.`;
  }
  return `${row.label}: ${row.wokeText} just woken, ${row.awakeText} wide awake.`;
}
/** What is still missing for a comparison. Empty when no round carries a tag. */
export function nextStep(rounds: readonly Round[], version: Version): string {
  const has = (when: When) => rounds.some((r) => r.version === version && r.when === when);
  if (has('woke') && has('awake')) return 'Finish a round under each and both show here.';
  if (has('awake')) return 'Play again right after your alarm tomorrow and both show here.';
  if (has('woke')) return 'Play again when you are wide awake and both show here.';
  return '';
}
