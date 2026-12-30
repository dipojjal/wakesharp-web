/**
 * The <title> a page gets: the base, plus the site suffix only when the whole
 * thing still fits. Google shows roughly 60 characters of a title; past that it
 * truncates or rewrites it, and a long post title with " - WakeSharp" appended
 * is exactly what used to push 34 of 35 posts over (median 78).
 *
 * Counted in characters (code points), as a results page shows them.
 */
export const TITLE_MAX = 60;

export function pageTitle(base: string, suffix: string, max = TITLE_MAX): string {
  const full = base + suffix;
  return [...full].length <= max ? full : base;
}

/**
 * Search titles for the few pages whose own copy reads the same in another
 * language ("Contact" in English and French, "Despertador online" in Spanish and
 * Portuguese, the English name "WakeSharp Sharpness Score" in seven), which gave
 * different pages one <title>. Keyed by root-relative path, locale prefix
 * included. Values are whole titles, brand included, up to TITLE_MAX characters.
 *
 * Only <title> and the social card read this; the H1, breadcrumb and structured
 * data keep the page's copy. An entry wins over the catalog, so remove it when
 * that page's own title changes. Every other page is titled by its copy.
 */
export const SEARCH_TITLES: Readonly<Record<string, string>> = {
  '/fr/contact': 'Nous contacter - WakeSharp',
  '/de/features/sharpness-score': 'Sharpness Score: dein täglicher Wachheitswert - WakeSharp',
  '/hi/features/sharpness-score': 'Sharpness Score: ऐप में रोज़ का स्कोर - WakeSharp',
  '/id/features/sharpness-score': 'Sharpness Score: skor harian di aplikasi - WakeSharp',
  '/ja/features/sharpness-score': 'Sharpness Score：アプリ内の毎日のスコア - WakeSharp',
  '/pt-br/features/sharpness-score': 'Sharpness Score: pontuação diária no aplicativo - WakeSharp',
  '/uk/features/sharpness-score': 'Sharpness Score: щоденний результат у застосунку - WakeSharp',
  '/pt-br/tools/caffeine-calculator': 'Calculadora de cafeína e sono | WakeSharp',
  '/pt-br/tools/online-alarm-clock': 'Despertador online no navegador | WakeSharp',
  '/uk/tools/online-alarm-clock': 'Онлайн-будильник у браузері | WakeSharp',
};

export function searchTitle(path: string, title: string): string {
  return SEARCH_TITLES[path] ?? title;
}
