#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isOpinionUrl,
  transformFeed,
  srtToVtt,
  parseSrtCues,
  TIERS,
} from './update-stories.mjs';
import {
  WEATHER_LOCATIONS,
  fToC,
  mphToKph,
  mapNwsConditionKey,
  mapWmoCondition,
} from './update-weather.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(SITE_ROOT, 'dist');
const LANGS = ['en', 'es', 'vi', 'zh', 'tl'];
const NON_EN_LANGS = ['es', 'vi', 'zh', 'tl'];
const EXPECTED_TIERS = ['Local', 'Regional', 'State', 'National', 'Global'];

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  ✗ ${name}`);
    console.error(`    ${err.message}`);
  }
}

console.log('\nKcxu.news Health Check & Test Suite\n');

// ---------------------------------------------------------------------------
// 1. Editorial Filter & Proof Pipeline Unit Tests
// ---------------------------------------------------------------------------
console.log('1. Story updater, 5-tier model, and 100% proof rules');

test('TIERS contains all five required categories in order', () => {
  assert.deepEqual(TIERS, EXPECTED_TIERS);
});

test('refuses opinion, editorial, commentary, op-ed, column, and blog URLs', () => {
  const blocked = [
    'https://example.com/opinion/why-buses-matter',
    'https://example.com/2026/12/editorial/water-policy',
    'https://example.com/commentary/budget-view',
    'https://example.com/op-ed/housing',
    'https://example.com/letters-to-the-editor/roads',
    'https://opinion.example.com/daily-take',
    'https://example.com/news/item?section=opinion',
    'javascript:alert(1)',
    'not-a-url',
  ];
  for (const url of blocked) {
    assert.equal(isOpinionUrl(url), true, `Expected opinion/invalid URL to be refused: ${url}`);
  }
  const allowed = [
    'https://sanjosespotlight.com/silicon-valley-lawmakers-data-center-bill-to-aid-communities/',
    'https://www.npr.org/2026/12/16/nx-s1-6080240/border-patrol-agent-charged-with-murder',
    'https://calmatters.org/politics/2026/12/california-wilfire-liability-package-new-legislature/',
  ];
  for (const url of allowed) {
    assert.equal(isOpinionUrl(url), false, `Expected news URL to be allowed: ${url}`);
  }
});

test('transformFeed refuses single-source stories, opinion URLs, missing facts, and missing proof quotes', () => {
  const fixture = {
    generated_at: '2026-12-16T12:00:00Z',
    stories: [
      {
        tier: 'Local',
        headline: 'Single source story should never run',
        facts: ['Council voted 6-1 to approve the transit budget.'],
        corroborated: false,
        sources: [
          {
            outlet: 'San José Spotlight',
            published: '2026-12-16T10:00:00Z',
            url: 'https://sanjosespotlight.com/transit-budget/',
          },
        ],
        proof: [
          {
            fact: 0,
            url: 'https://sanjosespotlight.com/transit-budget/',
            quote: 'The city council voted 6-1 on Tuesday to approve the transit budget.',
          },
        ],
      },
      {
        tier: 'State',
        headline: 'Two publishers but missing proof quote for fact 2',
        facts: [
          'California lawmakers approved a water storage bond.',
          'The bond totals $4.5 billion over ten years.',
        ],
        corroborated: true,
        sources: [
          {
            outlet: 'CalMatters',
            published: '2026-12-16T09:00:00Z',
            url: 'https://calmatters.org/water-bond/',
          },
          {
            outlet: 'KQED',
            published: '2026-12-16T09:30:00Z',
            url: 'https://www.kqed.org/news/water-bond',
          },
        ],
        proof: [
          {
            fact: 0,
            url: 'https://calmatters.org/water-bond/',
            quote: 'California lawmakers approved a major water storage bond on Wednesday.',
          },
          {
            fact: 0,
            url: 'https://www.kqed.org/news/water-bond',
            quote: 'State legislators voted to pass the new water storage bond.',
          },
        ],
      },
      {
        tier: 'National',
        headline: 'Valid 100% proven two-publisher story',
        facts: [
          'Federal regulators finalized a grid reliability rule on Wednesday.',
          'Utilities have 18 months to submit compliance plans.',
        ],
        corroborated: true,
        sources: [
          {
            outlet: 'NPR',
            published: '2026-12-16T09:00:00Z',
            url: 'https://www.npr.org/2026/12/16/grid-rule',
          },
          {
            outlet: 'PBS NewsHour',
            published: '2026-12-16T10:00:00Z',
            url: 'https://www.pbs.org/newshour/nation/grid-rule',
          },
        ],
        proof: [
          {
            fact: 0,
            url: 'https://www.npr.org/2026/12/16/grid-rule',
            quote: 'Federal regulators finalized a nationwide grid reliability rule on Wednesday morning.',
          },
          {
            fact: 0,
            url: 'https://www.pbs.org/newshour/nation/grid-rule',
            quote: 'Regulators issued the final grid reliability rule Wednesday after two years of review.',
          },
          {
            fact: 1,
            url: 'https://www.pbs.org/newshour/nation/grid-rule',
            quote: 'Regional utilities now have 18 months to submit detailed compliance plans.',
          },
        ],
      },
    ],
  };

  const out = transformFeed(fixture);
  assert.equal(out.is_sample, false);
  assert.equal(out.sections.length, 5);
  assert.equal(out.stories.length, 1, 'Only the 100% proven two-publisher story should survive');
  assert.equal(out.stories[0].tier, 'National');
  assert.equal(out.stories[0].publisher_count, 2);
  assert.equal(out.stories[0].fact_items.length, 2);
  assert.equal(out.stories[0].fact_items[0].proofs.length, 2);
  assert.equal(out.stories[0].fact_items[1].proofs.length, 1);
  assert.ok(out.rejected.length >= 2);
});

test('transformFeed ingests translations and plain-language summaries from both array and URL-map formats', () => {
  const storyFixture = {
    generated_at: '2026-12-16T12:00:00Z',
    stories: [
      {
        tier: 'Local',
        headline: 'City approves transit signal upgrades',
        facts: ['San Jose approved funding for 20 transit signal priority intersections.'],
        corroborated: true,
        sources: [
          {
            outlet: 'San José Spotlight',
            published: '2026-12-16T10:00:00Z',
            url: 'https://sanjosespotlight.com/transit-signals/',
          },
          {
            outlet: 'KQED',
            published: '2026-12-16T10:30:00Z',
            url: 'https://www.kqed.org/news/transit-signals',
          },
        ],
        proof: [
          {
            fact: 0,
            url: 'https://sanjosespotlight.com/transit-signals/',
            quote: 'San Jose approved funding for 20 transit signal priority intersections on Tuesday.',
          },
          {
            fact: 0,
            url: 'https://www.kqed.org/news/transit-signals',
            quote: 'City officials voted to fund 20 transit signal priority intersections across San Jose.',
          },
        ],
      },
    ],
  };

  const arrayTranslations = {
    generated_at: '2026-12-16T12:05:00Z',
    stories: [
      {
        source_url: 'https://sanjosespotlight.com/transit-signals/',
        es: { headline: 'La ciudad aprueba mejoras de semáforos', summary: 'San José aprobó fondos para 20 cruces.' },
        plain: {
          headline: 'Buses will get faster green lights in San Jose',
          summary: 'San Jose approved money to upgrade 20 traffic lights so buses wait less.',
        },
      },
    ],
  };

  const mapTranslations = {
    'https://sanjosespotlight.com/transit-signals/': {
      es: { headline: 'La ciudad aprueba mejoras de semáforos', summary: 'San José aprobó fondos para 20 cruces.' },
      plain: 'San Jose will upgrade 20 traffic lights to help buses move faster.',
    },
  };

  const outArray = transformFeed(storyFixture, { translationsRaw: arrayTranslations });
  assert.equal(outArray.stories[0].translations.es.headline, 'La ciudad aprueba mejoras de semáforos');
  assert.equal(outArray.stories[0].plain.headline, 'Buses will get faster green lights in San Jose');
  assert.equal(outArray.translations_meta.plain_stories, 1);

  const outMap = transformFeed(storyFixture, { translationsRaw: mapTranslations });
  assert.equal(outMap.stories[0].translations.es.headline, 'La ciudad aprueba mejoras de semáforos');
  assert.equal(
    outMap.stories[0].plain.summary,
    'San Jose will upgrade 20 traffic lights to help buses move faster.'
  );
  assert.equal(outMap.translations_meta.plain_stories, 1);
});

test('srtToVtt and parseSrtCues handle standard SRT captions cleanly', () => {
  const sampleSrt = `1\n00:00:00,000 --> 00:00:12,500\nFirst line of caption.\n\n2\n00:00:13,000 --> 00:00:25,250\nSecond line.\n`;
  const vtt = srtToVtt(sampleSrt);
  assert.ok(vtt.startsWith('WEBVTT\n\n'));
  assert.ok(vtt.includes('00:00:00.000 --> 00:00:12.500'));
  const cues = parseSrtCues(sampleSrt);
  assert.equal(cues.length, 2);
  assert.equal(cues[1].timestamp, '0:13');
});

// ---------------------------------------------------------------------------
// 2. Built Site, Five Languages, Standards, Podcast, Links, Feeds & Embeds
// ---------------------------------------------------------------------------
console.log('\n2. Built site, multilingual routes, standards, feeds, and embeds');

const storiesPath = path.join(SITE_ROOT, 'src', 'data', 'stories.json');
const briefingPath = path.join(SITE_ROOT, 'src', 'data', 'briefing.json');
const podcastPath = path.join(SITE_ROOT, 'src', 'data', 'podcast.json');
const stationPath = path.join(SITE_ROOT, 'src', 'data', 'station.json');

assert.ok(fs.existsSync(storiesPath), 'src/data/stories.json must exist (run npm run build first)');
assert.ok(fs.existsSync(DIST_DIR), 'dist/ directory must exist (run npm run build first)');

const storiesData = JSON.parse(fs.readFileSync(storiesPath, 'utf8'));
const briefingData = JSON.parse(fs.readFileSync(briefingPath, 'utf8'));
const podcastData = JSON.parse(fs.readFileSync(podcastPath, 'utf8'));
const stationData = JSON.parse(fs.readFileSync(stationPath, 'utf8'));

test('zero sample stories exist in repo or build', () => {
  assert.equal(fs.existsSync(path.join(SITE_ROOT, 'src', 'data', 'sample-stories.json')), false);
  assert.equal(fs.existsSync(path.join(DIST_DIR, '.env.open-notebook')), false, 'Secret env file must never exist in dist/');
  assert.equal(fs.existsSync(path.join(SITE_ROOT, 'public', '.env.open-notebook')), false, 'Secret env file must never exist in public/');
  assert.equal(storiesData.is_sample, false, 'Build must never be in sample mode');
  assert.equal(storiesData.sections.length, 5, 'stories.json must define all 5 categories');
  for (const story of storiesData.stories) {
    assert.equal(story.is_sample, false);
    assert.equal(story.corroborated, true, 'Single-source story leaked into build');
    assert.ok(story.sources.length >= 2, 'Story with fewer than 2 sources leaked into build');
    assert.equal(story.headline.includes('[SAMPLE'), false);
    for (const src of story.sources) {
      assert.equal(isOpinionUrl(src.url), false, `Opinion URL leaked: ${src.url}`);
    }
  }
});

test('all required routes exist across all 5 languages, plus feeds, embeds, and sitemaps', () => {
  const requiredSuffixes = [
    'index.html',
    'local/index.html',
    'regional/index.html',
    'state/index.html',
    'national/index.html',
    'global/index.html',
    'weather/index.html',
    'standards/index.html',
    'podcast/index.html',
    'links/index.html',
    'call/index.html',
    'about/index.html',
    'corrections/index.html',
    'accessibility/index.html',
    'text/index.html',
    'embed/news/index.html',
    'embed/bar/index.html',
    'feed.xml',
    ...storiesData.stories.map((s) => `story/${s.slug}/index.html`),
  ];

  for (const lang of LANGS) {
    const prefix = lang === 'en' ? '' : `${lang}/`;
    for (const suffix of requiredSuffixes) {
      const rel = `${prefix}${suffix}`;
      const full = path.join(DIST_DIR, rel);
      assert.ok(fs.existsSync(full), `Missing built file: dist/${rel}`);
    }
  }

  for (const rootFile of [
    'news.json',
    'podcast.xml',
    'es/podcast.xml',
    'vi/podcast.xml',
    'zh/podcast.xml',
    'tl/podcast.xml',
    'podcast/local.xml',
    'podcast/regional.xml',
    'podcast/state.xml',
    'podcast/national.xml',
    'podcast/global.xml',
    'sitemap.xml',
    'news-sitemap.xml',
    'robots.txt',
    '_redirects',
    '_headers',
    'podcast/cover-3000.png',
    'brand/kcxu-logo.png',
    'brand/kcxu-logo-256.png',
    'brand/kcxu-logo-64.png',
  ]) {
    assert.ok(fs.existsSync(path.join(DIST_DIR, rootFile)), `Missing dist/${rootFile}`);
  }
});

function walkHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

const htmlFiles = walkHtmlFiles(DIST_DIR);
const fullSiteHtmlFiles = htmlFiles.filter((f) => {
  const rel = path.relative(DIST_DIR, f);
  return !rel.includes('embed/') && rel !== 'text/index.html' && !rel.endsWith('/text/index.html');
});
const textOnlyHtmlFiles = htmlFiles.filter((f) => {
  const rel = path.relative(DIST_DIR, f);
  return rel === 'text/index.html' || rel.endsWith('/text/index.html');
});
const embedHtmlFiles = htmlFiles.filter((f) => path.relative(DIST_DIR, f).includes('embed/'));

test('every main HTML page has landmarks, single <h1>, /standards + /accessibility + /text links, a11y controls, Radio.co player (no autoplay), one-tap links, and no sample leakage', () => {
  for (const file of fullSiteHtmlFiles) {
    const rel = path.relative(DIST_DIR, file);
    const html = fs.readFileSync(file, 'utf8');
    assert.ok(html.includes('<!DOCTYPE html>'), `${rel}: missing doctype`);
    assert.ok(html.includes('<main id="main-content"'), `${rel}: missing main landmark`);
    const h1Matches = html.match(/<h1\b/g) || [];
    assert.equal(h1Matches.length, 1, `${rel}: expected exactly 1 <h1>, found ${h1Matches.length}`);
    assert.equal(html.includes('SAMPLE DATA PREVIEW'), false, `${rel}: sample banner leaked`);
    assert.equal(html.includes('[SAMPLE'), false, `${rel}: sample marker leaked`);
    assert.ok(html.includes('/standards/'), `${rel}: must link to /standards/`);
    assert.ok(html.includes('/accessibility/'), `${rel}: must link to /accessibility/`);
    assert.ok(html.includes('/text/'), `${rel}: must link to /text/`);
    assert.ok(html.includes('data-text-size-btn="large"'), `${rel}: missing text size controls`);
    assert.ok(html.includes('data-contrast-toggle'), `${rel}: missing high-contrast toggle`);
    assert.ok(html.includes('data-plain-toggle'), `${rel}: missing plain-language toggle`);
    assert.ok(html.includes('aria-live="polite"'), `${rel}: missing ARIA live announcer`);
    assert.ok(html.includes(stationData.radioCo.embedUrl), `${rel}: missing Radio.co player embed URL`);
    assert.ok(html.includes(stationData.radioCo.statusUrl), `${rel}: missing Radio.co now-playing status URL`);
    assert.equal(/autoplay/i.test(html), false, `${rel}: autoplay attribute or parameter must not appear`);
    assert.ok(html.includes(stationData.links.listen), `${rel}: missing Listen Live link`);
    assert.ok(html.includes(stationData.phoneTel), `${rel}: missing one-tap Call In tel: link`);
    assert.ok(html.includes(stationData.links.station), `${rel}: missing kcxu.fm Station network link`);
    // YouTube link must stay hidden while stationData.links.youtube is empty
    if (!stationData.links.youtube) {
      assert.equal(html.replace(/youtube\.com\/@(GlennKirschner2|briantylercohen|MeidasTouch)/g, '').includes('youtube.com'), false, `${rel}: hidden YouTube URL leaked`);
    }
    assert.equal(
      /<img\b[^>]+src=["']https?:\/\//i.test(html),
      false,
      `${rel}: external third-party image detected`
    );
    const imgTags = html.match(/<img\b[^>]*>/gi) || [];
    for (const tag of imgTags) {
      assert.ok(/\balt=["'][^"']+["']/i.test(tag), `${rel}: <img> missing descriptive alt text: ${tag}`);
    }
  }
});

test('low-bandwidth /text/ pages exist in all 5 languages with zero scripts, zero images, zero iframes, and semantic structure', () => {
  assert.equal(textOnlyHtmlFiles.length, 5, `Expected 5 text-only pages, found ${textOnlyHtmlFiles.length}`);
  for (const file of textOnlyHtmlFiles) {
    const rel = path.relative(DIST_DIR, file);
    const html = fs.readFileSync(file, 'utf8');
    assert.ok(html.includes('<!DOCTYPE html>'), `${rel}: missing doctype`);
    assert.ok(html.includes('<main id="main-content"'), `${rel}: missing main landmark`);
    const h1Matches = html.match(/<h1\b/g) || [];
    assert.equal(h1Matches.length, 1, `${rel}: expected exactly 1 <h1>`);
    assert.equal(/<script\b/i.test(html), false, `${rel}: text-only page must not include <script>`);
    assert.equal(/<iframe\b/i.test(html), false, `${rel}: text-only page must not include <iframe>`);
    assert.equal(/<img\b/i.test(html), false, `${rel}: text-only page must not include <img>`);
    assert.equal(/<link[^>]+rel=["']stylesheet["']/i.test(html), false, `${rel}: text-only page must not load external stylesheets`);
    assert.ok(html.includes('/standards/'), `${rel}: missing /standards/ link`);
    assert.ok(html.includes('/accessibility/'), `${rel}: missing /accessibility/ link`);
    assert.ok(html.includes(stationData.phoneTel), `${rel}: missing tel: link`);
    assert.ok(html.includes(stationData.links.listen), `${rel}: missing Listen Live link`);
    assert.ok(Buffer.byteLength(html, 'utf8') < 25000, `${rel}: text-only HTML too heavy for low bandwidth`);
  }
});

test('/accessibility/ page documents WCAG 2.2 AA support, sign-language gap, and dj@kcxu.live help contact', () => {
  const a11yHtml = fs.readFileSync(path.join(DIST_DIR, 'accessibility', 'index.html'), 'utf8');
  assert.ok(a11yHtml.includes('WCAG 2.2'), '/accessibility missing WCAG 2.2 reference');
  assert.ok(a11yHtml.toLowerCase().includes('braille'), '/accessibility missing braille / screen reader section');
  assert.ok(a11yHtml.toLowerCase().includes('sign language'), '/accessibility must state sign language is not yet supported');
  assert.ok(a11yHtml.toLowerCase().includes('plain language'), '/accessibility missing plain language section');
  assert.ok(a11yHtml.includes('200%'), '/accessibility missing 200% zoom support note');
  assert.ok(a11yHtml.includes('/text/'), '/accessibility missing /text/ link');
  assert.ok(a11yHtml.includes('dj@kcxu.live'), '/accessibility missing dj@kcxu.live contact');
});

test('non-English pages have correct lang, hreflang alternates, and machine translation disclosure', () => {
  for (const lang of NON_EN_LANGS) {
    const frontHtml = fs.readFileSync(path.join(DIST_DIR, lang, 'index.html'), 'utf8');
    assert.ok(frontHtml.includes(`<html lang="${lang}"`), `${lang}/index.html: wrong html lang`);
    assert.ok(
      frontHtml.toLowerCase().includes('machine translation; the english is the original'),
      `${lang}/index.html: missing machine translation disclosure`
    );
    for (const alt of LANGS) {
      assert.ok(
        frontHtml.includes(`hreflang="${alt}"`),
        `${lang}/index.html: missing hreflang="${alt}"`
      );
    }
    assert.ok(frontHtml.includes('hreflang="x-default"'), `${lang}/index.html: missing x-default hreflang`);
  }
});

test('/standards page is built from EDITORIAL-STANDARDS.md and includes Unbiased reporting promise', () => {
  const standardsHtml = fs.readFileSync(path.join(DIST_DIR, 'standards', 'index.html'), 'utf8');
  assert.ok(standardsHtml.includes('Unbiased reporting'), '/standards missing Unbiased reporting section');
  assert.ok(standardsHtml.includes('Sources come first'), '/standards missing Sources come first section');
  assert.ok(standardsHtml.includes('Proof before publication'), '/standards missing Proof before publication section');
  assert.ok(standardsHtml.includes('Two desks sign off'), '/standards missing Two desks sign off section');
  assert.ok(standardsHtml.includes('spj.org/spj-code-of-ethics'), '/standards missing SPJ Code of Ethics link');
  assert.ok(standardsHtml.includes('Plain, neutral words.'), '/standards missing Unbiased reporting text');
});

test('sources come FIRST (above summary) on every story card and story page, or empty state is shown cleanly', () => {
  const frontHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  for (const tier of EXPECTED_TIERS) {
    assert.ok(frontHtml.includes(`href="/${tier.toLowerCase()}/"`), `Front page missing ${tier} link`);
  }

  if (storiesData.stories.length > 0) {
    for (const story of storiesData.stories) {
      assert.ok(frontHtml.includes(`/story/${story.slug}/`), `Front page missing story ${story.slug}`);
      const storyHtml = fs.readFileSync(
        path.join(DIST_DIR, 'story', story.slug, 'index.html'),
        'utf8'
      );
      const mainStart = storyHtml.indexOf('<main');
      assert.ok(mainStart > 0, `Story ${story.slug} missing <main>`);
      const storyMainHtml = storyHtml.slice(mainStart);
      const decodedMain = storyMainHtml
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&');
      const summaryPos = decodedMain.indexOf(story.summary.slice(0, 40));
      assert.ok(summaryPos > 0, `Story ${story.slug} missing summary in <main>`);
      for (const src of story.sources) {
        const srcPos = decodedMain.indexOf(src.url);
        assert.ok(srcPos > 0, `Story ${story.slug} missing source URL ${src.url}`);
        assert.ok(
          srcPos < summaryPos,
          `Story ${story.slug}: source URL (${src.url}) must appear BEFORE summary`
        );
      }
      for (const p of story.proof || []) {
        assert.ok(
          decodedMain.includes(p.quote.slice(0, 24)),
          `Story ${story.slug} missing proof quote text`
        );
      }
    }
  } else {
    assert.ok(
      frontHtml.includes('No stories met the proof and sign-off rule'),
      'Empty edition must explain proof & sign-off gate'
    );
    for (const tier of EXPECTED_TIERS) {
      const secHtml = fs.readFileSync(
        path.join(DIST_DIR, tier.toLowerCase(), 'index.html'),
        'utf8'
      );
      assert.ok(
        secHtml.includes('No story met the proof rule'),
        `${tier} empty section must explain proof rule`
      );
    }
  }
});

test('podcast cover art is 3000x3000 PNG and /podcast.xml is valid RSS with AI disclosure', () => {
  const pngBuf = fs.readFileSync(path.join(DIST_DIR, 'podcast', 'cover-3000.png'));
  assert.equal(pngBuf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'Cover must be a valid PNG');
  const width = pngBuf.readUInt32BE(16);
  const height = pngBuf.readUInt32BE(20);
  assert.equal(width, 3000, `Expected cover width 3000, got ${width}`);
  assert.equal(height, 3000, `Expected cover height 3000, got ${height}`);

  const podcastXml = fs.readFileSync(path.join(DIST_DIR, 'podcast.xml'), 'utf8');
  assert.ok(podcastXml.includes('<title>KCXU 92.7 FM News</title>'));
  assert.ok(podcastXml.includes('AI-generated'));
  assert.ok(podcastXml.includes('https://kcxu.news/podcast/cover-3000.png'));
  for (const ep of podcastData.episodes || []) {
    assert.ok(podcastXml.includes(ep.audioPath), `podcast.xml missing episode ${ep.audioPath}`);
  }
  if ((podcastData.episodes || []).length > 0) {
    assert.ok(
      fs.existsSync(path.join(DIST_DIR, 'podcast', 'latest.mp3')),
      'Missing direct Radio.co MP3 endpoint dist/podcast/latest.mp3'
    );
    for (const lang of NON_EN_LANGS) {
      assert.ok(
        fs.existsSync(path.join(DIST_DIR, 'podcast', `latest-${lang}.mp3`)),
        `Missing direct Radio.co MP3 endpoint dist/podcast/latest-${lang}.mp3`
      );
      const langPodXml = fs.readFileSync(path.join(DIST_DIR, lang, 'podcast.xml'), 'utf8');
      assert.ok(langPodXml.includes(`<language>${lang}</language>`), `${lang}/podcast.xml wrong language`);
      assert.ok(langPodXml.includes('AI-generated'), `${lang}/podcast.xml missing AI disclosure`);
    }
  }
  for (const tier of EXPECTED_TIERS) {
    const catXml = fs.readFileSync(path.join(DIST_DIR, 'podcast', `${tier.toLowerCase()}.xml`), 'utf8');
    assert.ok(catXml.includes('<rss version="2.0"'), `podcast/${tier.toLowerCase()}.xml invalid RSS`);
    assert.ok(catXml.includes('AI-generated'), `podcast/${tier.toLowerCase()}.xml missing AI disclosure`);
  }
});

test('language feeds, /news.json, /sitemap.xml, and /news-sitemap.xml are valid', () => {
  for (const lang of LANGS) {
    const feedPath = lang === 'en' ? 'feed.xml' : path.join(lang, 'feed.xml');
    const xml = fs.readFileSync(path.join(DIST_DIR, feedPath), 'utf8');
    assert.ok(xml.startsWith('<?xml version="1.0"'), `${feedPath}: missing XML declaration`);
    assert.ok(xml.includes('<rss version="2.0"'), `${feedPath}: missing rss tag`);
    assert.ok(xml.includes(`<language>${lang}</language>`), `${feedPath}: wrong language tag`);
  }

  const newsJson = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'news.json'), 'utf8'));
  assert.equal(newsJson.is_sample, false);
  assert.equal(newsJson.categories.length, 5);
  assert.equal(newsJson.stories.length, storiesData.stories.length);
  for (const st of newsJson.stories) {
    assert.equal(Object.keys(st)[0], 'sources', 'news.json must place sources first on every story');
  }

  const sitemap = fs.readFileSync(path.join(DIST_DIR, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('https://kcxu.news/standards/'));
  assert.ok(sitemap.includes('https://kcxu.news/weather/'));
  assert.ok(sitemap.includes('https://kcxu.news/accessibility/'));
  assert.ok(sitemap.includes('https://kcxu.news/text/'));
  assert.ok(sitemap.includes('https://kcxu.news/es/'));
  assert.ok(sitemap.includes('https://kcxu.news/podcast/'));

  const newsSitemap = fs.readFileSync(path.join(DIST_DIR, 'news-sitemap.xml'), 'utf8');
  assert.ok(newsSitemap.includes('http://www.google.com/schemas/sitemap-news/0.9'));
});

test('embed pages open links in top window and _headers allows framing only for listed domains', () => {
  assert.ok(embedHtmlFiles.length === 10, `Expected 10 embed HTML pages (2 x 5 langs), found ${embedHtmlFiles.length}`);
  for (const file of embedHtmlFiles) {
    const rel = path.relative(DIST_DIR, file);
    const html = fs.readFileSync(file, 'utf8');
    assert.ok(html.includes('target="_top"'), `${rel}: embed links must open in top window`);
    assert.ok(html.includes('92.7 FM'), `${rel}: embed must show 92.7 FM branding`);
  }

  const headers = fs.readFileSync(path.join(DIST_DIR, '_headers'), 'utf8');
  assert.ok(headers.includes('/embed/*'), '_headers missing /embed/* framing rule');
  assert.ok(headers.includes('https://kcxu.news'), '_headers missing kcxu.news frame-ancestor');
  assert.ok(headers.includes('https://kcxu.fm'), '_headers missing kcxu.fm frame-ancestor');
  assert.ok(headers.includes('https://kcxu.live'), '_headers missing kcxu.live frame-ancestor');
  assert.ok(
    headers.includes('https://live-line-radio.base44.app'),
    '_headers missing live-line-radio.base44.app frame-ancestor'
  );
  assert.equal(headers.includes('frame-ancestors *'), false, '_headers must never allow wildcard framing');

  const redirects = fs.readFileSync(path.join(DIST_DIR, '_redirects'), 'utf8');
  assert.ok(redirects.includes('/listen https://kcxu.live/'));
  assert.ok(redirects.includes('/issues https://live-line-radio.base44.app/community-pulse'));
  assert.ok(redirects.includes('/schedule https://live-line-radio.base44.app/schedule'));
  assert.ok(redirects.includes('/events https://live-line-radio.base44.app/event-posts'));
});

test('all internal links resolve cleanly within dist/', () => {
  const hrefRegex = /href="(\/[^"#?]*)(?:[#?][^"]*)?"/g;
  for (const file of htmlFiles) {
    const rel = path.relative(DIST_DIR, file);
    const html = fs.readFileSync(file, 'utf8');
    let match;
    while ((match = hrefRegex.exec(html)) !== null) {
      const targetPath = match[1];
      const candidates = [
        path.join(DIST_DIR, targetPath),
        path.join(DIST_DIR, targetPath, 'index.html'),
      ];
      const exists = candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile());
      assert.ok(exists, `${rel}: broken internal link "${targetPath}"`);
    }
  }
});

test('daily video briefing player matches availability of ../output/kcxu-news-*.mp4', () => {
  const frontHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  if (briefingData.available) {
    assert.ok(frontHtml.includes('<video'), 'Expected <video> player when daily briefing MP4 exists');
    assert.ok(frontHtml.includes(briefingData.videoPath), 'Front page missing briefing video path');
    const distVideo = path.join(DIST_DIR, briefingData.videoPath.replace(/^\//, ''));
    assert.ok(fs.existsSync(distVideo), `Briefing video missing from dist: ${distVideo}`);
  } else {
    assert.equal(frontHtml.includes('<video'), false, 'Video player must be hidden when no briefing MP4 exists');
  }
});

test('visual animated weather covers all 5 tiers with official sources and 5-language /weather/ routes', () => {
  assert.equal(fToC(32), 0);
  assert.equal(fToC(68), 20);
  assert.equal(mphToKph(10), 16);
  assert.equal(mapNwsConditionKey('Thunderstorms Likely', true), 'storm');
  assert.equal(mapNwsConditionKey('Clear', false), 'clear-night');
  assert.equal(mapWmoCondition(63, true).key, 'rain');
  assert.ok(WEATHER_LOCATIONS.length >= 15, 'Expected weather coverage across all 5 tiers');

  const weatherPath = path.join(SITE_ROOT, 'src', 'data', 'weather.json');
  assert.ok(fs.existsSync(weatherPath), 'src/data/weather.json must exist');
  const weatherData = JSON.parse(fs.readFileSync(weatherPath, 'utf8'));
  for (const tier of EXPECTED_TIERS) {
    const slug = tier.toLowerCase();
    const tierLocs = (weatherData.locations || []).filter((l) => l.tier === slug);
    assert.ok(tierLocs.length >= 2, `Expected at least 2 weather locations in ${tier}`);
    for (const loc of tierLocs) {
      assert.ok(loc.source?.url?.startsWith('https://'), `${loc.name} missing official source URL`);
      assert.ok(Array.isArray(loc.daily) && loc.daily.length >= 5, `${loc.name} missing 5-day forecast`);
    }
    const secHtml = fs.readFileSync(path.join(DIST_DIR, slug, 'index.html'), 'utf8');
    assert.ok(secHtml.includes('wx-sky'), `/${slug}/ missing animated weather card`);
  }

  const frontHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  assert.ok(frontHtml.includes('data-weather-widget'), 'Front page missing interactive weather desk');
  assert.ok(frontHtml.includes('forecast.weather.gov'), 'Front page missing official NOAA NWS link');

  for (const lang of LANGS) {
    const rel = lang === 'en' ? 'weather/index.html' : path.join(lang, 'weather', 'index.html');
    const wxHtml = fs.readFileSync(path.join(DIST_DIR, rel), 'utf8');
    assert.ok(wxHtml.includes('wx-sky'), `${rel} missing animated sky container`);
    assert.ok(wxHtml.includes('wx-radar-sweep'), `${rel} missing animated radar map`);
    assert.ok(wxHtml.includes('wx-temp-bar'), `${rel} missing animated 5-day temperature bars`);
    assert.ok(wxHtml.includes('https://www.weather.gov/'), `${rel} missing NOAA NWS official source link`);
  }

  const textHtml = fs.readFileSync(path.join(DIST_DIR, 'text', 'index.html'), 'utf8');
  assert.ok(textHtml.includes('id="weather-text"'), '/text/ missing low-bandwidth weather summary');
});

test('front page renders single large orbital wheel with rotating domains and 5-language category dropdowns', () => {
  for (const lang of LANGS) {
    const rel = lang === 'en' ? 'index.html' : path.join(lang, 'index.html');
    const html = fs.readFileSync(path.join(DIST_DIR, rel), 'utf8');
    assert.ok(html.includes('data-orbital-stage'), `${rel}: missing orbital wheel stage`);
    assert.ok(html.includes('kcxu-orbit-domain-ring'), `${rel}: missing rotating domain ring`);
    assert.ok(html.includes('KCXU.NEWS'), `${rel}: missing KCXU.NEWS on domain ring`);
    assert.ok(html.includes('KCXU.LIVE'), `${rel}: missing KCXU.LIVE on domain ring`);
    assert.ok(html.includes('KCXU.FM'), `${rel}: missing KCXU.FM on domain ring`);
    assert.ok(html.includes('data-orbit-pause-btn'), `${rel}: missing WCAG Pause wheel control`);
    assert.ok(html.includes('/es/local/'), `${rel}: missing Spanish Local dropdown link`);
    assert.ok(html.includes('/vi/weather/'), `${rel}: missing Vietnamese Weather dropdown link`);
    assert.ok(html.includes('/zh/global/'), `${rel}: missing Chinese Global dropdown link`);
    assert.ok(html.includes('data-daily-audio-select'), `${rel}: missing daily spoken-language audio dropdown`);
  }
});

test('21. Newsletter pages and all 40 email editions embed language-matched spoken audio', () => {
  const langAudioMap = {
    en: { page: 'newsletter/index.html', latest: 'latest.mp3' },
    es: { page: 'es/newsletter/index.html', latest: 'latest-es.mp3' },
    vi: { page: 'vi/newsletter/index.html', latest: 'latest-vi.mp3' },
    zh: { page: 'zh/newsletter/index.html', latest: 'latest-zh.mp3' },
    tl: { page: 'tl/newsletter/index.html', latest: 'latest-tl.mp3' },
  };
  for (const [lang, cfg] of Object.entries(langAudioMap)) {
    const html = fs.readFileSync(path.join(DIST_DIR, cfg.page), 'utf8');
    assert.ok(html.includes('data-daily-audio-widget'), `${cfg.page}: missing embedded audio widget`);
    assert.ok(html.includes('data-newsletter-lang'), `${cfg.page}: missing newsletter language selector`);
    assert.ok(html.includes(`value="${lang}" selected`), `${cfg.page}: audio/newsletter selector not pre-selected to ${lang}`);

    const editionPath = path.resolve(SITE_ROOT, '..', 'newsletter', 'editions', `${lang}-all.html`);
    assert.ok(fs.existsSync(editionPath), `Missing generated email edition: ${editionPath}`);
    const emailHtml = fs.readFileSync(editionPath, 'utf8');
    assert.ok(emailHtml.includes('<audio controls'), `${lang}-all.html: missing embedded <audio controls>`);
    assert.ok(
      emailHtml.includes(`/podcast/${cfg.latest}`),
      `${lang}-all.html: missing language-matched MP3 (${cfg.latest})`
    );
  }
});

test('22. Pre-approved outlets policy and per-story clearance labels render across /standards/ and stories', () => {
  const standardsHtml = fs.readFileSync(path.join(DIST_DIR, 'standards', 'index.html'), 'utf8');
  assert.ok(standardsHtml.includes('Pre-approved outlets'), '/standards/: missing Pre-approved outlets policy section');
  const storiesJson = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'src', 'data', 'stories.json'), 'utf8'));
  for (const story of storiesJson.stories || []) {
    assert.ok(
      story.approval === 'two-desk' || story.approval === 'preapproved-outlets',
      `Story ${story.slug} missing valid approval basis (${story.approval})`
    );
    const storyHtml = fs.readFileSync(path.join(DIST_DIR, 'story', story.slug, 'index.html'), 'utf8');
    assert.ok(
      storyHtml.includes(`data-approval-basis="${story.approval}"`),
      `/story/${story.slug}/: missing clearance label badge (${story.approval})`
    );
  }
});

test('23. Per-story summary MP3 audio files exist in dist/ and render inline players/links across all 5 languages', () => {
  const storiesJson = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'src', 'data', 'stories.json'), 'utf8'));
  const newsJson = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'news.json'), 'utf8'));

  for (const story of storiesJson.stories || []) {
    assert.ok(
      typeof story.audio_url === 'string' && story.audio_url.startsWith('/audio/stories/') && story.audio_url.endsWith('.mp3'),
      `Story ${story.slug} missing valid audio_url (${story.audio_url})`
    );
    assert.ok(story.audio_files && typeof story.audio_files === 'object', `Story ${story.slug} missing audio_files map`);

    const newsStory = (newsJson.stories || []).find((s) => s.slug === story.slug);
    assert.ok(newsStory, `news.json missing story ${story.slug}`);
    assert.equal(Object.keys(newsStory)[0], 'sources', `news.json story ${story.slug} must keep sources first`);
    assert.ok(
      typeof newsStory.audio_url === 'string' && newsStory.audio_url.endsWith('.mp3'),
      `news.json story ${story.slug} missing audio_url`
    );

    const expectedKeys = [...LANGS, ...(story.plain ? ['plain'] : [])];
    for (const key of expectedKeys) {
      const track = story.audio_files[key];
      assert.ok(track && typeof track.url === 'string' && track.url.endsWith('.mp3'), `Story ${story.slug} missing ${key} audio_files entry`);
      const distMp3 = path.join(DIST_DIR, track.url.replace(/^\//, ''));
      assert.ok(fs.existsSync(distMp3), `Missing per-story MP3 in dist/: ${track.url}`);
      assert.ok(fs.statSync(distMp3).size > 4096, `Per-story MP3 too small/corrupt: ${track.url}`);
      assert.ok(newsStory.audio_files?.[key]?.url?.endsWith('.mp3'), `news.json missing ${key} audio_files URL for ${story.slug}`);
    }

    // Verify every language StoryPageView, FrontPage (StoryCard), and TextOnlyPageView render the story's MP3 link
    for (const lang of LANGS) {
      const track = story.audio_files[lang];
      const prefix = lang === 'en' ? '' : `${lang}/`;

      const storyPagePath = path.join(DIST_DIR, `${prefix}story`, story.slug, 'index.html');
      const storyHtml = fs.readFileSync(storyPagePath, 'utf8');
      assert.ok(storyHtml.includes('data-story-audio-player'), `${prefix}story/${story.slug}/ missing inline story audio player`);
      assert.ok(storyHtml.includes('<audio controls preload="none"'), `${prefix}story/${story.slug}/ missing <audio controls preload="none">`);
      assert.ok(storyHtml.includes(track.url), `${prefix}story/${story.slug}/ missing ${lang} MP3 URL (${track.url})`);

      // Verify Primary Sources appear BEFORE the audio player in <main>
      const mainHtml = storyHtml.slice(storyHtml.indexOf('<main'));
      const firstSrcPos = mainHtml.indexOf(story.sources[0].url);
      const audioPos = mainHtml.indexOf(track.url);
      assert.ok(firstSrcPos > 0 && audioPos > firstSrcPos, `${prefix}story/${story.slug}/: primary sources must appear before summary audio`);

      const frontHtml = fs.readFileSync(path.join(DIST_DIR, `${prefix}index.html`), 'utf8');
      assert.ok(frontHtml.includes(track.url), `${prefix}index.html StoryCard missing ${lang} story MP3 (${track.url})`);

      const textHtml = fs.readFileSync(path.join(DIST_DIR, `${prefix}text`, 'index.html'), 'utf8');
      assert.ok(textHtml.includes(track.url), `${prefix}text/index.html missing lightweight ${lang} story MP3 link (${track.url})`);
      assert.equal(/<script\b/i.test(textHtml), false, `${prefix}text/index.html must keep zero <script> tags`);
    }
  }
});

console.log(`\nResults: ${passed} passed, ${failed} failed.\n`);
if (failed > 0) {
  process.exit(1);
}
