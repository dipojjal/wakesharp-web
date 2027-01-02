import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { SITE } from '../../src/config/site';
import { includeInSitemap, sitemapLastmod, sitemapPriority } from '../../src/lib/sitemap';
import { PRIVACY } from '../../src/templates/legal-copy';

const url = (path: string): string => `https://wakesharp.app${path}`;

test('indexable marketing, legal, support and blog URLs stay in the sitemap', () => {
  for (const path of [
    '/',
    '/es',
    '/pt-br',
    '/privacy',
    '/terms',
    '/support',
    '/es/support',
    '/contact',
    '/ja/contact',
    '/account/delete',
    '/ar/account/delete',
    '/blog',
    '/es/blog',
    '/blog/sleep-inertia-why-you-wake-up-groggy',
    '/tr/blog/sleep-inertia-why-you-wake-up-groggy',
    '/about',
    '/features',
    '/features/math-alarm-clock',
    '/compare/wakesharp-vs-alarmy',
  ]) {
    assert.equal(includeInSitemap(url(path)), true, path);
  }
});

test('noindex, duplicate-canonical and decoder-shell URLs stay out', () => {
  for (const path of [
    '/contact-sent',
    '/fr/contact-error',
    '/es/privacy',
    '/pt-br/terms',
    '/c',
    '/p',
    '/de/c',
    '/uk/p',
    '/g',
    '/ja/g',
    '/o',
    '/de/o',
    '/ar/o',
    '/unsubscribe',
  ]) {
    assert.equal(includeInSitemap(url(path)), false, path);
  }
});

// Bing, Yandex, Naver and Seznam accept an IndexNow ping only while this file is
// served at the root and holds its own name. ClicksPal pings with the same key.
test('the IndexNow key file names itself', () => {
  const dir = new URL('../../public/', import.meta.url);
  const keys = readdirSync(dir).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  assert.equal(keys.length, 1);
  assert.equal(readFileSync(new URL(keys[0], dir), 'utf8').trim(), keys[0].replace('.txt', ''));
});

test('robots.txt and the document head advertise /sitemap.xml', () => {
  const robots = readFileSync(new URL('../../public/robots.txt', import.meta.url), 'utf8');
  assert.match(robots, /^Sitemap: https:\/\/wakesharp\.app\/sitemap\.xml$/m);
  const head = readFileSync(new URL('../../src/components/BaseHead.astro', import.meta.url), 'utf8');
  assert.match(head, /rel="sitemap" href="\/sitemap\.xml"/);
});

test('priority ranks by page type and is the same in every language', () => {
  for (const [path, priority] of [
    ['/', 1],
    ['/es', 1],
    ['/blog', 0.8],
    ['/ru/blog', 0.8],
    ['/blog/sleep-inertia-why-you-wake-up-groggy', 0.7],
    ['/tr/blog/alarm-reliability-checklist-tonight', 0.7],
    ['/support', 0.6],
    ['/ja/support', 0.6],
    ['/contact', 0.5],
    ['/privacy', 0.3],
    ['/terms', 0.3],
    ['/ar/account/delete', 0.3],
    ['/about', 0.5],
    ['/features', 0.6],
    ['/features/math-alarm-clock', 0.7],
    ['/compare/wakesharp-vs-alarmy', 0.7],
  ] as const) {
    assert.equal(sitemapPriority(url(path)), priority, path);
  }
});

test('lastmod comes from the built post or feature page, the newest page per index, and the stamps', () => {
  const dist = mkdtempSync(join(tmpdir(), 'sitemap-'));
  const post = (file: string, modified: string) => {
    mkdirSync(join(dist, file, '..'), { recursive: true });
    writeFileSync(join(dist, file), `<head><meta property="article:modified_time" content="${modified}" /></head>`);
  };
  const feature = (file: string, updated: string) => {
    mkdirSync(join(dist, file, '..'), { recursive: true });
    writeFileSync(
      join(dist, file),
      `<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebPage","dateModified":"${updated}"}]}</script>`,
    );
  };
  try {
    post('blog/old.html', '2026-08-01T23:00:00.000Z');
    post('blog/new.html', '2026-09-10T23:00:00.000Z');
    post('es/blog/old.html', '2026-08-15T23:00:00.000Z');
    feature('features/loud-alarm-clock.html', '2026-11-13');
    feature('features/math-alarm-clock.html', '2026-11-07');
    feature('es/features/object-scan-alarm.html', '2026-11-07');

    assert.equal(sitemapLastmod(url('/blog/old'), dist)?.toISOString(), '2026-08-01T23:00:00.000Z');
    assert.equal(sitemapLastmod(url('/es/blog/old'), dist)?.toISOString(), '2026-08-15T23:00:00.000Z');
    // An index changes when its newest post does, and only its own language counts.
    assert.equal(sitemapLastmod(url('/blog'), dist)?.toISOString(), '2026-09-10T23:00:00.000Z');
    assert.equal(sitemapLastmod(url('/es/blog'), dist)?.toISOString(), '2026-08-15T23:00:00.000Z');

    assert.equal(sitemapLastmod(url('/privacy'), dist)?.toISOString().slice(0, 10), PRIVACY.lastUpdated);
    assert.equal(sitemapLastmod(url('/terms'), dist)?.toISOString().slice(0, 10), SITE.lastUpdated);
    // A feature page carries its own updatedDate; a hub moves with its newest page, in its own language only.
    assert.equal(sitemapLastmod(url('/features/loud-alarm-clock'), dist)?.toISOString(), '2026-11-13T17:00:00.000Z');
    assert.equal(sitemapLastmod(url('/features/math-alarm-clock'), dist)?.toISOString(), '2026-11-07T17:00:00.000Z');
    assert.equal(sitemapLastmod(url('/es/features/object-scan-alarm'), dist)?.toISOString(), '2026-11-07T17:00:00.000Z');
    assert.equal(sitemapLastmod(url('/features'), dist)?.toISOString(), '2026-11-13T17:00:00.000Z');
    assert.equal(sitemapLastmod(url('/es/features'), dist)?.toISOString(), '2026-11-07T17:00:00.000Z');
    for (const path of ['/', '/es', '/press', '/support', '/es/support', '/compare/wakesharp-vs-alarmy']) {
      assert.equal(sitemapLastmod(url(path), dist)?.toISOString(), '2027-01-01T17:00:00.000Z', path);
    }
    assert.equal(sitemapLastmod(url('/about'), dist)?.toISOString(), '2026-10-23T16:00:00.000Z');
    // No recorded date means no lastmod, never a guessed one.
    for (const path of ['/contact', '/account/delete']) {
      assert.equal(sitemapLastmod(url(path), dist), undefined, path);
    }
  } finally {
    rmSync(dist, { recursive: true, force: true });
  }
});
