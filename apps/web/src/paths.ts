import { locales } from '@ship/i18n';

export function localeStaticPaths() {
  return locales.map((locale) => ({ params: { locale } }));
}
