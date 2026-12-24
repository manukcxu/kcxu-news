import storiesRaw from '../data/stories.json';
import briefingRaw from '../data/briefing.json';
import podcastRaw from '../data/podcast.json';
import correctionsRaw from '../data/corrections.json';
import stationRaw from '../data/station.json';
import { LANG_META, type Lang, type NonEnglishLang } from './i18n';

export type TierName = 'Local' | 'Regional' | 'State' | 'National' | 'Global';
export type SectionSlug = 'local' | 'regional' | 'state' | 'national' | 'global';

export const ALL_SECTION_SLUGS: SectionSlug[] = [
  'local',
  'regional',
  'state',
  'national',
  'global',
];

export interface StorySource {
  outlet: string;
  published: string;
  url: string;
}

export interface ProofQuote {
  fact?: number;
  url: string;
  outlet: string;
  published: string;
  quote: string;
}

export interface FactItem {
  index: number;
  text: string;
  proofs: ProofQuote[];
}

export interface StoryTranslation {
  headline: string;
  summary: string;
}

export interface StoryPlain {
  headline: string;
  summary: string;
  facts?: string[];
}

export interface StoryAudioTrack {
  url: string;
  voice: string;
  duration_seconds: number;
  duration_label: string | null;
  file_size_bytes: number;
  ai_generated: boolean;
  machine_translated?: boolean;
  fallback_to_en?: boolean;
}

export interface Story {
  slug: string;
  tier: TierName;
  section_slug: SectionSlug;
  headline: string;
  summary: string;
  facts: string[];
  proof: ProofQuote[];
  fact_items: FactItem[];
  corroborated: boolean;
  approval?: 'two-desk' | 'preapproved-outlets' | null;
  publisher_count: number;
  published_at: string;
  primary_source_url?: string;
  sources: StorySource[];
  translations?: Record<NonEnglishLang, StoryTranslation | null>;
  plain?: StoryPlain | null;
  audio_url?: string | null;
  audio_files?: Partial<Record<Lang | 'plain', StoryAudioTrack>>;
  is_sample: boolean;
}

export interface SectionInfo {
  tier: TierName;
  slug: SectionSlug;
  name: string;
  subtitle: string;
  description: string;
  count: number;
}

export interface GateStatus {
  verify_passed: boolean;
  review_passed: boolean;
  checked_at: string;
  errors: string[];
}

export interface StoriesPayload {
  generated_at: string;
  updated_at: string;
  is_sample: boolean;
  proof_gate_passed: boolean;
  gate_status?: GateStatus;
  source_feed: string;
  story_count: number;
  translations_meta?: {
    available: boolean;
    generated_at: string | null;
    matched_stories: number;
    plain_stories?: number;
  };
  sections: SectionInfo[];
  stories: Story[];
  rejected: Array<{ headline: string; reason: string }>;
}

export interface BriefingCue {
  index: number;
  startSec: number;
  endSec: number;
  timestamp: string;
  text: string;
}

export interface BriefingPayload {
  available: boolean;
  date?: string;
  filename?: string;
  videoPath?: string;
  vttPath?: string | null;
  srtPath?: string | null;
  fileSizeBytes?: number;
  durationSeconds?: number | null;
  durationLabel?: string | null;
  cues?: BriefingCue[];
  reason?: string;
}

export interface PodcastEpisode {
  guid: string;
  lang?: Lang;
  nativeName?: string;
  date: string;
  tier?: TierName;
  sectionSlug?: SectionSlug;
  engine?: string;
  title: string;
  pubDateIso: string;
  pubDateRfc2822: string;
  filename: string;
  audioPath: string;
  latestAudioPath?: string;
  rssPath?: string;
  fileSizeBytes: number;
  durationSeconds: number;
  durationLabel: string | null;
  summary: string;
  cuesCount: number;
  transcript?: BriefingCue[];
  transcriptText?: string | null;
  transcriptPath?: string | null;
  youtubeUrl?: string | null;
}

export interface PodcastPayload {
  title: string;
  updated_at: string;
  coverPath: string;
  engine?: string;
  radioCoLatestPath?: string | null;
  episodes: PodcastEpisode[];
  languageEpisodes?: Record<Lang, PodcastEpisode | null>;
  categoryEpisodes?: Record<SectionSlug, PodcastEpisode | null>;
}

export interface CorrectionEntry {
  date: string;
  story_headline: string;
  story_slug?: string;
  correction: string;
}

export interface CorrectionsPayload {
  updated_at: string;
  entries: CorrectionEntry[];
}

export interface StationConfig {
  stationName: string;
  licensee: string;
  stationManager: string;
  fccFacilityId: string;
  slogan: string;
  logoPath: string;
  logoIconPath: string;
  logoFullPath: string;
  callSign: string;
  frequency: string;
  siteName: string;
  email: string;
  phoneDisplay: string;
  phoneTel: string;
  mailingAddress: string;
  radioCo: {
    stationId: string;
    embedUrl: string;
    statusUrl: string;
  };
  showTimes: Record<Lang, string>;
  links: {
    station: string;
    listen: string;
    news: string;
    podcast: string;
    podcastRss: string;
    issues: string;
    schedule: string;
    events: string;
    facebook: string;
    instagram: string;
    x: string;
    fccLms: string;
    youtube: string;
    applePodcasts: string;
    spotify: string;
  };
}

export const storiesData = storiesRaw as StoriesPayload;
export const briefingData = briefingRaw as BriefingPayload;
export const podcastData = podcastRaw as PodcastPayload;
export const correctionsData = correctionsRaw as CorrectionsPayload;
export const stationData = stationRaw as StationConfig;

const PACIFIC_TZ = 'America/Los_Angeles';

export function getLocalizedStory(story: Story, lang: Lang) {
  if (lang === 'en') {
    return {
      headline: story.headline,
      summary: story.summary,
      isTranslated: false,
      missingTranslation: false,
    };
  }
  const tr = story.translations?.[lang];
  if (tr && tr.headline && tr.summary) {
    return {
      headline: tr.headline,
      summary: tr.summary,
      isTranslated: true,
      missingTranslation: false,
    };
  }
  return {
    headline: story.headline,
    summary: story.summary,
    isTranslated: false,
    missingTranslation: true,
  };
}

export function getStoryAudio(story: Story, lang: Lang): StoryAudioTrack | null {
  const track = story.audio_files?.[lang] || story.audio_files?.en || null;
  if (track && track.url) return track;
  if (story.audio_url) {
    return {
      url: story.audio_url,
      voice: 'en-US-JennyNeural',
      duration_seconds: 0,
      duration_label: null,
      file_size_bytes: 0,
      ai_generated: true,
      machine_translated: false,
    };
  }
  return null;
}

export function getStoryPlainAudio(story: Story): StoryAudioTrack | null {
  const track = story.audio_files?.plain || null;
  return track && track.url ? track : null;
}

export function formatPacificDate(isoString: string, lang: Lang = 'en'): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat(LANG_META[lang].locale, {
    timeZone: PACIFIC_TZ,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatPacificDateLong(isoString: string, lang: Lang = 'en'): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat(LANG_META[lang].locale, {
    timeZone: PACIFIC_TZ,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatPacificDateTime(isoString: string, lang: Lang = 'en'): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat(LANG_META[lang].locale, {
    timeZone: PACIFIC_TZ,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}

export function formatBriefingDate(dateStr: string, lang: Lang = 'en'): string {
  const date = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat(LANG_META[lang].locale, {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function getStoriesBySection(slug: SectionSlug): Story[] {
  return storiesData.stories.filter((s) => s.section_slug === slug);
}

export function getSectionBySlug(slug: string): SectionInfo | undefined {
  return storiesData.sections.find((s) => s.slug === slug);
}

export function pickLeadStory(stories: Story[]): Story | null {
  if (stories.length === 0) return null;
  const localStory = stories.find((s) => s.tier === 'Local');
  return localStory || stories[0];
}
