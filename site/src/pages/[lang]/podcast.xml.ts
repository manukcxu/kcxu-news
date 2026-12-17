import type { APIRoute } from 'astro';
import { podcastData, stationData } from '../../lib/news';
import { LANG_META, NON_ENGLISH_LANGS, type NonEnglishLang } from '../../lib/i18n';
import { escapeXml } from '../../lib/feeds';

export function getStaticPaths() {
  return NON_ENGLISH_LANGS.map((lang) => ({ params: { lang } }));
}

export const GET: APIRoute = ({ params }) => {
  const lang = params.lang as NonEnglishLang;
  const meta = LANG_META[lang];
  const siteOrigin = stationData.links.news.replace(/\/+$/, '');
  const feedUrl = `${siteOrigin}/${lang}/podcast.xml`;
  const podcastPageUrl = `${siteOrigin}/${lang}/podcast/`;
  const coverUrl = `${siteOrigin}${podcastData.coverPath}`;
  const lastBuild = new Date(podcastData.updated_at || Date.now()).toUTCString();
  const ep = podcastData.languageEpisodes?.[lang] || null;

  const title = `KCXU 92.7 FM News (${meta.nativeName})`;
  const description = `Daily proven KCXU 92.7 FM news podcast in ${meta.nativeName}. Spoken narration is AI-generated with Podcastfy and machine translated from the English original, strictly from verified reporting with source links at kcxu.news.`;

  const itemXml = ep
    ? `    <item>
      <title>${escapeXml(ep.title)}</title>
      <link>${escapeXml(podcastPageUrl)}</link>
      <guid isPermaLink="false">${escapeXml(ep.guid)}</guid>
      <pubDate>${escapeXml(ep.pubDateRfc2822)}</pubDate>
      <description>${escapeXml(ep.summary)}</description>
      <itunes:summary>${escapeXml(ep.summary)}</itunes:summary>
      <itunes:author>KCXU 92.7 FM News</itunes:author>
      <itunes:explicit>false</itunes:explicit>
      <itunes:duration>${ep.durationSeconds || 0}</itunes:duration>
      <itunes:episodeType>full</itunes:episodeType>
      <enclosure url="${escapeXml(`${siteOrigin}${ep.audioPath}`)}" length="${ep.fileSizeBytes}" type="audio/mpeg" />
    </item>`
    : '';

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"
  xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(podcastPageUrl)}</link>
    <language>${escapeXml(meta.htmlLang)}</language>
    <description>${escapeXml(description)}</description>
    <lastBuildDate>${escapeXml(lastBuild)}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
    <itunes:author>KCXU 92.7 FM</itunes:author>
    <itunes:summary>${escapeXml(description)}</itunes:summary>
    <itunes:type>episodic</itunes:type>
    <itunes:explicit>false</itunes:explicit>
    <itunes:owner>
      <itunes:name>KCXU 92.7 FM News</itunes:name>
      <itunes:email>${escapeXml(stationData.email)}</itunes:email>
    </itunes:owner>
    <itunes:image href="${escapeXml(coverUrl)}" />
    <image>
      <url>${escapeXml(coverUrl)}</url>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(podcastPageUrl)}</link>
    </image>
    <itunes:category text="News">
      <itunes:category text="Daily News" />
    </itunes:category>
${itemXml}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
