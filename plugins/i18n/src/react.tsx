import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  defaultLocale,
  detectLocale,
  htmlLang,
  isLocale,
  LOCALE_STORAGE_KEY,
  messagesFor,
  type Locale,
  type Messages,
} from './index';

interface I18nValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  messages: Messages;
}

const I18nContext = createContext<I18nValue | null>(null);

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return defaultLocale;
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    // Storage can throw in private mode. Fall through to the browser languages.
  }
  const languages = window.navigator.languages ?? [window.navigator.language];
  return detectLocale(languages);
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale);

  useEffect(() => {
    document.documentElement.lang = htmlLang(locale);
  }, [locale]);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      messages: messagesFor(locale),
      setLocale: (next) => {
        document.documentElement.lang = htmlLang(next);
        setLocaleState(next);
        try {
          window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
        } catch {
          // The choice still applies for this view when storage is blocked.
        }
      },
    }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used within LocaleProvider');
  return value;
}
