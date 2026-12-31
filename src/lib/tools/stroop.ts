/**
 * The Stroop test: the words of a round, its score, the sentences and drawings
 * of a result, and the answer file. No DOM, no Intl and no clock, so the build
 * and the browser give the same text.
 *
 * A word is a pair of numbers from 0 to 3: what it says and the ink it is in,
 * counted along SCREEN_INKS. In the number version they are the digit and how
 * many of it there are, each less one. It matches when the two are equal.
 */
import { SCREEN_INKS } from '../../data/stroop';

export type Version = 'colors' | 'numbers' | 'aloud';
export type Kind = 'match' | 'clash';
export type Random = () => number;
export interface Stimulus { word: number; ink: number }
export interface Trial extends Stimulus { answer: number; ms: number }

export const VERSION_NAMES: Record<Version, string> = { colors: 'Colors', numbers: 'Numbers', aloud: 'Out loud' };
export const LENGTHS = [40, 96] as const;
export const LIST_LENGTH = 40;
/** The word on the stage when the page opens: GREEN in blue. */
export const FIRST_WORD: Stimulus = { word: 2, ink: 1 };
/** Answers outside these are left out of the averages. */
export const FASTEST = 200;
export const SLOWEST = 5000;
/** Correct answers of each kind an effect needs. */
export const ENOUGH = 10;
/** A list read faster than this was not read: 200 ms a word. */
export const FASTEST_LIST = 8000;

export const kindOf = (s: Stimulus): Kind => (s.word === s.ink ? 'match' : 'clash');
export const pick = <T>(items: readonly T[], random: Random): T => items[Math.floor(random() * items.length)];
export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
/** A random order in which no item directly follows one it is the `same` as. */
function arrange<T>(pool: readonly T[], same: (a: T, b: T) => boolean, random: Random, before?: T): T[] {
  for (;;) {
    const left = [...pool];
    const out: T[] = [];
    while (left.length) {
      const last = out.at(-1) ?? before;
      const open = left.map((_, i) => i).filter((i) => last === undefined || !same(left[i], last));
      if (!open.length) break;
      out.push(...left.splice(pick(open, random), 1));
    }
    // The last few can all be alike. Then it starts over.
    if (!left.length) return out;
  }
}
const same = (a: Stimulus, b: Stimulus): boolean => a.word === b.word && a.ink === b.ink;

/** `count` words of one kind, every ink and every word equally often. `count` is a multiple of 4. */
function ofKind(kind: Kind, count: number, random: Random): Stimulus[] {
  const shifts: number[] = [];
  while (shifts.length < count / 4) shifts.push(...(kind === 'match' ? [0] : shuffle([1, 2, 3], random)));
  return shifts.slice(0, count / 4).flatMap((shift) => [0, 1, 2, 3].map((ink) => ({ word: (ink + shift) % 4, ink })));
}
/** The scored words: half matching, half clashing, never the same word in the same ink twice in a row. */
export const buildTrials = (count: number, random: Random, before?: Stimulus): Stimulus[] =>
  arrange([...ofKind('match', count / 2, random), ...ofKind('clash', count / 2, random)], same, random, before);

/** A clashing word to learn the rule on. */
export function practiceWord(random: Random): Stimulus {
  const ink = Math.floor(random() * 4);
  return { ink, word: (ink + 1 + Math.floor(random() * 3)) % 4 };
}
/** Another word of the same kind, for one that was on the stage when the visitor left. */
export function replacement(trials: readonly Stimulus[], i: number, random: Random): Stimulus {
  const avoid = [trials[i], trials[i - 1], trials[i + 1]].filter(Boolean);
  const all = [0, 1, 2, 3].flatMap((word) => [0, 1, 2, 3].map((ink) => ({ word, ink })));
  return pick(all.filter((s) => kindOf(s) === kindOf(trials[i]) && !avoid.some((a) => same(a, s))), random);
}
/** Out loud: 40 matching words, then 40 clashing ones. Each ink stands ten times in a list and never directly after itself. */
export function buildLists(random: Random): [Stimulus[], Stimulus[]] {
  const list = (kind: Kind) => arrange(ofKind(kind, LIST_LENGTH, random), (a, b) => a.ink === b.ink, random);
  return [list('match'), list('clash')];
}

/* ---- Score ---- */

export interface KindScore { asked: number; correct: number; errors: number; /** Correct answers in the average. */ counted: number; mean: number | null }
export interface Score {
  match: KindScore;
  clash: KindScore;
  errors: number;
  /** Wrong answers to a clashing word that were the word itself. */
  readTheWord: number;
  /** Answers too fast or too slow for the averages. */
  leftOut: number;
  /** Clashing mean minus matching mean, with the range two standard errors either side. Null with too few correct answers. */
  effect: number | null;
  low: number | null;
  high: number | null;
}
const inRange = (t: Trial): boolean => t.ms >= FASTEST && t.ms <= SLOWEST;
export const isCorrect = (t: Trial): boolean => t.answer === t.ink;
export const isCounted = (t: Trial): boolean => isCorrect(t) && inRange(t);
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

export function score(trials: readonly Trial[]): Score {
  const times: Record<Kind, number[]> = { match: [], clash: [] };
  const of = (kind: Kind): KindScore => {
    const asked = trials.filter((t) => kindOf(t) === kind);
    times[kind] = asked.filter(isCounted).map((t) => t.ms);
    const correct = asked.filter(isCorrect).length;
    return { asked: asked.length, correct, errors: asked.length - correct, counted: times[kind].length, mean: times[kind].length ? mean(times[kind]) : null };
  };
  const match = of('match');
  const clash = of('clash');
  const base = {
    match, clash,
    errors: match.errors + clash.errors,
    readTheWord: trials.filter((t) => !isCorrect(t) && t.answer === t.word).length,
    leftOut: trials.filter((t) => !inRange(t)).length,
  };
  if (match.counted < ENOUGH || clash.counted < ENOUGH) return { ...base, effect: null, low: null, high: null };
  const effect = clash.mean! - match.mean!;
  const squaredError = (xs: number[]) => { const m = mean(xs); return xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1) / xs.length; };
  const either = 2 * Math.sqrt(squaredError(times.match) + squaredError(times.clash));
  return { ...base, effect, low: effect - either, high: effect + either };
}

export interface ListScore { matchMs: number; clashMs: number; /** Clashing list minus matching list. */ difference: number; perWord: number; /** Nobody wrote the mistakes down. */ errors: null }
export const tooQuick = (ms: number): boolean => ms < FASTEST_LIST;
export const scoreLists = (matchMs: number, clashMs: number): ListScore =>
  ({ matchMs, clashMs, difference: clashMs - matchMs, perWord: (clashMs - matchMs) / LIST_LENGTH, errors: null });

/* ---- Words ---- */

export function thousands(n: number): string {
  const digits = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, ',');
  return (Math.round(n) < 0 ? '−' : '') + digits;
}
export const ms = (n: number): string => `${thousands(n)} ms`;
export const seconds = (n: number): string => `${(n / 1000).toFixed(1)} s`;
export const signed = (n: number, text: string): string => (n > 0 ? `+${text}` : text);

export interface ResultText { headline: string; lines: string[] }
export function resultText(s: Score, version: Exclude<Version, 'aloud'>): ResultText {
  const words = version === 'numbers' ? 'digits' : 'words';
  const total = s.match.asked + s.clash.asked;
  const range = s.effect === null ? '' : `${thousands(s.low!)} to ${ms(s.high!)}`;
  const lines: string[] = [];
  let headline: string;
  if (s.effect === null) {
    headline = Math.min(s.match.correct, s.clash.correct) < ENOUGH
      ? 'Too few correct answers to measure your effect'
      : 'Too many answers were too fast or too slow to measure your effect';
  } else if (s.low! > 0) {
    headline = `The clashing ${words} cost you ${ms(s.effect)} each`;
    lines.push(`A round of ${total} pins that down to somewhere from ${range} (95% range).`);
  } else {
    headline = Math.round(s.effect) > 0 ? `The clashing ${words} cost you ${ms(s.effect)} each` : `The clashing ${words} did not slow you down this time`;
    if (s.high! < 0) lines.push(`You were ${ms(-s.effect)} faster on them (95% range ${range}).`);
    else {
      const longer = Math.max(...LENGTHS);
      lines.push(total < longer
        ? `This round is too short to tell your effect from chance (95% range ${range}). Play the ${version === 'numbers' ? `round of ${longer}` : `${longer}-word round`}.`
        : `This round can’t tell your effect from chance (95% range ${range}). Play it again and compare the two.`);
    }
  }
  if (!s.errors) lines.push(`All ${total} answers right.`);
  else if (s.readTheWord) lines.push(`On ${s.readTheWord} of the ${s.clash.asked} clashing ${words} you tapped ${version === 'numbers' ? 'the digit instead of how many there were' : 'the word instead of the ink'}.`);
  if (s.leftOut) lines.push(`${s.leftOut} ${s.leftOut === 1 ? 'answer' : 'answers'} under 0.2 or over 5 seconds left out of the averages.`);
  return { headline, lines };
}
export function listText(s: ListScore): ResultText {
  const tenths = Math.round(s.difference / 100);
  const by = `${(Math.abs(tenths) / 10).toFixed(1)} seconds`;
  if (!tenths) return { headline: 'Both lists took you the same time', lines: [] };
  return {
    headline: `The clashing list took you ${by} ${tenths > 0 ? 'longer' : 'less'}`,
    lines: [`That is ${ms(Math.abs(s.perWord))} ${tenths > 0 ? 'more' : 'less'} for each word.`],
  };
}

/* ---- Drawings ---- */

/** The words of a stimulus on the stage. Colors: one word in ink. Numbers: the digit, as often as `ink` says. */
export function stimulusHtml(s: Stimulus, version: Version): string {
  if (version === 'numbers') return `<span class="st-digits">${`<b>${s.word + 1}</b>`.repeat(s.ink + 1)}</span>`;
  return `<span style="color:${SCREEN_INKS[s.ink].hex}">${SCREEN_INKS[s.word].name.toUpperCase()}</span>`;
}
/** The averages and the mistakes above the dots. */
export function renderFigures(s: Score, version: Exclude<Version, 'aloud'>): string {
  const words = version === 'numbers' ? 'digits' : 'words';
  const figure = (label: string, value: string) => `<div><dt>${label}</dt><dd>${value}</dd></div>`;
  return figure(`Matching ${words}`, s.match.mean === null ? '–' : ms(s.match.mean))
    + figure(`Clashing ${words}`, s.clash.mean === null ? '–' : ms(s.clash.mean))
    + figure('Wrong answers', `${s.errors} of ${s.match.asked + s.clash.asked}`);
}
/** The ink of every word of a list in order, to check what somebody said. */
export const renderAnswers = (list: readonly Stimulus[]): string => list.map((s) => `<li>${SCREEN_INKS[s.ink].name.toLowerCase()}</li>`).join('');

/** Said after a wrong first tap. */
export function correction(s: Stimulus, version: Version): string {
  if (version === 'numbers') return `The digit is ${s.word + 1}, but there ${s.ink ? `are ${s.ink + 1} of them` : 'is 1 of it'}. Tap ${s.ink + 1}.`;
  const ink = SCREEN_INKS[s.ink].name;
  return `The word says ${SCREEN_INKS[s.word].name.toUpperCase()}, but the ink is ${ink.toLowerCase()}. Tap ${ink}.`;
}

export interface Bar { label: string; value: number; text: string; color: string }
/** Horizontal bars from one zero line, each with its value at the end. */
export function renderBars(bars: readonly Bar[]): string {
  const top = Math.max(...bars.map((b) => b.value), 0) || 1;
  return `<dl class="st-bars">${bars.map((b) => `<div><dt>${b.label}</dt><dd><i style="width:${Math.max(0, (b.value / top) * 100).toFixed(1)}%;background:${b.color}"></i><b>${b.text}</b></dd></div>`).join('')}</dl>`;
}

export const KIND_COLORS: Record<Kind, string> = { match: '#7f7fd0', clash: '#e07850' };
const STAGE = '#121229', TEXT = '#f5f2fa', DIM = '#adadcc', RULE = '#3a3a63';

/**
 * Every answer as a dot, matching words above clashing ones, along a time axis:
 * wrong answers hollow, those left out of the averages faint. `width` is the
 * room it gets, so its text keeps its size on a phone.
 */
export function renderDots(trials: readonly Trial[], s: Score, version: Exclude<Version, 'aloud'>, width: number): string {
  const left = 10, right = width - 14;
  const shown = trials.filter(inRange).map((t) => t.ms);
  const min = shown.length ? Math.min(...shown) : 0;
  const max = shown.length ? Math.max(...shown) : 1000;
  const most = width < 460 ? 4 : 7;
  const step = [100, 200, 250, 500, 1000].find((n) => Math.ceil(max / n) - Math.floor(min / n) <= most) ?? 2000;
  const lo = Math.floor(min / step) * step;
  const hi = Math.max(lo + step, Math.ceil(max / step) * step);
  const x = (t: number) => (left + ((Math.min(hi, Math.max(lo, t)) - lo) / (hi - lo)) * (right - left)).toFixed(1);
  const words = version === 'numbers' ? 'digits' : 'words';
  const rows: Record<Kind, { label: number; mid: number }> = { match: { label: 15, mid: 46 }, clash: { label: 119, mid: 150 } };
  const name = (i: number) => (version === 'numbers' ? String(i + 1) : SCREEN_INKS[i].name);

  let out = '';
  for (let t = lo; t <= hi; t += step) {
    out += `<line x1="${x(t)}" x2="${x(t)}" y1="24" y2="178" stroke="${RULE}"/><text x="${x(t)}" y="196" fill="${DIM}" font-size="12" text-anchor="${t === lo ? 'start' : t === hi ? 'end' : 'middle'}">${thousands(t)}${t === hi ? ' ms' : ''}</text>`;
  }
  const seen: Record<Kind, number> = { match: 0, clash: 0 };
  for (const t of trials) {
    const kind = kindOf(t);
    // Spread over the row in a fixed order, so that equal times do not hide each other.
    const y = rows[kind].mid + (((seen[kind]++ * 5) % 9) - 4) * 4;
    const right = isCorrect(t);
    const said = version === 'numbers' ? `${t.ink + 1} × ${name(t.word)}` : `${name(t.word)} in ${name(t.ink).toLowerCase()}`;
    out += `<circle cx="${x(t.ms)}" cy="${y}" r="4.5" fill="${right ? KIND_COLORS[kind] : STAGE}" stroke="${right ? STAGE : KIND_COLORS[kind]}" stroke-width="${right ? 1.5 : 2}"${inRange(t) ? '' : ' opacity=".45"'}><title>${said}: ${ms(t.ms)}, ${right ? 'right' : `answered ${name(t.answer)}`}</title></circle>`;
  }
  if (s.effect !== null) {
    const a = x(s.match.mean!), b = x(s.clash.mean!);
    const end = Math.max(Number(a), Number(b));
    const room = right - end > 90;
    out += `<g stroke="${TEXT}" stroke-width="2" fill="none"><path d="M${a} 26V88"/><path d="M${b} 88V174"/><path d="M${a} 88H${b}"/></g><text x="${room ? end + 9 : Math.min(Number(a), Number(b)) - 9}" y="93" fill="${TEXT}" font-size="15" font-weight="800" text-anchor="${room ? 'start' : 'end'}">${signed(Math.round(s.effect), ms(s.effect))}</text>`;
  }
  for (const kind of ['match', 'clash'] as const) {
    out += `<text x="${left}" y="${rows[kind].label}" fill="${TEXT}" font-size="13" font-weight="700" stroke="${STAGE}" stroke-width="5" paint-order="stroke">${kind === 'match' ? 'Matching' : 'Clashing'} ${words}</text>`;
  }
  if (trials.some((t) => !isCorrect(t))) {
    out += `<circle cx="${right - 91}" cy="11" r="4.5" fill="${STAGE}" stroke="${DIM}" stroke-width="2"/><text x="${right}" y="15" fill="${DIM}" font-size="12" text-anchor="end">Wrong answer</text>`;
  }
  const label = `One dot for each of ${trials.length} answers. ${(['match', 'clash'] as const).map((kind) => `${kind === 'match' ? 'Matching' : 'Clashing'}: ${s[kind].correct} right, ${s[kind].errors} wrong${s[kind].mean === null ? '' : `, ${ms(s[kind].mean!)} on average`}`).join('. ')}.`;
  return `<svg viewBox="0 0 ${width} 202" width="${width}" height="202" role="img" aria-label="${label}">${out}</svg>`;
}

/* ---- Files ---- */

/** Every scored answer, for a lab report. In the number version `word` is the digit and `ink` how many there were. */
export function toCsv(trials: readonly Trial[], version: Exclude<Version, 'aloud'>): string {
  const name = (i: number) => (version === 'numbers' ? String(i + 1) : SCREEN_INKS[i].name.toLowerCase());
  const rows = trials.map((t, i) => [i + 1, version, name(t.word), name(t.ink), kindOf(t) === 'match' ? 'matching' : 'clashing', name(t.answer), isCorrect(t) ? 1 : 0, Math.round(t.ms), isCounted(t) ? 1 : 0]);
  return [['trial', 'version', 'word', 'ink', 'kind', 'answer', 'correct', 'ms', 'counted'], ...rows].map((row) => row.join(',')).join('\r\n') + '\r\n';
}
