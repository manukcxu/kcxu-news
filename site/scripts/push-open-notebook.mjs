#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runNewsroomGates } from './update-stories.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const ENV_PATH = path.join(SITE_ROOT, '.env.open-notebook');
const STORIES_PATH = path.join(SITE_ROOT, 'src', 'data', 'stories.json');
const STATION_PATH = path.join(SITE_ROOT, 'src', 'data', 'station.json');
const STATE_PATH = path.join(SITE_ROOT, 'src', 'data', 'open-notebook-state.json');

function loadEnvFile(filePath) {
  const out = {};
  if (!fs.existsSync(filePath)) return out;
  for (const rawLine of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    out[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  }
  return out;
}

function loadConfig() {
  const fileEnv = loadEnvFile(ENV_PATH);
  const baseUrl = (process.env.OPEN_NOTEBOOK_URL || fileEnv.OPEN_NOTEBOOK_URL || '').replace(/\/+$/, '');
  const password = process.env.OPEN_NOTEBOOK_PASSWORD || fileEnv.OPEN_NOTEBOOK_PASSWORD || '';
  const notebookId = process.env.OPEN_NOTEBOOK_KCXU_ID || fileEnv.OPEN_NOTEBOOK_KCXU_ID || '';
  const notebookName = process.env.OPEN_NOTEBOOK_KCXU_NAME || fileEnv.OPEN_NOTEBOOK_KCXU_NAME || 'kcxu.news';

  if (!baseUrl || !password) {
    throw new Error(
      `Missing Open Notebook credentials. Expected OPEN_NOTEBOOK_URL and OPEN_NOTEBOOK_PASSWORD in ${path.relative(SITE_ROOT, ENV_PATH)} or environment.`
    );
  }
  return { baseUrl, password, notebookId, notebookName };
}

async function apiRequest(config, endpoint, { method = 'GET', body = null } = {}) {
  const headers = {
    Authorization: `Bearer ${config.password}`,
  };
  if (body !== null) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(`${config.baseUrl}${endpoint}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(30000),
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  if (!res.ok) {
    throw new Error(`Open Notebook ${method} ${endpoint} failed (${res.status}): ${typeof json === 'string' ? json.slice(0, 300) : JSON.stringify(json).slice(0, 300)}`);
  }
  return json;
}

async function resolveNotebookId(config) {
  const notebooks = await apiRequest(config, '/api/notebooks');
  if (Array.isArray(notebooks)) {
    if (config.notebookId) {
      const byId = notebooks.find((n) => n.id === config.notebookId);
      if (byId) return byId.id;
    }
    const byName = notebooks.find((n) => n.name === config.notebookName);
    if (byName) return byName.id;
  }

  const created = await apiRequest(config, '/api/notebooks', {
    method: 'POST',
    body: {
      name: config.notebookName,
      description:
        'Automated proven news intake from KCXU 92.7 FM Newsroom (OpenMausBot) — 100% verified stories with primary source links first.',
    },
  });
  return created.id;
}

function formatStoryDocument(story, { editionDate, siteOrigin }) {
  const storyUrl = `${siteOrigin}/story/${story.slug}/`;
  const lines = [
    `Category: ${story.tier}`,
    `Edition Date: ${editionDate}`,
    `Kcxu.news URL: ${storyUrl}`,
    `Verification: 100% Proven · ${story.publisher_count || story.sources.length} independent publishers (Standards & Fairness desk approved)`,
    '',
    'PRIMARY SOURCES (FIRST):',
  ];

  for (const src of story.sources || []) {
    lines.push(`- ${src.outlet} (${src.published}): ${src.url}`);
  }

  lines.push('');
  lines.push('SUMMARY:');
  lines.push(story.summary);

  const factItems =
    Array.isArray(story.fact_items) && story.fact_items.length > 0
      ? story.fact_items
      : (story.facts || []).map((text, index) => ({
          index,
          text,
          proofs: (story.proof || []).filter((p) => p.fact === index),
        }));

  if (factItems.length > 0) {
    lines.push('');
    lines.push('VERIFIED FACTS & PROOF QUOTES:');
    factItems.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item.text}`);
      for (const p of item.proofs || []) {
        lines.push(`   Proof (${p.outlet}): "${p.quote}" [${p.url}]`);
      }
    });
  }

  if (story.plain && story.plain.summary) {
    lines.push('');
    lines.push('PLAIN LANGUAGE SUMMARY:');
    lines.push(story.plain.summary);
  }

  const tr = story.translations || {};
  const trKeys = Object.keys(tr).filter((k) => tr[k]?.headline && tr[k]?.summary);
  if (trKeys.length > 0) {
    lines.push('');
    lines.push('MACHINE TRANSLATIONS (English is the original):');
    for (const lang of trKeys) {
      lines.push(`- [${lang.toUpperCase()}] ${tr[lang].headline} — ${tr[lang].summary}`);
    }
  }

  return {
    title: `[${story.tier}] ${story.headline} (${editionDate})`,
    content: lines.join('\n'),
  };
}

function loadState() {
  if (!fs.existsSync(STATE_PATH)) {
    return { updated_at: null, notebook_id: null, notebook_name: 'kcxu.news', pushed: {} };
  }
  try {
    return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
  } catch {
    return { updated_at: null, notebook_id: null, notebook_name: 'kcxu.news', pushed: {} };
  }
}

async function main() {
  // 1. Mandatory newsroom verification & two-desk editorial sign-off gates
  const gates = runNewsroomGates();
  if (!gates.passed) {
    console.error('[open-notebook] REFUSED: proof check or two-desk sign-off has not passed.');
    for (const err of gates.errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  if (!fs.existsSync(STORIES_PATH)) {
    console.error('[open-notebook] src/data/stories.json not found. Run npm run update:stories first.');
    process.exit(1);
  }

  const storiesData = JSON.parse(fs.readFileSync(STORIES_PATH, 'utf8'));
  const station = JSON.parse(fs.readFileSync(STATION_PATH, 'utf8'));
  if (storiesData.is_sample || !storiesData.proof_gate_passed) {
    console.error('[open-notebook] REFUSED: stories.json is sample data or did not pass proof gate.');
    process.exit(1);
  }

  const stories = Array.isArray(storiesData.stories) ? storiesData.stories : [];
  if (stories.length === 0) {
    console.log('[open-notebook] No approved stories to sync.');
    return;
  }

  const config = loadConfig();
  const notebookId = await resolveNotebookId(config);
  const siteOrigin = (station.links?.news || 'https://kcxu.news').replace(/\/+$/, '');
  const editionDate = (storiesData.generated_at || new Date().toISOString()).slice(0, 10);

  // Fetch existing source titles in this notebook for remote deduplication
  const existingTitles = new Set();
  try {
    const remoteSources = await apiRequest(
      config,
      `/api/sources?notebook_id=${encodeURIComponent(notebookId)}&limit=100`
    );
    if (Array.isArray(remoteSources)) {
      for (const s of remoteSources) {
        if (s && typeof s.title === 'string') existingTitles.add(s.title);
      }
    }
  } catch (err) {
    console.warn(`[open-notebook] Warning: could not list existing remote sources (${err.message})`);
  }

  const state = loadState();
  state.notebook_id = notebookId;
  state.notebook_name = config.notebookName;
  state.pushed = state.pushed || {};

  let pushedCount = 0;
  let skippedCount = 0;

  for (const story of stories) {
    const { title, content } = formatStoryDocument(story, { editionDate, siteOrigin });
    const dedupeKey = `${editionDate}::${story.slug}`;

    if (state.pushed[dedupeKey] || existingTitles.has(title)) {
      skippedCount += 1;
      console.log(`[open-notebook] Skipped already-synced story: ${title}`);
      continue;
    }

    const created = await apiRequest(config, '/api/sources/json', {
      method: 'POST',
      body: {
        type: 'text',
        title,
        content,
        notebooks: [notebookId],
        embed: true,
      },
    });

    state.pushed[dedupeKey] = {
      source_id: created?.id || null,
      title,
      tier: story.tier,
      slug: story.slug,
      pushed_at: new Date().toISOString(),
    };
    existingTitles.add(title);
    pushedCount += 1;
    console.log(`[open-notebook] Pushed: ${title} -> ${created?.id || 'ok'}`);
  }

  state.updated_at = new Date().toISOString();
  fs.writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`, 'utf8');

  // Also sync 5-language Santa Clara (kcxu.live) Podcastfy transcripts & Radio.co audio URLs into kcxu.news notebook
  const podcastManifestPath = path.join(SITE_ROOT, 'src', 'data', 'podcastfy-manifest.json');
  let transcriptsPushed = 0;
  if (fs.existsSync(podcastManifestPath)) {
    try {
      const pManifest = JSON.parse(fs.readFileSync(podcastManifestPath, 'utf8'));
      for (const [langCode, ep] of Object.entries(pManifest.languageEpisodes || {})) {
        if (!ep || !ep.transcriptText) continue;
        const tKey = `podcast::${ep.date}::${langCode}`;
        const tTitle = `[Audio Transcript · ${langCode.toUpperCase()}] ${ep.title}`;
        if (state.pushed[tKey] || existingTitles.has(tTitle)) continue;

        const tContent = [
          `Language: ${ep.nativeName} (${langCode})`,
          `Edition Date: ${ep.date}`,
          `Duration: ${ep.durationLabel || `${ep.durationSeconds}s`}`,
          `Radio.co Direct Scheduling MP3: ${siteOrigin}${ep.latestAudioPath}`,
          `Archive MP3: ${siteOrigin}${ep.audioPath}`,
          `Podcast RSS: ${siteOrigin}${ep.rssPath}`,
          `Disclosure: AI-generated narration via Podcastfy strictly from verified KCXU 92.7 FM facts.`,
          '',
          'FULL TRANSCRIPT:',
          ep.transcriptText,
        ].join('\n');

        const createdTr = await apiRequest(config, '/api/sources/json', {
          method: 'POST',
          body: {
            type: 'text',
            title: tTitle,
            content: tContent,
            notebooks: [notebookId],
            embed: true,
          },
        });
        state.pushed[tKey] = {
          source_id: createdTr?.id || null,
          title: tTitle,
          lang: langCode,
          pushed_at: new Date().toISOString(),
        };
        existingTitles.add(tTitle);
        transcriptsPushed += 1;
        console.log(`[open-notebook] Pushed ${langCode.toUpperCase()} podcast transcript -> ${createdTr?.id || 'ok'}`);
      }
      state.updated_at = new Date().toISOString();
      fs.writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
    } catch (err) {
      console.warn(`[open-notebook] Warning: could not sync podcast transcripts (${err.message})`);
    }
  }

  // If Open Notebook has a TTS + LLM model configured, also trigger native Open Notebook episodes for all 5 languages
  try {
    const models = await apiRequest(config, '/api/models');
    const hasTts = Array.isArray(models) && models.some((m) => m.type === 'text_to_speech');
    const hasLlm = Array.isArray(models) && models.some((m) => m.type === 'language');
    if (hasTts && hasLlm) {
      for (const langCode of ['en', 'es', 'vi', 'zh', 'tl']) {
        const jobKey = `onb-podcast::${editionDate}::${langCode}`;
        if (state.pushed[jobKey]) continue;
        const gen = await apiRequest(config, '/api/podcasts/generate', {
          method: 'POST',
          body: {
            episode_profile: `kcxu_news_${langCode}`,
            speaker_profile: 'kcxu_newsroom_hosts',
            episode_name: `KCXU 92.7 FM News (${langCode.toUpperCase()}) — ${editionDate}`,
            notebook_id: notebookId,
          },
        });
        state.pushed[jobKey] = { job_id: gen?.job_id || null, lang: langCode, triggered_at: new Date().toISOString() };
        console.log(`[open-notebook] Triggered native Open Notebook podcast (${langCode}) -> ${gen?.job_id || 'ok'}`);
      }
      fs.writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
    } else {
      console.log('[open-notebook] Native Open Notebook podcast generation skipped (no TTS/LLM model configured on Open Notebook yet; 5-language Podcastfy MP3s & transcripts synced instead).');
    }
  } catch (err) {
    console.warn(`[open-notebook] Native podcast check skipped (${err.message})`);
  }

  console.log(
    `[open-notebook] Sync complete for notebook "${config.notebookName}" (${notebookId}): ${pushedCount} stories pushed, ${transcriptsPushed} language transcripts pushed, ${skippedCount} already present.`
  );
}

main().catch((err) => {
  console.error('[open-notebook] Failed:', err.message);
  process.exit(1);
});
