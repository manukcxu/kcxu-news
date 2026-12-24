import {
  storiesData,
  stationData,
  getLocalizedStory,
  getStoryAudio,
  formatPacificDate,
} from './news';
import { LANG_META, UI_COPY, localizePath, type Lang } from './i18n';

export function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildNewsRssXml(lang: Lang): string {
  const siteOrigin = stationData.links.news.replace(/\/+$/, '');
  const meta = LANG_META[lang];
  const copy = UI_COPY[lang];
  const feedUrl = `${siteOrigin}${localizePath(lang, '/feed.xml')}`;
  const homeUrl = `${siteOrigin}${localizePath(lang, '/')}`;
  const buildDate = new Date(storiesData.updated_at || Date.now()).toUTCString();

  // Only approved stories (storiesData.stories is empty when proof/review gate fails)
  const itemsXml = storiesData.stories
    .map((story) => {
      const loc = getLocalizedStory(story, lang);
      const storyUrl = `${siteOrigin}${localizePath(lang, `/story/${story.slug}/`)}`;
      const pubDate = new Date(story.published_at).toUTCString();
      const tierLabel = copy.sections[story.section_slug].name;

      // Sources ALWAYS come first before summary in feed description
      const sourcesHtml = story.sources
        .map(
          (src) =>
            `<a href="${escapeXml(src.url)}">${escapeXml(src.outlet)} (${escapeXml(formatPacificDate(src.published, lang))})</a>`
        )
        .join(' · ');

      const storyAudio = getStoryAudio(story, lang);
      const audioFullUrl = storyAudio ? `${siteOrigin}${storyAudio.url}` : null;
      const audioHtml = audioFullUrl
        ? `<p><a href="${escapeXml(audioFullUrl)}">${escapeXml(copy.storyAudio.listenSummary)} (${escapeXml(copy.storyAudio.downloadMp3)}${storyAudio?.duration_label ? `, ${escapeXml(storyAudio.duration_label)}` : ''})</a> — ${escapeXml(storyAudio?.machine_translated ? copy.storyAudio.aiVoiceTranslatedNote : copy.storyAudio.aiVoiceNote)}</p>`
        : '';
      const enclosureXml =
        audioFullUrl && storyAudio
          ? `\n      <enclosure url="${escapeXml(audioFullUrl)}" length="${Math.max(0, Number(storyAudio.file_size_bytes) || 0)}" type="audio/mpeg" />`
          : '';

      const noticeHtml =
        lang !== 'en'
          ? `<p><em>${escapeXml(copy.machineTranslationNotice)}</em></p>`
          : '';

      const descHtml = `<p><strong>${escapeXml(copy.originalSources)}</strong> ${sourcesHtml}</p><p>${escapeXml(loc.summary)}</p>${audioHtml}${noticeHtml}`;

      return `    <item>
      <title>${escapeXml(loc.headline)}</title>
      <link>${escapeXml(storyUrl)}</link>
      <guid isPermaLink="true">${escapeXml(storyUrl)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <category>${escapeXml(tierLabel)}</category>${enclosureXml}
      <description><![CDATA[${descHtml}]]></description>
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`Kcxu.news — ${stationData.stationName} (${meta.nativeName})`)}</title>
    <link>${escapeXml(homeUrl)}</link>
    <description>${escapeXml(`${copy.mastheadTagline} ${stationData.stationName}.`)}</description>
    <language>${escapeXml(meta.htmlLang)}</language>
    <lastBuildDate>${escapeXml(buildDate)}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;
}
