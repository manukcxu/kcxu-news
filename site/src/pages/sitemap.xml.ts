import type { APIRoute } from 'astro';
import { storiesData, stationData } from '../lib/news';
import { ALL_LANGS, LANG_META, localizePath } from '../lib/i18n';
import { escapeXml } from '../lib/feeds';

export const GET: APIRoute = () => {
  const siteOrigin = stationData.links.news.replace(/\/+$/, '');
  const lastmod = storiesData.updated_at || new Date().toISOString();

  const staticSuffixes = [
    '/',
    '/local/',
    '/regional/',
    '/state/',
    '/national/',
    '/global/',
    '/politics/',
    '/weather/',
    '/standards/',
    '/podcast/',
    '/links/',
    '/newsletter/',
    '/subscribe/',
    '/call/',
    '/about/',
    '/corrections/',
    '/accessibility/',
    '/text/',
    ...storiesData.stories.map((s) => `/story/${s.slug}/`),
  ];

  const urlsXml: string[] = [];

  for (const suffix of staticSuffixes) {
    const alternates = [
      ...ALL_LANGS.map(
        (altLang) =>
          `    <xhtml:link rel="alternate" hreflang="${LANG_META[altLang].hreflang}" href="${escapeXml(
            `${siteOrigin}${localizePath(altLang, suffix)}`
          )}" />`
      ),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(
        `${siteOrigin}${localizePath('en', suffix)}`
      )}" />`,
    ].join('\n');

    for (const lang of ALL_LANGS) {
      const loc = `${siteOrigin}${localizePath(lang, suffix)}`;
      urlsXml.push(`  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${escapeXml(lastmod)}</lastmod>
${alternates}
  </url>`);
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlsXml.join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
