import type { ShipPlugin } from '@ship/plugin-sdk';
import { en } from './messages/en';
import { zh } from './messages/zh';
import type { Messages } from './types';

export type { Messages } from './types';

export const locales = ['en', 'zh'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';
export const LOCALE_STORAGE_KEY = 'ship.locale';

/** Short labels for the app chrome. Full endonyms are `localeNames`. */
export const localeLabels: Record<Locale, string> = {
  en: 'EN',
  zh: '中文',
};

/** Language names in that language, shared by the public menu and settings. */
export const localeNames: Record<Locale, string> = {
  en: 'English',
  zh: '中文',
};

export const i18nPlugin: ShipPlugin = {
  id: 'i18n',
  version: '1',
};

export function isLocale(value: string | null | undefined): value is Locale {
  return value === 'en' || value === 'zh';
}

export function htmlLang(locale: Locale): 'en' | 'zh-Hans' {
  return locale === 'zh' ? 'zh-Hans' : 'en';
}

/** Blank translations fall back to English. A filled string always wins. */
export function mergeMessages<T>(base: T, overlay: T): T {
  return mergeValue(base, overlay) as T;
}

function mergeValue(base: unknown, overlay: unknown): unknown {
  if (typeof base === 'string') {
    return typeof overlay === 'string' && overlay.trim() !== '' ? overlay : base;
  }
  if (
    typeof base !== 'object' ||
    base === null ||
    typeof overlay !== 'object' ||
    overlay === null
  ) {
    return base;
  }
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(base)) {
    out[key] = mergeValue(
      (base as Record<string, unknown>)[key],
      (overlay as Record<string, unknown>)[key],
    );
  }
  return out;
}

const resolved: Record<Locale, Messages> = {
  en,
  zh: mergeMessages(en, zh),
};

export function messagesFor(locale: Locale): Messages {
  return resolved[locale];
}

/** First supported language in the list. Anything else falls back to English. */
export function detectLocale(languages: readonly string[]): Locale {
  for (const language of languages) {
    const tag = language.toLowerCase();
    if (tag.startsWith('zh')) return 'zh';
    if (tag.startsWith('en')) return 'en';
  }
  return defaultLocale;
}

export function stripLocale(pathname: string): string {
  const path = pathname === '' ? '/' : pathname;
  const match = /^\/(en|zh)(?=\/|$)/.exec(path);
  if (!match) return path;
  const rest = path.slice(match[0].length);
  return rest === '' ? '/' : rest;
}

export function localizedPath(locale: Locale, barePath: string): string {
  const bare = barePath.startsWith('/') ? barePath : `/${barePath}`;
  if (bare === '/') return `/${locale}`;
  return `/${locale}${bare}`;
}

/** Unprefixed English pages keep their current paths. Prefixed pages stay prefixed. */
export function hrefFor(locale: Locale, prefixed: boolean, barePath: string): string {
  const bare = barePath.startsWith('/') ? barePath : `/${barePath}`;
  if (locale === defaultLocale && !prefixed) return bare;
  return localizedPath(locale, bare);
}

export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{([A-Za-z0-9]+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : value;
  });
}

export function absoluteLocalized(origin: string, locale: Locale, barePath: string): string {
  const base = origin.endsWith('/') ? origin.slice(0, -1) : origin;
  return `${base}${localizedPath(locale, barePath)}`;
}

export function alternateLinks(
  origin: string,
  barePath: string,
): { hreflang: string; href: string }[] {
  const enHref = absoluteLocalized(origin, 'en', barePath);
  const zhHref = absoluteLocalized(origin, 'zh', barePath);
  return [
    { hreflang: 'en', href: enHref },
    { hreflang: 'zh-Hans', href: zhHref },
    { hreflang: 'x-default', href: enHref },
  ];
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function sitemapXml(origin: string, barePaths: readonly string[]): string {
  const urls = barePaths.flatMap((bare) =>
    locales.map((locale) => {
      const loc = escapeXml(absoluteLocalized(origin, locale, bare));
      const links = alternateLinks(origin, bare)
        .map(
          (alt) =>
            `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${escapeXml(alt.href)}"/>`,
        )
        .join('\n');
      return `  <url>\n    <loc>${loc}</loc>\n${links}\n  </url>`;
    }),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

export function formatDate(locale: Locale, isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  return new Intl.DateTimeFormat(htmlLang(locale), {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}
