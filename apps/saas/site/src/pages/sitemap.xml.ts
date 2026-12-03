import type { APIRoute } from 'astro';
import { sitemapXml } from '@ship/i18n';
import { appConfig } from '../../../app.config';

export const prerender = true;

const paths = ['/', '/features', '/pricing', '/changelog', '/privacy', '/terms'] as const;

export const GET: APIRoute = () => {
  return new Response(sitemapXml(appConfig.app.url, paths), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
