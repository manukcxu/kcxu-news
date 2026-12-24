import type { APIRoute } from 'astro';
import { ALL_SECTION_SLUGS, storiesData, podcastData, stationData } from '../lib/news';
import { weatherData } from '../lib/weather';
import { ALL_LANGS, localizePath } from '../lib/i18n';

export const GET: APIRoute = () => {
  const siteOrigin = stationData.links.news.replace(/\/+$/, '');

  const payload = {
    version: '1.0',
    site: siteOrigin,
    station: {
      name: stationData.stationName,
      licensee: stationData.licensee,
      station_manager: stationData.stationManager,
      fcc_facility_id: stationData.fccFacilityId,
      fcc_lms_url: stationData.links.fccLms,
      slogan: stationData.slogan,
      logo_url: `${siteOrigin}${stationData.logoFullPath}`,
      mailing_address: stationData.mailingAddress,
      frequency: stationData.frequency,
      listen: stationData.links.listen,
      home: stationData.links.station,
      news: stationData.links.news,
      podcast: stationData.links.podcast,
      podcast_rss: stationData.links.podcastRss,
      radio_co_player: stationData.radioCo.embedUrl,
      radio_co_status: stationData.radioCo.statusUrl,
    },
    generated_at: storiesData.generated_at,
    updated_at: storiesData.updated_at,
    proof_gate_passed: Boolean(storiesData.proof_gate_passed),
    is_sample: false,
    standards_url: `${siteOrigin}/standards/`,
    accessibility_url: `${siteOrigin}/accessibility/`,
    text_only_url: `${siteOrigin}/text/`,
    weather: {
      url: `${siteOrigin}/weather/`,
      localized_urls: Object.fromEntries(
        ALL_LANGS.map((code) => [code, `${siteOrigin}${localizePath(code, '/weather/')}`])
      ),
      updated_at: weatherData.updated_at,
      locations_count: weatherData.total_locations,
      active_alerts_count: (weatherData.alerts || []).length,
      sources: weatherData.sources,
    },
    feeds: Object.fromEntries(
      ALL_LANGS.map((code) => [code, `${siteOrigin}${localizePath(code, '/feed.xml')}`])
    ),
    podcast: {
      rss: `${siteOrigin}/podcast.xml`,
      language_rss: Object.fromEntries(
        ALL_LANGS.map((code) => [code, `${siteOrigin}${code === 'en' ? '/podcast.xml' : `/${code}/podcast.xml`}`])
      ),
      radio_co_latest_mp3: podcastData.radioCoLatestPath ? `${siteOrigin}${podcastData.radioCoLatestPath}` : null,
      radio_co_language_mp3: Object.fromEntries(
        ALL_LANGS.map((code) => [
          code,
          podcastData.languageEpisodes?.[code]?.latestAudioPath
            ? `${siteOrigin}${podcastData.languageEpisodes[code]!.latestAudioPath}`
            : null,
        ])
      ),
      category_rss: Object.fromEntries(
        ALL_SECTION_SLUGS.map((slug) => [slug, `${siteOrigin}/podcast/${slug}.xml`])
      ),
      category_latest_mp3: Object.fromEntries(
        ALL_SECTION_SLUGS.map((slug) => [
          slug,
          podcastData.categoryEpisodes?.[slug]?.latestAudioPath
            ? `${siteOrigin}${podcastData.categoryEpisodes[slug]!.latestAudioPath}`
            : null,
        ])
      ),
    },
    embeds: {
      news: Object.fromEntries(
        ALL_LANGS.map((code) => [code, `${siteOrigin}${localizePath(code, '/embed/news/')}`])
      ),
      bar: Object.fromEntries(
        ALL_LANGS.map((code) => [code, `${siteOrigin}${localizePath(code, '/embed/bar/')}`])
      ),
    },
    categories: storiesData.sections.map((s) => ({
      tier: s.tier,
      slug: s.slug,
      subtitle: s.subtitle,
      count: s.count,
      url: `${siteOrigin}/${s.slug}/`,
    })),
    // Source links placed FIRST in each story item; only approved stories appear
    stories: storiesData.stories.map((story) => ({
      sources: story.sources,
      slug: story.slug,
      url: `${siteOrigin}/story/${story.slug}/`,
      tier: story.tier,
      section_slug: story.section_slug,
      published_at: story.published_at,
      headline: story.headline,
      summary: story.summary,
      corroborated: story.corroborated,
      approval: story.approval ?? null,
      publisher_count: story.publisher_count,
      facts: story.facts,
      proof: story.proof,
      translations: story.translations || {},
      plain: story.plain || null,
      audio_url: story.audio_url ? `${siteOrigin}${story.audio_url}` : null,
      audio_files: Object.fromEntries(
        Object.entries(story.audio_files || {})
          .filter(([, track]) => Boolean(track && track.url))
          .map(([code, track]) => [
            code,
            {
              ...track,
              path: track!.url,
              url: `${siteOrigin}${track!.url}`,
            },
          ])
      ),
      localized_urls: Object.fromEntries(
        ALL_LANGS.map((code) => [code, `${siteOrigin}${localizePath(code, `/story/${story.slug}/`)}`])
      ),
    })),
  };

  return new Response(`${JSON.stringify(payload, null, 2)}\n`, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
