import { AccountSettings } from '@ship/auth/client';
import { useI18n } from '@ship/i18n/react';
import { createFileRoute } from '@tanstack/react-router';
import { LocaleSwitch } from '../locale-switch';

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
});

function SettingsPage() {
  const { messages } = useI18n();
  const copy = messages.app.settings;
  return (
    <main id="content" className="page">
      <header className="page-head">
        <h1>{copy.title}</h1>
        <p className="page-lede">{copy.lede}</p>
      </header>
      <section className="page-section">
        <h2>{copy.languageTitle}</h2>
        <p className="panel-meta">{copy.languageHelp}</p>
        <LocaleSwitch />
      </section>
      <AccountSettings />
    </main>
  );
}
