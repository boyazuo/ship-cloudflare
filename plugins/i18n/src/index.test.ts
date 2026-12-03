import { describe, expect, it } from 'vitest';
import { en } from './messages/en';
import { zh } from './messages/zh';
import {
  alternateLinks,
  detectLocale,
  fill,
  hrefFor,
  i18nPlugin,
  localizedPath,
  mergeMessages,
  messagesFor,
  sitemapXml,
  stripLocale,
} from './index';

function leafPaths(value: unknown, prefix = ''): string[] {
  if (typeof value === 'string') return [prefix];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    leafPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe('i18n catalogs', () => {
  it('gives zh every English key and no extras', () => {
    expect(leafPaths(zh)).toEqual(leafPaths(en));
  });

  it('registers a plugin with no bindings', () => {
    expect(i18nPlugin).toEqual({ id: 'i18n', version: '1' });
    expect('requiredBindings' in i18nPlugin).toBe(false);
  });

  it('falls back to English when a translation is blank', () => {
    const merged = mergeMessages(
      { title: 'Language', nested: { empty: 'Keep', filled: 'English' } },
      { title: '  ', nested: { empty: '', filled: '语言' } },
    );
    expect(merged).toEqual({ title: 'Language', nested: { empty: 'Keep', filled: '语言' } });
    expect(messagesFor('zh').web.nav.language).toBe('语言');
    expect(messagesFor('zh').web.nav.language.trim()).not.toBe('');
  });

  it('follows the browser language list and falls back to English', () => {
    expect(detectLocale(['zh-CN', 'en-US'])).toBe('zh');
    expect(detectLocale(['fr-FR', 'zh-Hans'])).toBe('zh');
    expect(detectLocale(['en-GB'])).toBe('en');
    expect(detectLocale(['fr', 'de'])).toBe('en');
    expect(detectLocale([])).toBe('en');
  });

  it('builds shareable locale paths without eating other prefixes', () => {
    expect(localizedPath('en', '/')).toBe('/en');
    expect(localizedPath('zh', '/tools/counter')).toBe('/zh/tools/counter');
    expect(stripLocale('/zh/guide')).toBe('/guide');
    expect(stripLocale('/en')).toBe('/');
    expect(stripLocale('/guide')).toBe('/guide');
    expect(stripLocale('/enterprise')).toBe('/enterprise');
    expect(hrefFor('en', false, '/guide')).toBe('/guide');
    expect(hrefFor('en', true, '/guide')).toBe('/en/guide');
    expect(hrefFor('zh', false, '/')).toBe('/zh');
  });

  it('fills email placeholders and lists both languages in the sitemap', () => {
    expect(fill('Go to {url}.', { url: 'https://example.com/reset' })).toBe(
      'Go to https://example.com/reset.',
    );
    const xml = sitemapXml('http://127.0.0.1:4173', ['/', '/guide']);
    expect(xml).toContain('http://127.0.0.1:4173/en</loc>');
    expect(xml).toContain('http://127.0.0.1:4173/zh/guide</loc>');
    expect(xml).toContain('hreflang="zh-Hans"');
    expect(xml).toContain('hreflang="x-default"');
    expect(alternateLinks('http://127.0.0.1:4173', '/privacy')[0]?.href).toBe(
      'http://127.0.0.1:4173/en/privacy',
    );
  });
});
