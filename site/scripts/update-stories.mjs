#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { attachExistingStoryAudio } from './generate-story-audio.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const NEWSROOM_ROOT = path.resolve(SITE_ROOT, '..');

export const TIERS = ['Local', 'Regional', 'State', 'National', 'Global'];
export const TRANSLATED_LANGS = ['es', 'vi', 'zh', 'tl'];

export const SECTION_META = {
  Local: {
    slug: 'local',
    name: 'Local',
    subtitle: 'San Jose / Santa Clara County & Mendocino',
    description:
      'Proven local reporting from San Jose, Santa Clara County, Ukiah, and Mendocino County.',
  },
  Regional: {
    slug: 'regional',
    name: 'Regional',
    subtitle: 'San Francisco Bay Area & Northern California',
    description:
      'Proven regional coverage across the San Francisco Bay Area and Northern California.',
  },
  State: {
    slug: 'state',
    name: 'State',
    subtitle: 'California',
    description:
      'Statewide California legislation, energy, water, housing, and public-affairs reporting.',
  },
  National: {
    slug: 'national',
    name: 'National',
    subtitle: 'United States',
    description:
      'Major U.S. national reporting backed by two or more independent publishers.',
  },
  Global: {
    slug: 'global',
    name: 'Global',
    subtitle: 'World',
    description:
      'International reporting and diplomatic developments verified across independent world desks.',
  },
};

const OPINION_PATH_REGEX =
  /\/(opinion|opinions|editorial|editorials|commentary|column|columns|columnist|columnists|op-ed|oped|letters|letters-to-the-editor|perspective|perspectives|viewpoint|viewpoints|voices|guest-essay|guest-essays|blog|blogs)(\/|$)/i;

const OPINION_HOST_REGEX = /^(opinion|opinions|editorial|blogs?)\./i;
const OPINION_QUERY_REGEX =
  /(^|[?&])(section|category|type)=(opinion|editorial|commentary|op-ed|oped|column|letters)(&|$)/i;

/**
 * Returns true if the URL points to an opinion/editorial/commentary piece or invalid scheme.
 */
export function isOpinionUrl(urlString) {
  if (typeof urlString !== 'string' || !urlString.trim()) return true;
  let parsed;
  try {
    parsed = new URL(urlString.trim());
  } catch {
    return true;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return true;
  if (OPINION_HOST_REGEX.test(parsed.hostname)) return true;
  if (OPINION_PATH_REGEX.test(parsed.pathname)) return true;
  if (OPINION_QUERY_REGEX.test(parsed.search)) return true;
  return false;
}

/**
 * Extracts normalized publisher domain matching ../scripts/verify.mjs.
 */
export function getPublisherDomain(urlString) {
  try {
    const parts = new URL(urlString.trim()).hostname.toLowerCase().split('.');
    const long =
      parts.length > 2 &&
      parts.at(-1).length === 2 &&
      ['co', 'com', 'org', 'gov'].includes(parts.at(-2));
    const domain = parts.slice(long ? -3 : -2).join('.');
    return /^bbci?\.(co\.uk|com)$/.test(domain) ? 'bbc.com' : domain;
  } catch {
    return '';
  }
}

/**
 * Normalizes a URL for translation & proof lookup.
 */
export function normalizeUrlKey(urlString) {
  if (typeof urlString !== 'string' || !urlString.trim()) return '';
  try {
    const u = new URL(urlString.trim());
    const cleanPath = u.pathname.replace(/\/+$/, '') || '/';
    return `${u.protocol}//${u.host.toLowerCase()}${cleanPath}${u.search}`;
  } catch {
    return urlString.trim().replace(/\/+$/, '');
  }
}

/**
 * Builds a deterministic, readable slug for a story.
 */
export function makeSlug(tier, headline) {
  const cleanTier = tier.toLowerCase();
  const base = headline
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
    .replace(/-+$/g, '');
  const hash = crypto
    .createHash('sha1')
    .update(`${tier}::${headline}`)
    .digest('hex')
    .slice(0, 6);
  return `${cleanTier}-${base || 'story'}-${hash}`;
}

/**
 * Constructs a short editorial summary strictly from the verified facts array.
 * Never invents facts or copies external article bodies.
 */
export function buildSummaryFromFacts(facts) {
  const cleaned = facts
    .map((f) => String(f).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  if (cleaned.length === 0) return '';
  const first = cleaned[0];
  if (cleaned.length === 1 || first.length >= 200) {
    return ensureTerminalPunctuation(first);
  }
  const second = cleaned[1];
  const combined = `${ensureTerminalPunctuation(first)} ${ensureTerminalPunctuation(second)}`;
  if (combined.length <= 340) {
    return combined;
  }
  return ensureTerminalPunctuation(first);
}

function ensureTerminalPunctuation(text) {
  return /[.!?]["”’']?$/.test(text) ? text : `${text}.`;
}

function normalizeDate(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const d = new Date(value.trim());
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function wordCount(text) {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function parsePlainEntry(rawPlain) {
  if (!rawPlain) return null;
  if (typeof rawPlain === 'string') {
    const cleaned = rawPlain.replace(/\s+/g, ' ').trim();
    return cleaned ? { headline: null, summary: cleaned, facts: [] } : null;
  }
  if (typeof rawPlain !== 'object') return null;
  const rawHeadline =
    typeof rawPlain.headline === 'string'
      ? rawPlain.headline
      : typeof rawPlain.title === 'string'
        ? rawPlain.title
        : '';
  const rawSummary =
    typeof rawPlain.summary === 'string'
      ? rawPlain.summary
      : typeof rawPlain.text === 'string'
        ? rawPlain.text
        : '';
  const headline = rawHeadline.replace(/\s+/g, ' ').trim() || null;
  const summary = rawSummary.replace(/\s+/g, ' ').trim() || null;
  const facts = Array.isArray(rawPlain.facts)
    ? rawPlain.facts
        .map((f) => (typeof f === 'string' ? f.replace(/\s+/g, ' ').trim() : ''))
        .filter(Boolean)
    : [];
  if (!headline && !summary && facts.length === 0) return null;
  return { headline, summary, facts };
}

/**
 * Builds a lookup map of translations (es, vi, zh, tl) and plain-language summaries
 * keyed by normalized source_url. Supports both:
 * 1) {"generated_at", "stories": [{"source_url", "es": {...}, ..., "plain": {...}}]}
 * 2) {"https://...": {"es": {...}, ..., "plain": {...}}}
 */
export function buildTranslationIndex(rawTranslations) {
  const map = new Map();
  if (!rawTranslations || typeof rawTranslations !== 'object') {
    return map;
  }

  const rows = [];
  if (Array.isArray(rawTranslations.stories)) {
    for (const item of rawTranslations.stories) {
      if (item && typeof item === 'object' && typeof item.source_url === 'string') {
        rows.push([item.source_url, item]);
      }
    }
  } else {
    for (const [key, value] of Object.entries(rawTranslations)) {
      if (key === 'generated_at' || key === 'stories') continue;
      if (typeof key === 'string' && /^https?:\/\//i.test(key.trim()) && value && typeof value === 'object') {
        rows.push([key, value]);
      }
    }
  }

  for (const [rawUrl, item] of rows) {
    const key = normalizeUrlKey(rawUrl);
    if (!key) continue;
    const entry = {};
    for (const lang of TRANSLATED_LANGS) {
      const tr = item[lang];
      if (
        tr &&
        typeof tr === 'object' &&
        typeof tr.headline === 'string' &&
        tr.headline.trim() &&
        typeof tr.summary === 'string' &&
        tr.summary.trim()
      ) {
        entry[lang] = {
          headline: tr.headline.replace(/\s+/g, ' ').trim(),
          summary: tr.summary.replace(/\s+/g, ' ').trim(),
        };
      }
    }
    const plain = parsePlainEntry(item.plain);
    if (plain) {
      entry.plain = plain;
    }
    map.set(key, entry);
  }
  return map;
}

/**
 * Creates a clean, verified-empty payload when proof or two-desk review has not passed.
 * Sample stories never appear in any build.
 */
export function buildEmptyStoriesPayload({
  sourceLabel = '../feeds/latest.json',
  gateStatus = null,
  rejected = [],
} = {}) {
  const now = new Date().toISOString();
  const sections = TIERS.map((tier) => ({
    ...SECTION_META[tier],
    tier,
    count: 0,
  }));

  return {
    generated_at: now,
    updated_at: now,
    is_sample: false,
    proof_gate_passed: false,
    gate_status: gateStatus || {
      verify_passed: false,
      review_passed: false,
      checked_at: now,
      errors: ['Proof check or two-desk editorial sign-off has not passed yet.'],
    },
    source_feed: sourceLabel,
    story_count: 0,
    translations_meta: {
      available: false,
      generated_at: null,
      matched_stories: 0,
      plain_stories: 0,
    },
    sections,
    stories: [],
    rejected,
  };
}

/**
 * Transforms and strictly validates raw feed JSON into Kcxu.news stories.json shape.
 * Enforces:
 * - Five tiers (Local, Regional, State, National, Global)
 * - No opinion/editorial URLs
 * - Exactly two references: corroborated === true and two independent publishers
 * - 100% proof quotes: every fact has >= 1 quote (>= 6 words) tied to a listed source URL,
 *   and the main claim (fact 0) has proof quotes from >= 2 distinct publishers.
 * - Never emits sample stories.
 */
export function transformFeed(
  rawFeed,
  { sourceLabel = '../feeds/latest.json', translationsRaw = null, gateStatus = null } = {}
) {
  if (!rawFeed || typeof rawFeed !== 'object' || !Array.isArray(rawFeed.stories)) {
    throw new Error('Feed JSON must be an object containing a "stories" array.');
  }

  const generatedAt = normalizeDate(rawFeed.generated_at) || new Date().toISOString();
  const translationIndex = buildTranslationIndex(translationsRaw);
  const stories = [];
  const rejected = [];
  const seenSlugs = new Set();

  for (const [index, raw] of rawFeed.stories.entries()) {
    const label = raw?.headline || `story[${index}]`;

    if (!raw || typeof raw !== 'object') {
      rejected.push({ headline: label, reason: 'Story entry is not an object.' });
      continue;
    }

    const tier = typeof raw.tier === 'string' ? raw.tier.trim() : '';
    if (!TIERS.includes(tier)) {
      rejected.push({ headline: label, reason: `Invalid tier "${tier}". Must be one of: ${TIERS.join(', ')}.` });
      continue;
    }

    const headline = typeof raw.headline === 'string' ? raw.headline.replace(/\s+/g, ' ').trim() : '';
    if (!headline) {
      rejected.push({ headline: label, reason: 'Missing headline.' });
      continue;
    }

    if (!Array.isArray(raw.facts)) {
      rejected.push({ headline, reason: 'Missing facts array.' });
      continue;
    }
    const facts = raw.facts
      .map((f) => (typeof f === 'string' ? f.replace(/\s+/g, ' ').trim() : ''))
      .filter(Boolean);
    if (facts.length === 0) {
      rejected.push({ headline, reason: 'Story has no verified facts.' });
      continue;
    }

    if (!Array.isArray(raw.sources) || raw.sources.length === 0) {
      rejected.push({ headline, reason: 'Story has no sources.' });
      continue;
    }

    const validSources = [];
    const rejectedSources = [];
    let firstValidRawUrl = null;

    for (const src of raw.sources) {
      if (!src || typeof src !== 'object') {
        rejectedSources.push({ url: null, reason: 'Malformed source entry.' });
        continue;
      }
      const outlet = typeof src.outlet === 'string' ? src.outlet.replace(/\s+/g, ' ').trim() : '';
      const url = typeof src.url === 'string' ? src.url.trim() : '';
      const published = normalizeDate(src.published);

      if (!outlet) {
        rejectedSources.push({ url, reason: 'Missing outlet name.' });
        continue;
      }
      if (!url) {
        rejectedSources.push({ url, reason: 'Missing source URL.' });
        continue;
      }
      if (isOpinionUrl(url)) {
        rejectedSources.push({ url, reason: 'Refused opinion/editorial URL.' });
        continue;
      }
      if (!published) {
        rejectedSources.push({ url, reason: 'Invalid or missing published date.' });
        continue;
      }
      if (!firstValidRawUrl) firstValidRawUrl = url;
      validSources.push({ outlet, published, url, publisher: getPublisherDomain(url) });
    }

    if (rejectedSources.length > 0) {
      rejected.push({
        headline,
        reason: `Refused source(s): ${rejectedSources.map((r) => `${r.reason} (${r.url || 'no url'})`).join('; ')}`,
      });
    }

    const uniquePublishers = new Set(validSources.map((s) => s.publisher).filter(Boolean));
    if (raw.corroborated !== true || raw.sources.length !== 2 || uniquePublishers.size !== 2) {
      rejected.push({
        headline,
        reason: 'Refused story: requires corroborated: true and exactly two references from independent publishers.',
      });
      continue;
    }

    // Validate proof quotes: [{"fact": index, "url", "quote"}]
    const rawProof = Array.isArray(raw.proof) ? raw.proof : [];
    const sourceByUrl = new Map(validSources.map((s) => [normalizeUrlKey(s.url), s]));
    const validProof = [];

    for (const entry of rawProof) {
      if (!entry || typeof entry !== 'object') continue;
      const factIndex = Number(entry.fact);
      const quote = typeof entry.quote === 'string' ? entry.quote.replace(/\s+/g, ' ').trim() : '';
      const url = typeof entry.url === 'string' ? entry.url.trim() : '';
      const matchedSource = sourceByUrl.get(normalizeUrlKey(url));
      if (!Number.isInteger(factIndex) || factIndex < 0 || factIndex >= facts.length) continue;
      if (!matchedSource) continue;
      if (wordCount(quote) < 6) continue;
      validProof.push({
        fact: factIndex,
        url: matchedSource.url,
        outlet: matchedSource.outlet,
        published: matchedSource.published,
        publisher: matchedSource.publisher,
        quote,
      });
    }

    const missingProofFacts = [];
    for (let i = 0; i < facts.length; i += 1) {
      if (!validProof.some((p) => p.fact === i)) {
        missingProofFacts.push(i + 1);
      }
    }
    if (missingProofFacts.length > 0) {
      rejected.push({
        headline,
        reason: `Refused story missing proof quotes for fact(s): ${missingProofFacts.join(', ')}.`,
      });
      continue;
    }

    const mainClaimPublishers = new Set(
      validProof.filter((p) => p.fact === 0).map((p) => p.publisher)
    );
    if (mainClaimPublishers.size < 2) {
      rejected.push({
        headline,
        reason: 'Refused story: main claim (fact 1) requires proof quotes from at least two independent publishers.',
      });
      continue;
    }

    // Sort sources newest first for display while preserving first source URL for translation lookup
    validSources.sort((a, b) => new Date(b.published).getTime() - new Date(a.published).getTime());

    let slug = makeSlug(tier, headline);
    if (seenSlugs.has(slug)) {
      slug = `${slug}-${index}`;
    }
    seenSlugs.add(slug);

    const latestPublished = validSources[0].published;

    // Match story translation on the story's first source URL (fallback to any valid source URL)
    const matchedTranslations =
      translationIndex.get(normalizeUrlKey(firstValidRawUrl)) ||
      validSources.map((s) => translationIndex.get(normalizeUrlKey(s.url))).find(Boolean) ||
      {};

    const translations = {};
    for (const lang of TRANSLATED_LANGS) {
      translations[lang] = matchedTranslations[lang] || null;
    }

    const rawPlain = matchedTranslations.plain || null;
    const plain = rawPlain
      ? {
          headline: rawPlain.headline || headline,
          summary: rawPlain.summary || buildSummaryFromFacts(rawPlain.facts?.length ? rawPlain.facts : facts),
          facts: rawPlain.facts || [],
        }
      : null;

    const factItems = facts.map((text, factIdx) => ({
      index: factIdx,
      text,
      proofs: validProof
        .filter((p) => p.fact === factIdx)
        .map(({ url, outlet, published, quote }) => ({ url, outlet, published, quote })),
    }));

    stories.push({
      slug,
      tier,
      section_slug: SECTION_META[tier].slug,
      headline,
      summary: buildSummaryFromFacts(facts),
      facts,
      proof: validProof.map(({ fact, url, outlet, published, quote }) => ({
        fact,
        url,
        outlet,
        published,
        quote,
      })),
      fact_items: factItems,
      corroborated: true,
      approval: raw.approval ?? null,
      publisher_count: uniquePublishers.size,
      published_at: latestPublished,
      primary_source_url: firstValidRawUrl || validSources[0].url,
      sources: validSources.map(({ outlet, published, url }) => ({ outlet, published, url })),
      translations,
      plain,
      is_sample: false,
    });
  }

  // Order stories by editorial tier priority (Local -> Regional -> State -> National -> Global), then newest first
  const tierOrder = new Map(TIERS.map((t, i) => [t, i]));
  stories.sort((a, b) => {
    const tDiff = tierOrder.get(a.tier) - tierOrder.get(b.tier);
    if (tDiff !== 0) return tDiff;
    return new Date(b.published_at).getTime() - new Date(a.published_at).getTime();
  });

  const sections = TIERS.map((tier) => ({
    ...SECTION_META[tier],
    tier,
    count: stories.filter((s) => s.tier === tier).length,
  }));

  const translationsMeta = {
    available: translationIndex.size > 0,
    generated_at:
      translationsRaw && typeof translationsRaw.generated_at === 'string'
        ? translationsRaw.generated_at
        : null,
    matched_stories: stories.filter((s) =>
      TRANSLATED_LANGS.some((lang) => Boolean(s.translations[lang]))
    ).length,
    plain_stories: stories.filter((s) => Boolean(s.plain)).length,
  };

  return {
    generated_at: generatedAt,
    updated_at: new Date().toISOString(),
    is_sample: false,
    proof_gate_passed: true,
    gate_status: gateStatus || {
      verify_passed: true,
      review_passed: true,
      checked_at: new Date().toISOString(),
      errors: [],
    },
    source_feed: sourceLabel,
    story_count: stories.length,
    translations_meta: translationsMeta,
    sections,
    stories,
    rejected,
  };
}

/**
 * Runs both required newsroom gates:
 * 1) node ../scripts/verify.mjs
 * 2) node ../scripts/review.mjs check
 * Never weakens, bypasses, or calls review.mjs pass.
 */
// sitePreapproved is for the website import only; podcast, YouTube and notebook callers keep the two-desk default.
export function runNewsroomGates({ newsroomRoot = NEWSROOM_ROOT, sitePreapproved = false } = {}) {
  const verifyScript = path.join(newsroomRoot, 'scripts', 'verify.mjs');
  const reviewScript = path.join(newsroomRoot, 'scripts', 'review.mjs');
  const checkedAt = new Date().toISOString();
  const errors = [];

  let verifyPassed = false;
  let verifyOutput = '';
  if (!fs.existsSync(verifyScript)) {
    verifyOutput = `verify.mjs not found at ${verifyScript}`;
    errors.push(verifyOutput);
  } else {
    const res = spawnSync(process.execPath, [verifyScript], {
      cwd: newsroomRoot,
      encoding: 'utf8',
      timeout: 120000,
    });
    verifyOutput = `${res.stdout || ''}${res.stderr || ''}`.trim();
    verifyPassed = res.status === 0;
    if (!verifyPassed) {
      errors.push(`Proof check (verify.mjs) failed: ${verifyOutput || `exit ${res.status}`}`);
    }
  }

  let reviewPassed = false;
  let reviewOutput = '';
  if (!fs.existsSync(reviewScript)) {
    reviewOutput = `review.mjs not found at ${reviewScript}`;
    errors.push(reviewOutput);
  } else {
    const res = spawnSync(process.execPath, [reviewScript, 'check'], {
      cwd: newsroomRoot,
      encoding: 'utf8',
      timeout: 30000,
    });
    reviewOutput = `${res.stdout || ''}${res.stderr || ''}`.trim();
    reviewPassed = res.status === 0;
    if (!reviewPassed) {
      errors.push(`Two-desk sign-off (review.mjs check) failed: ${reviewOutput || `exit ${res.status}`}`);
    }
  }

  let approvals = null;
  if (sitePreapproved && verifyPassed && !reviewPassed && fs.existsSync(reviewScript)) {
    const res = spawnSync(process.execPath, [reviewScript, 'check-site'], { cwd: newsroomRoot, encoding: 'utf8', timeout: 30000 });
    try { approvals = JSON.parse(res.stdout).stories; } catch { errors.push(`check-site failed: ${res.stderr || res.status}`); }
    for (const [i, a] of (approvals ?? []).entries()) if (!a.approval) errors.push(`Story ${i + 1} waits for both desks: ${a.problems.join('; ')}`);
  }

  return {
    approvals,
    passed: verifyPassed && (reviewPassed || Boolean(approvals?.some((a) => a.approval))),
    verify_passed: verifyPassed,
    review_passed: reviewPassed,
    verify_output: verifyOutput,
    review_output: reviewOutput,
    checked_at: checkedAt,
    errors,
  };
}

/**
 * Parses SubRip (.srt) text into structured cue objects for accessible transcript & chapter jumps.
 */
export function parseSrtCues(srtText) {
  const normalized = String(srtText).replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) return [];
  const blocks = normalized.split(/\n{2,}/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const timeIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeIdx === -1) continue;
    const match = lines[timeIdx].match(
      /(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/
    );
    if (!match) continue;
    const startSec =
      Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]) + Number(match[4]) / 1000;
    const endSec =
      Number(match[5]) * 3600 + Number(match[6]) * 60 + Number(match[7]) + Number(match[8]) / 1000;
    const text = lines.slice(timeIdx + 1).join(' ').trim();
    if (!text) continue;
    const mins = Math.floor(startSec / 60);
    const secs = Math.floor(startSec % 60);
    cues.push({
      index: cues.length + 1,
      startSec: Number(startSec.toFixed(2)),
      endSec: Number(endSec.toFixed(2)),
      timestamp: `${mins}:${String(secs).padStart(2, '0')}`,
      text,
    });
  }
  return cues;
}

/**
 * Converts SubRip (.srt) subtitles into WebVTT (.vtt) for HTML5 <track>.
 */
export function srtToVtt(srtText) {
  const normalized = String(srtText).replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) return 'WEBVTT\n\n';
  const converted = normalized.replace(
    /(\d{2}:\d{2}:\d{2}),(\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}),(\d{3})/g,
    '$1.$2 --> $3.$4'
  );
  return `WEBVTT\n\n${converted}\n`;
}

function probeMediaDurationSeconds(filePath) {
  try {
    const out = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', filePath],
      { encoding: 'utf8', timeout: 5000 }
    ).trim();
    const num = Number(out);
    if (!Number.isNaN(num) && num > 0) return Math.round(num);
  } catch {
    // ffprobe optional; fall back cleanly
  }
  return null;
}

function formatDurationClock(totalSeconds) {
  if (!totalSeconds || totalSeconds <= 0) return null;
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Detects ../output/kcxu-news-YYYY-MM-DD.mp4 (+ .srt) and syncs to public/briefings/.
 */
export function syncBriefingVideo({
  outputDir = path.resolve(SITE_ROOT, '..', 'output'),
  publicBriefingsDir = path.resolve(SITE_ROOT, 'public', 'briefings'),
  preferredDate = null,
} = {}) {
  fs.mkdirSync(publicBriefingsDir, { recursive: true });

  for (const entry of fs.readdirSync(publicBriefingsDir)) {
    if (/^kcxu-news-.*\.(mp4|srt|vtt)$/i.test(entry)) {
      fs.rmSync(path.join(publicBriefingsDir, entry), { force: true });
    }
  }

  if (!fs.existsSync(outputDir)) {
    return { available: false, reason: 'Output directory not found.' };
  }

  const candidates = fs
    .readdirSync(outputDir)
    .map((name) => {
      const m = name.match(/^kcxu-news-(\d{4}-\d{2}-\d{2})\.mp4$/);
      if (!m) return null;
      const fullPath = path.join(outputDir, name);
      const stat = fs.statSync(fullPath);
      if (!stat.isFile() || stat.size === 0) return null;
      return { name, date: m[1], fullPath, size: stat.size };
    })
    .filter(Boolean)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (candidates.length === 0) {
    return { available: false, reason: 'No daily video briefing file found.' };
  }

  const chosen =
    (preferredDate && candidates.find((c) => c.date === preferredDate)) || candidates[0];

  const destMp4 = path.join(publicBriefingsDir, chosen.name);
  fs.copyFileSync(chosen.fullPath, destMp4);

  const srtName = `kcxu-news-${chosen.date}.srt`;
  const srcSrt = path.join(outputDir, srtName);
  let vttPath = null;
  let srtPath = null;
  let cues = [];
  let durationSeconds = probeMediaDurationSeconds(chosen.fullPath);

  if (fs.existsSync(srcSrt) && fs.statSync(srcSrt).size > 0) {
    const destSrt = path.join(publicBriefingsDir, srtName);
    const vttName = `kcxu-news-${chosen.date}.vtt`;
    const destVtt = path.join(publicBriefingsDir, vttName);
    const srtContent = fs.readFileSync(srcSrt, 'utf8');
    fs.copyFileSync(srcSrt, destSrt);
    fs.writeFileSync(destVtt, srtToVtt(srtContent), 'utf8');
    srtPath = `/briefings/${srtName}`;
    vttPath = `/briefings/${vttName}`;
    cues = parseSrtCues(srtContent);
    if (!durationSeconds && cues.length > 0) {
      durationSeconds = Math.round(cues[cues.length - 1].endSec);
    }
  }

  return {
    available: true,
    date: chosen.date,
    filename: chosen.name,
    videoPath: `/briefings/${chosen.name}`,
    vttPath,
    srtPath,
    fileSizeBytes: chosen.size,
    durationSeconds,
    durationLabel: formatDurationClock(durationSeconds),
    cues,
  };
}

/**
 * Scans ../output/kcxu-news-YYYY-MM-DD.mp3 files plus Podcastfy two-host episodes
 * (src/data/podcastfy-manifest.json) and YouTube links (src/data/youtube-uploads.json),
 * syncs audio to public/podcast/, and returns structured metadata for /podcast/,
 * category section pages, /podcast.xml, /podcast/{section}.xml, and Radio.co (/podcast/latest.mp3).
 */
export function syncPodcastEpisodes({
  outputDir = path.resolve(SITE_ROOT, '..', 'output'),
  publicPodcastDir = path.resolve(SITE_ROOT, 'public', 'podcast'),
  gatesPassed = true,
} = {}) {
  fs.mkdirSync(publicPodcastDir, { recursive: true });

  const manifestPath = path.join(SITE_ROOT, 'src', 'data', 'podcastfy-manifest.json');
  const ytUploadsPath = path.join(SITE_ROOT, 'src', 'data', 'youtube-uploads.json');
  let podcastfyManifest = null;
  if (gatesPassed && fs.existsSync(manifestPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      if (parsed && parsed.fullEpisode && fs.existsSync(path.join(SITE_ROOT, 'public', parsed.fullEpisode.audioPath.replace(/^\//, '')))) {
        podcastfyManifest = parsed;
      }
    } catch {
      podcastfyManifest = null;
    }
  }

  let ytUploads = { episodes: {} };
  if (fs.existsSync(ytUploadsPath)) {
    try {
      ytUploads = JSON.parse(fs.readFileSync(ytUploadsPath, 'utf8')) || { episodes: {} };
    } catch {
      ytUploads = { episodes: {} };
    }
  }

  // Clean stale non-Podcastfy episode MP3s & transcripts while preserving cover-3000.png and valid Podcastfy audio
  const keepFiles = new Set(['cover-3000.png']);
  if (podcastfyManifest) {
    if (podcastfyManifest.fullEpisode?.filename) keepFiles.add(podcastfyManifest.fullEpisode.filename);
    if (podcastfyManifest.fullEpisode?.transcriptPath) {
      keepFiles.add(path.basename(podcastfyManifest.fullEpisode.transcriptPath));
    }
    keepFiles.add('latest.mp3');
    for (const langEp of Object.values(podcastfyManifest.languageEpisodes || {})) {
      if (!langEp) continue;
      if (langEp.filename) keepFiles.add(langEp.filename);
      if (langEp.latestAudioPath) keepFiles.add(path.basename(langEp.latestAudioPath));
      if (langEp.transcriptPath) keepFiles.add(path.basename(langEp.transcriptPath));
    }
    for (const cat of Object.values(podcastfyManifest.categoryEpisodes || {})) {
      if (!cat) continue;
      if (cat.filename) keepFiles.add(cat.filename);
      if (cat.latestAudioPath) keepFiles.add(path.basename(cat.latestAudioPath));
      if (cat.transcriptPath) keepFiles.add(path.basename(cat.transcriptPath));
    }
  }

  for (const entry of fs.readdirSync(publicPodcastDir)) {
    if (!keepFiles.has(entry) && /\.(mp3|srt|txt)$/i.test(entry)) {
      fs.rmSync(path.join(publicPodcastDir, entry), { force: true });
    }
  }

  const outputEpisodes = [];
  if (gatesPassed && fs.existsSync(outputDir)) {
    const mp3Files = fs
      .readdirSync(outputDir)
      .map((name) => {
        const m = name.match(/^kcxu-news-(\d{4}-\d{2}-\d{2})\.mp3$/);
        if (!m) return null;
        const fullPath = path.join(outputDir, name);
        const stat = fs.statSync(fullPath);
        if (!stat.isFile() || stat.size === 0) return null;
        return { name, date: m[1], fullPath, size: stat.size, mtime: stat.mtime };
      })
      .filter(Boolean)
      .sort((a, b) => b.date.localeCompare(a.date));

    for (const file of mp3Files) {
      const destMp3 = path.join(publicPodcastDir, file.name);
      fs.copyFileSync(file.fullPath, destMp3);

      let durationSeconds = probeMediaDurationSeconds(file.fullPath);
      let summary =
        'Daily curated local, regional, California state, national, and global news briefing from KCXU 92.7 FM. Narration is AI-generated from proven source facts.';
      let cues = [];
      let transcriptText = null;
      let transcriptPath = null;

      const matchingSrt = path.join(outputDir, `kcxu-news-${file.date}.srt`);
      const matchingTxt = path.join(outputDir, `kcxu-news-${file.date}.txt`);
      if (fs.existsSync(matchingSrt) && fs.statSync(matchingSrt).size > 0) {
        const srtContent = fs.readFileSync(matchingSrt, 'utf8');
        cues = parseSrtCues(srtContent);
        if (!durationSeconds && cues.length > 0) {
          durationSeconds = Math.round(cues[cues.length - 1].endSec);
        }
        if (cues.length > 0) {
          transcriptText = cues.map((c) => c.text).join(' ');
          const previewText = cues.slice(0, 3).map((c) => c.text).join(' ');
          summary = `${previewText} (AI-generated narration from verified KCXU 92.7 FM newsroom facts.)`;
        }
        const txtDestName = `kcxu-news-${file.date}-transcript.txt`;
        if (transcriptText) {
          fs.writeFileSync(
            path.join(publicPodcastDir, txtDestName),
            `KCXU 92.7 FM News — ${file.date} Transcript (AI-generated narration)\n\n${cues.map((c) => `[${c.timestamp}] ${c.text}`).join('\n')}\n`,
            'utf8'
          );
          transcriptPath = `/podcast/${txtDestName}`;
        }
      } else if (fs.existsSync(matchingTxt) && fs.statSync(matchingTxt).size > 0) {
        transcriptText = fs.readFileSync(matchingTxt, 'utf8').trim();
        const txtDestName = `kcxu-news-${file.date}-transcript.txt`;
        fs.copyFileSync(matchingTxt, path.join(publicPodcastDir, txtDestName));
        transcriptPath = `/podcast/${txtDestName}`;
      }

      const humanDate = new Intl.DateTimeFormat('en-US', {
        timeZone: 'UTC',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(`${file.date}T12:00:00Z`));

      outputEpisodes.push({
        guid: `kcxu-news-${file.date}`,
        date: file.date,
        engine: 'piper-briefing',
        title: `KCXU 92.7 FM News — ${humanDate}`,
        pubDateIso: file.mtime.toISOString(),
        pubDateRfc2822: file.mtime.toUTCString(),
        filename: file.name,
        audioPath: `/podcast/${file.name}`,
        fileSizeBytes: file.size,
        durationSeconds: durationSeconds || 0,
        durationLabel: formatDurationClock(durationSeconds),
        summary,
        cuesCount: cues.length,
        transcript: cues,
        transcriptText,
        transcriptPath,
        youtubeUrl: ytUploads.episodes?.[`full-${file.date}`] || null,
      });
    }
  }

  // Prefer Podcastfy two-host episode for its edition date, keeping older archive episodes too
  const episodes = [];
  const seenDates = new Set();
  if (podcastfyManifest?.fullEpisode) {
    const pEp = {
      ...podcastfyManifest.fullEpisode,
      youtubeUrl: ytUploads.episodes?.[`full-${podcastfyManifest.fullEpisode.date}`] || null,
    };
    episodes.push(pEp);
    seenDates.add(pEp.date);
  }
  for (const ep of outputEpisodes) {
    if (!seenDates.has(ep.date)) {
      episodes.push(ep);
      seenDates.add(ep.date);
    }
  }

  // Always keep newest approved episodes first
  episodes.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

  // Keep direct, no-redirect /podcast/latest.mp3 synced to the newest approved episode
  const latestMp3Dest = path.join(publicPodcastDir, 'latest.mp3');
  if (episodes.length > 0) {
    const firstFile = path.join(SITE_ROOT, 'public', episodes[0].audioPath.replace(/^\//, ''));
    if (fs.existsSync(firstFile)) {
      fs.copyFileSync(firstFile, latestMp3Dest);
    }
  }

  const categoryEpisodes = {};
  for (const tier of TIERS) {
    const slug = tier.toLowerCase();
    const rawCat = podcastfyManifest?.categoryEpisodes?.[slug] || null;
    if (rawCat && fs.existsSync(path.join(SITE_ROOT, 'public', rawCat.audioPath.replace(/^\//, '')))) {
      categoryEpisodes[slug] = {
        ...rawCat,
        youtubeUrl: ytUploads.episodes?.[`${slug}-${rawCat.date}`] || null,
      };
    } else {
      categoryEpisodes[slug] = null;
    }
  }

  const languageEpisodes = {};
  for (const langCode of ['en', 'es', 'vi', 'zh', 'tl']) {
    const rawLangEp = podcastfyManifest?.languageEpisodes?.[langCode] || null;
    if (rawLangEp && fs.existsSync(path.join(SITE_ROOT, 'public', rawLangEp.audioPath.replace(/^\//, '')))) {
      languageEpisodes[langCode] = {
        ...rawLangEp,
        youtubeUrl: ytUploads.episodes?.[`${langCode}-${rawLangEp.date}`] || null,
      };
    } else {
      languageEpisodes[langCode] = null;
    }
  }

  return {
    title: 'KCXU 92.7 FM News',
    updated_at: new Date().toISOString(),
    coverPath: '/podcast/cover-3000.png',
    engine: podcastfyManifest ? podcastfyManifest.engine : 'newsroom-audio',
    radioCoLatestPath: episodes.length > 0 ? '/podcast/latest.mp3' : null,
    episodes,
    languageEpisodes,
    categoryEpisodes,
  };
}

function parseArgs(argv) {
  const args = {
    input: process.env.KCXU_FEED_PATH || path.resolve(NEWSROOM_ROOT, 'feeds', 'latest.json'),
    translations:
      process.env.KCXU_TRANSLATIONS_PATH || path.resolve(NEWSROOM_ROOT, 'feeds', 'translations.json'),
    output: path.resolve(SITE_ROOT, 'src', 'data', 'stories.json'),
    briefingOut: path.resolve(SITE_ROOT, 'src', 'data', 'briefing.json'),
    podcastOut: path.resolve(SITE_ROOT, 'src', 'data', 'podcast.json'),
    allowEmptyBuild: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    if (flag === '--input' && argv[i + 1]) {
      args.input = path.resolve(argv[++i]);
    } else if (flag === '--translations' && argv[i + 1]) {
      args.translations = path.resolve(argv[++i]);
    } else if (flag === '--output' && argv[i + 1]) {
      args.output = path.resolve(argv[++i]);
    } else if (flag === '--allow-empty-build') {
      args.allowEmptyBuild = true;
    }
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const sourceLabel = path.relative(SITE_ROOT, args.input);

  // Always run both mandatory newsroom gates first: verify.mjs and review.mjs check.
  const gates = runNewsroomGates({ sitePreapproved: true });
  const gateStatus = {
    verify_passed: gates.verify_passed,
    review_passed: gates.review_passed,
    checked_at: gates.checked_at,
    errors: gates.errors,
  };

  // Sync briefing video & podcast audio strictly from ../output/ + verified Podcastfy shows.
  const syncMedia = (preferredDate = null, gatesPassed = true) => {
    const briefing = syncBriefingVideo({ preferredDate });
    fs.writeFileSync(args.briefingOut, `${JSON.stringify(briefing, null, 2)}\n`, 'utf8');
    const podcast = syncPodcastEpisodes({ gatesPassed });
    fs.writeFileSync(args.podcastOut, `${JSON.stringify(podcast, null, 2)}\n`, 'utf8');
    return { briefing, podcast };
  };

  if (!gates.passed) {
    console.error('[update-stories] REFUSED UPDATE: proof check or two-desk sign-off failed.');
    for (const err of gates.errors) {
      console.error(`  - ${err}`);
    }

    // Preserve a previously verified & two-desk-approved edition (and its podcast/briefing assets)
    // instead of wiping the site or deleting tracked public/podcast/* files when a newer draft fails review.
    let preservedPrior = null;
    if (fs.existsSync(args.output)) {
      try {
        const existing = JSON.parse(fs.readFileSync(args.output, 'utf8'));
        const validPrior =
          existing &&
          existing.proof_gate_passed === true &&
          existing.is_sample === false &&
          Array.isArray(existing.stories) &&
          existing.stories.length > 0 &&
          existing.stories.every(
            (s) =>
              s &&
              s.is_sample === false &&
              s.corroborated === true &&
              (s.approval === 'two-desk' || s.approval === 'preapproved-outlets') &&
              Array.isArray(s.sources) &&
              s.sources.length === 2 &&
              s.sources.every((src) => src && typeof src.url === 'string' && !isOpinionUrl(src.url))
          );
        if (validPrior) {
          preservedPrior = existing;
        }
      } catch {
        preservedPrior = null;
      }
    }

    if (preservedPrior) {
      console.log(
        `[update-stories] Preserved prior approved edition (${preservedPrior.generated_at}, ${preservedPrior.stories.length} proven stories) and existing podcast/briefing assets; unapproved draft was not imported.`
      );
    } else {
      // Write a clean empty state so no stale or unverified stories remain in src/data/stories.json
      const emptyPayload = buildEmptyStoriesPayload({ sourceLabel, gateStatus });
      fs.mkdirSync(path.dirname(args.output), { recursive: true });
      fs.writeFileSync(args.output, `${JSON.stringify(emptyPayload, null, 2)}\n`, 'utf8');
      const { briefing, podcast } = syncMedia(null, false);

      console.log(
        `[update-stories] Wrote empty state (0 stories) to ${path.relative(SITE_ROOT, args.output)}; briefing: ${briefing.available ? briefing.filename : 'none'}; podcast episodes: ${podcast.episodes.length}.`
      );
    }

    if (!args.allowEmptyBuild) {
      process.exit(1);
    }
    return;
  }

  // Both gates passed: parse and transform feed
  let rawFeed = null;
  if (!fs.existsSync(args.input)) {
    console.error(`[update-stories] Feed file not found at ${args.input}.`);
    process.exit(1);
  }

  try {
    const parsed = JSON.parse(fs.readFileSync(args.input, 'utf8'));
    if (parsed && Array.isArray(parsed.stories)) {
      // Always overwrite approval so the feed cannot claim one. Stories waiting for the desks are left out.
      const basis = (i) => (gates.approvals ? gates.approvals[i]?.approval : 'two-desk');
      rawFeed = { ...parsed, stories: parsed.stories.map((s, i) => ({ ...s, approval: basis(i) })).filter((s) => s.approval) };
    } else {
      throw new Error('Feed file is not in the {"stories": [...]} format.');
    }
  } catch (err) {
    console.error(`[update-stories] Failed to parse feed JSON: ${err.message}`);
    process.exit(1);
  }

  let translationsRaw = null;
  if (fs.existsSync(args.translations)) {
    try {
      const parsedTr = JSON.parse(fs.readFileSync(args.translations, 'utf8'));
      if (parsedTr && typeof parsedTr === 'object') {
        translationsRaw = parsedTr;
      }
    } catch (err) {
      console.warn(`[update-stories] Warning: ignoring malformed translations.json (${err.message})`);
    }
  }

  const result = transformFeed(rawFeed, { sourceLabel, translationsRaw, gateStatus });
  result.stories = attachExistingStoryAudio(result.stories);

  fs.mkdirSync(path.dirname(args.output), { recursive: true });
  fs.writeFileSync(args.output, `${JSON.stringify(result, null, 2)}\n`, 'utf8');

  const editionDate = result.generated_at.slice(0, 10);
  const { briefing, podcast } = syncMedia(editionDate);

  console.log(
    `[update-stories] Verified & approved: wrote ${result.stories.length} proven stories to ${path.relative(SITE_ROOT, args.output)} (rejected: ${result.rejected.length}, translations matched: ${result.translations_meta.matched_stories}).`
  );
  console.log(
    `[update-stories] Daily briefing video: ${briefing.available ? `${briefing.filename} (captions: ${briefing.vttPath ? 'yes' : 'no'}, duration: ${briefing.durationLabel || 'n/a'})` : 'not present (player hidden)'}.`
  );
  console.log(
    `[update-stories] Podcast episodes synced: ${podcast.episodes.length} (${podcast.episodes.map((e) => e.filename).join(', ') || 'none'}).`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
