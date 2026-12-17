import type { APIRoute } from 'astro';
import { podcastData, stationData } from '../lib/news';
import { escapeXml } from '../lib/feeds';

export const GET: APIRoute = () => {
  const siteOrigin = stationData.links.news.replace(/\/+$/, '');
  const feedUrl = `${siteOrigin}/podcast.xml`;
  const podcastPageUrl = `${siteOrigin}/podcast/`;
  const coverUrl = `${siteOrigin}${podcastData.coverPath}`;
  const lastBuild = new Date(podcastData.updated_at || Date.now()).toUTCString();

  const description =
    'Daily proven local, regional, California state, national, and global news briefings from KCXU 92.7 FM. Spoken narration is AI-generated from verified newsroom facts backed by independent publishers.';

  const itemsXml = (podcastData.episodes || [])
    .map((ep) => {
      const audioUrl = `${siteOrigin}${ep.audioPath}`;
      return `    <item>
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
      <enclosure url="${escapeXml(audioUrl)}" length="${ep.fileSizeBytes}" type="audio/mpeg" />
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"
  xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>KCXU 92.7 FM News</title>
    <link>${escapeXml(podcastPageUrl)}</link>
    <language>en-us</language>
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
      <title>KCXU 92.7 FM News</title>
      <link>${escapeXml(podcastPageUrl)}</link>
    </image>
    <itunes:category text="News">
      <itunes:category text="Daily News" />
    </itunes:category>
${itemsXml}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
