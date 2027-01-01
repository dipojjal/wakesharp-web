/**
 * Which built pages belong in the sitemap, and the <priority> and <lastmod>
 * each one carries. astro.config.mjs passes these to `@astrojs/sitemap`; the
 * tests import them so a new noindex route cannot land without an explicit
 * include/exclude decision.
 *
 * Pages that are never generated (drafts, future-dated posts) are already
 * absent - see src/lib/blog.ts. This list is only the pages that ARE built
 * and still must not be offered to crawlers.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SITE } from '../config/site';
import { DEFAULT_LOCALE, enabledLocales, localeByPath } from '../i18n/config';
import { localePath } from '../i18n/routes';
import { PRIVACY } from '../templates/legal-copy';

// The email unsubscribe page: English-only URL, noindex, useless without its token.
const EXCLUDED_PATHS = new Set<string>(['/unsubscribe']);

for (const locale of enabledLocales()) {
  // 303 destinations after the contact form; they carry noindex in the head.
  for (const path of ['/contact-sent', '/contact-error', '/download'] as const) {
    EXCLUDED_PATHS.add(localePath(locale, path));
  }
  // Share-link decoder shells, noindex in every language: vercel.json rewrites
  // every /c/:payload onto the one file, and the bare page decodes nothing.
  // /o, the lifecycle email and push landing page, is one more.
  for (const path of ['/c', '/p', '/g', '/o'] as const) {
    EXCLUDED_PATHS.add(localePath(locale, path));
  }
  // Localized legal wrappers canonicalize to the English page, so listing them
  // would advertise a duplicate.
  if (locale.code !== DEFAULT_LOCALE) {
    EXCLUDED_PATHS.add(localePath(locale, '/privacy'));
    EXCLUDED_PATHS.add(localePath(locale, '/terms'));
  }
}

/** Absolute page URL as `@astrojs/sitemap` hands it to `filter`. */
export function includeInSitemap(page: string): boolean {
  const path = new URL(page).pathname.replace(/\/+$/, '') || '/';
  return !EXCLUDED_PATHS.has(path);
}

/** `https://…/es/blog/x` → ['/es', '/blog/x']. English pages have no prefix. */
function splitLocale(page: string): [prefix: string, path: string] {
  const pathname = new URL(page).pathname.replace(/\/+$/, '') || '/';
  const [, first = '', ...rest] = pathname.split('/');
  const locale = localeByPath(first);
  if (!locale || locale.code === DEFAULT_LOCALE) return ['', pathname];
  return [`/${first}`, `/${rest.join('/')}`];
}

const PRIORITY: Record<string, number> = {
  '/': 1,
  '/blog': 0.8,
  '/support': 0.6,
  '/contact': 0.5,
  '/privacy': 0.3,
  '/terms': 0.3,
  '/account/delete': 0.3,
  '/about': 0.5,
  '/features': 0.6,
};

/**
 * <priority> by page type, the same in every language; posts, landing pages and
 * comparisons are 0.7 and
 * anything unlisted gets the protocol default, 0.5. Google ignores the tag.
 */
export function sitemapPriority(page: string): number {
  const [, path] = splitLocale(page);
  return PRIORITY[path] ?? (/^\/(blog|features|compare)\//.test(path) ? 0.7 : 0.5);
}

const MODIFIED_TIME = /<meta property="article:modified_time" content="([^"]+)"/;

/** A built post's own article:modified_time, i.e. updatedDate ?? pubDate (BlogPostLayout). */
function postModified(file: string): Date {
  const match = MODIFIED_TIME.exec(readFileSync(file, 'utf8'));
  if (!match) throw new Error(`${file} has no article:modified_time meta`);
  return new Date(match[1]);
}

const FEATURE_MODIFIED = /"dateModified":"(\d{4}-\d{2}-\d{2})"/;

/**
 * A built feature page's own updatedDate, which FeaturePage writes into its
 * WebPage JSON-LD (scripts/build-feature-pages.mjs sets it). Read at 17:00 UTC,
 * the time of day the hand-set stamps below use.
 */
function featureModified(file: string): Date {
  const match = FEATURE_MODIFIED.exec(readFileSync(file, 'utf8'));
  if (!match) throw new Error(`${file} has no dateModified`);
  return new Date(`${match[1]}T17:00:00Z`);
}

/** The latest `modified` among the pages built in `dir`. */
function newest(dir: string, modified: (file: string) => Date): Date {
  const pages = readdirSync(dir).filter((f) => f.endsWith('.html'));
  return new Date(Math.max(...pages.map((f) => modified(join(dir, f)).getTime())));
}

/**
 * <lastmod>, only where the site records when a page changed: a post's
 * modified time, a blog index's newest post, a feature page's updatedDate, the
 * feature hub's newest page, the legal pages' stamped dates and the hand-set
 * stamps below. Every other page gets none rather than a guess - Google stops
 * trusting lastmod on a site whose dates turn out to be wrong. Reads the built
 * pages, so `distDir` must already hold them (true when @astrojs/sitemap runs).
 */
export function sitemapLastmod(page: string, distDir: string): Date | undefined {
  const [prefix, path] = splitLocale(page);
  // 2026-12-02: every homepage's hero shows App Store frame 03 (the mission tiles) and its gallery
  // the current listing frames; the English hero leads with missions. /press offers the same frames.
  if (path === '/' || path === '/press') return new Date('2026-12-02T17:00:00Z');
  // 2026-11-13: the English support page's guide list shows the posts' new headlines.
  if (path === '/support' && prefix === '') return new Date('2026-11-13T17:00:00Z');
  // 2026-11-07: the bold store screenshots, the 2.29 in-app screens and the $29.99 yearly price.
  if (path === '/support' || path === '/compare/wakesharp-vs-alarmy') return new Date('2026-11-07T17:00:00Z');
  // 2026-12-30: the shift schedule maker and its pattern pages.
  if (path === '/tools/shift-schedule' || path.startsWith('/tools/shift-schedule/')) return new Date('2026-12-30T17:00:00Z');
  // 2026-12-31: the Stroop test.
  if (path === '/tools/stroop-test') return new Date('2026-12-31T17:00:00Z');
  // 2027-01-01: the suhoor tool and its city pages.
  if (path === '/tools/sehri-time' || path.startsWith('/tools/sehri-time/')) return new Date('2027-01-01T17:00:00Z');
  if (path === '/about') return new Date('2026-10-23T16:00:00Z');
  if (path === '/privacy') return new Date(PRIVACY.lastUpdated);
  if (path === '/terms') return new Date(SITE.lastUpdated);
  if (path.startsWith('/features/')) return featureModified(join(distDir, `${prefix}${path}.html`));
  // The hub lists every feature page in its language, with its title and description.
  if (path === '/features') return newest(join(distDir, prefix, 'features'), featureModified);
  if (path.startsWith('/blog/')) return postModified(join(distDir, `${prefix}${path}.html`));
  // Each language's index lists exactly its own live posts: the files built here.
  if (path === '/blog') return newest(join(distDir, prefix, 'blog'), postModified);
  return undefined;
}
