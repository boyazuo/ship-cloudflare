import { htmlLang, localeLabels, localeNames, locales } from '@ship/i18n';
import { useI18n } from '@ship/i18n/react';

export function LocaleSwitch() {
  const { locale, setLocale, messages } = useI18n();
  return (
    <div className="locale-switch" role="group" aria-label={messages.app.language}>
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={code === locale}
          lang={htmlLang(code)}
          title={localeNames[code]}
          onClick={() => setLocale(code)}
        >
          {localeLabels[code]}
        </button>
      ))}
    </div>
  );
}
