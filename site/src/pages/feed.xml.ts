import type { APIRoute } from 'astro';
import { buildNewsRssXml } from '../lib/feeds';

export const GET: APIRoute = () => {
  return new Response(buildNewsRssXml('en'), {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
