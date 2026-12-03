import { AccountSettings } from '@ship/auth/client';
import { htmlLang, isLocale, localeNames, locales } from '@ship/i18n';
import { useI18n } from '@ship/i18n/react';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
});

function SettingsPage() {
  const { locale, setLocale, messages } = useI18n();
  const copy = messages.app.settings;

  function onChange(value: string) {
    if (!isLocale(value) || value === locale) return;
    setLocale(value);
  }

  return (
    <main id="content" className="page">
      <header className="page-head">
        <h1>{copy.title}</h1>
        <p className="page-lede">{copy.lede}</p>
      </header>
      <section className="page-section language-setting">
        <h2 id="app-language-heading">{copy.languageTitle}</h2>
        <p id="app-language-hint" className="panel-meta">
          {copy.languageHelp}
        </p>
        <div className="field">
          <select
            id="app-language"
            aria-labelledby="app-language-heading"
            aria-describedby="app-language-hint"
            value={locale}
            onChange={(event) => onChange(event.target.value)}
          >
            {locales.map((code) => (
              <option key={code} value={code} lang={htmlLang(code)}>
                {localeNames[code]}
              </option>
            ))}
          </select>
        </div>
      </section>
      <AccountSettings />
    </main>
  );
}
