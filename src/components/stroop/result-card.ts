/**
 * The card a visitor keeps: this round, or just woken beside wide awake once
 * both exist, drawn on a 1200 x 630 canvas in the site's colors.
 */
import { SCREEN_INKS, STROOP_PAGE } from '../../data/stroop';
import { ms, VERSION_NAMES } from '../../lib/tools/stroop';
import { compareText, type Comparison, type Round } from '../../lib/tools/wake-rounds';

const FONT = '"Nunito Variable", "Arial", sans-serif';
const TEXT = '#f5f2fa', DIM = '#adadcc', AMBER = '#fabf59';
const WOKE = '#7f7fd0', AWAKE = '#fabf59';

/** What the card says, as text for people who cannot see it. */
export function cardLabel(round: Round, comparison: Comparison | null): string {
  if (comparison) return compareText(comparison);
  const { effect } = round.stroop;
  return effect === null ? 'Stroop round without a measurable effect' : `Stroop effect ${ms(effect)} a word`;
}

export async function drawCard(canvas: HTMLCanvasElement, round: Round, comparison: Comparison | null): Promise<void> {
  try {
    await Promise.all([document.fonts.load(`800 40px ${FONT}`), document.fonts.load(`600 30px ${FONT}`)]);
    await document.fonts.ready;
  } catch { /* Drawn in the fallback face. */ }
  const c = canvas.getContext('2d');
  if (!c) return;
  const text = (value: string, x: number, y: number, size: number, color = TEXT, weight = 800, align: CanvasTextAlign = 'left') => {
    c.font = `${weight} ${size}px ${FONT}`;
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(value, x, y);
    return c.measureText(value).width;
  };
  const bar = (x: number, y: number, width: number, height: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, Math.max(6, width), height, [0, 6, 6, 0]);
    c.fill();
  };
  c.fillStyle = '#121229';
  c.fillRect(0, 0, 1200, 630);
  SCREEN_INKS.forEach((ink, i) => { c.fillStyle = ink.hex; c.fillRect(i * 300, 0, 300, 12); });

  if (comparison) {
    text('Just woken vs wide awake', 70, 100, 50);
    text(`Stroop test, ${VERSION_NAMES[comparison.version]}`, 70, 142, 27, DIM, 600);
    const height = 400 / comparison.rows.length;
    comparison.rows.forEach((row, i) => {
      const y = 172 + i * height + (height - 92) / 2;
      const top = Math.max(row.woke, row.awake) || 1;
      text(row.label, 70, y + 56, 29, TEXT, 700);
      ([['Just woken', row.woke, row.wokeText, WOKE], ['Wide awake', row.awake, row.awakeText, AWAKE]] as const).forEach(([name, value, label, color], j) => {
        const line = y + j * 46;
        text(name, 575, line + 32, 23, DIM, 600, 'right');
        bar(595, line + 8, (value / top) * 380, 32, color);
        text(label, 595 + Math.max(6, (value / top) * 380) + 16, line + 34, 29);
      });
    });
  } else {
    const s = round.stroop;
    const when = round.when === 'woke' ? ', just woken' : round.when === 'awake' ? ', wide awake' : '';
    text(`Stroop test, ${VERSION_NAMES[round.version]}${when}`, 70, 100, 36, DIM, 700);
    if (s.effect !== null) {
      text(ms(s.effect), 66, 250, 148, AMBER, 900);
      text(s.effect > 0 ? 'is what each clashing word cost me' : 'is my Stroop effect this time', 70, 306, 36);
      const top = Math.max(s.match!, s.clash!);
      ([['Matching', s.match!, WOKE], ['Clashing', s.clash!, '#e07850']] as const).forEach(([name, value, color], i) => {
        const y = 346 + i * 54;
        text(name, 70, y + 32, 28, DIM, 600);
        bar(215, y + 6, (value / top) * 620, 36, color);
        text(ms(value), 215 + (value / top) * 620 + 16, y + 35, 30);
      });
      if (s.errors !== null) text(s.errors === 1 ? 'wrong answer' : 'wrong answers', 70 + text(String(s.errors), 70, 520, 46) + 14, 520, 28, DIM, 600);
    } else {
      text('No effect measured', 70, 220, 84, AMBER, 900);
      text(`${s.errors} wrong answers in ${round.count}`, 70, 280, 36);
    }
  }
  text(`wakesharp.app${STROOP_PAGE.path}`, 70, 600, 27, DIM, 600);
  text('WakeSharp', 1130, 600, 30, TEXT, 800, 'right');
}
