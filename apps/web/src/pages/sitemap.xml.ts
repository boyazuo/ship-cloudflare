import type { APIRoute } from 'astro';
import { sitemapXml } from '@ship/i18n';
import { publicPaths, site } from '../site';

export const prerender = true;

export const GET: APIRoute = () => {
  return new Response(sitemapXml(site.url, publicPaths), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
