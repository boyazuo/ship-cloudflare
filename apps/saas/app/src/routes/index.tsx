import { useEffect, useState } from 'react';
import { useSession } from '@ship/auth/client';
import { useI18n } from '@ship/i18n/react';
import { Link, createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

const metaSchema = z.object({
  name: z.string(),
  schemaVersion: z.string(),
  plugins: z.array(z.string()),
});

export const Route = createFileRoute('/')({
  component: AppHome,
});

function AppHome() {
  const { messages } = useI18n();
  const copy = messages.app.home;
  const [schemaVersion, setSchemaVersion] = useState<string | null>(null);
  const [plugins, setPlugins] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);
  const session = useSession();

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/meta', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`meta ${response.status}`);
        const body: unknown = await response.json();
        const meta = metaSchema.parse(body);
        setSchemaVersion(meta.schemaVersion);
        setPlugins(meta.plugins);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setFailed(true);
      });
    return () => controller.abort();
  }, []);

  const pending = !failed && schemaVersion === null;
  const title =
    session.status === 'loading'
      ? copy.title
      : session.user
        ? session.user.name
        : copy.signedOutTitle;
  const lede =
    session.status === 'loading'
      ? copy.readingSession
      : session.user
        ? session.user.email
        : copy.signedOutLede;

  return (
    <main id="content" className="page">
      <header className="page-head">
        <h1>{title}</h1>
        <p className="page-lede">{lede}</p>
      </header>
      {session.status === 'anonymous' ? (
        <div className="page-actions">
          <Link to="/sign-in" className="text-button">
            {copy.signIn}
          </Link>
          <Link to="/sign-up" className="text-button-ghost">
            {copy.create}
          </Link>
        </div>
      ) : null}
      <section className="page-section" aria-busy={pending} aria-label={copy.section}>
        <h2>{copy.section}</h2>
        <dl className="fact-list">
          <div>
            <dt>{copy.schema}</dt>
            <dd className="tabular-nums" data-testid="schema-version">
              {failed ? copy.couldNotRead : (schemaVersion ?? copy.reading)}
            </dd>
          </div>
          <div>
            <dt>{copy.plugins}</dt>
            <dd>
              {failed
                ? copy.couldNotRead
                : plugins === null
                  ? copy.reading
                  : plugins.length === 0
                    ? copy.none
                    : plugins.join(', ')}
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
