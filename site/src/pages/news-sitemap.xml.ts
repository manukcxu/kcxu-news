import type { APIRoute } from 'astro';
import { storiesData, stationData, getLocalizedStory } from '../lib/news';
import { ALL_LANGS, LANG_META, localizePath } from '../lib/i18n';
import { escapeXml } from '../lib/feeds';

export const GET: APIRoute = () => {
  const siteOrigin = stationData.links.news.replace(/\/+$/, '');
  const entries: string[] = [];

  for (const story of storiesData.stories) {
    for (const lang of ALL_LANGS) {
      const loc = getLocalizedStory(story, lang);
      // Only include non-English in news sitemap if translated, or always include English
      if (lang !== 'en' && loc.missingTranslation) continue;
      const url = `${siteOrigin}${localizePath(lang, `/story/${story.slug}/`)}`;
      entries.push(`  <url>
    <loc>${escapeXml(url)}</loc>
    <news:news>
      <news:publication>
        <news:name>Kcxu.news</news:name>
        <news:language>${escapeXml(LANG_META[lang].htmlLang)}</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(story.published_at)}</news:publication_date>
      <news:title>${escapeXml(loc.headline)}</news:title>
    </news:news>
  </url>`);
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${entries.join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
