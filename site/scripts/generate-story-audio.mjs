#!/usr/bin/env node
/**
 * Generates broadcast-normalized per-story spoken news summary MP3 files
 * across all 5 KCXU languages (en, es, vi, zh, tl) plus Plain English (when present),
 * using free Microsoft Edge neural voices (site/.venv-podcastfy/bin/python + edge-tts)
 * and ffmpeg (-16 LUFS, 44.1 kHz stereo, 128 kbps) via podcastfy_synth.py.
 *
 * Output files are deterministic under:
 *   public/audio/stories/<slug>-<lang>.mp3
 *   public/audio/stories/<slug>-plain.mp3
 *
 * Metadata (`audio_url` and `audio_files`) is written into:
 *   src/data/story-audio-manifest.json
 *   src/data/stories.json
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const STORIES_PATH = path.join(SITE_ROOT, 'src', 'data', 'stories.json');
const MANIFEST_PATH = path.join(SITE_ROOT, 'src', 'data', 'story-audio-manifest.json');
const PUBLIC_STORY_AUDIO_DIR = path.join(SITE_ROOT, 'public', 'audio', 'stories');
const VENV_PYTHON = path.join(SITE_ROOT, '.venv-podcastfy', 'bin', 'python');
const SYNTH_SCRIPT = path.join(__dirname, 'podcastfy_synth.py');

export const STORY_AUDIO_LANGS = ['en', 'es', 'vi', 'zh', 'tl'];

const LANG_VOICE_CONFIG = {
  en: {
    voice: 'en-US-JennyNeural',
    speaker: 'KCXU News',
    conjunction: 'and',
    tierNames: { Local: 'Local', Regional: 'Regional', State: 'State', National: 'National', Global: 'Global' },
    formatText: ({ tierName, headline, outlets, summary }) =>
      `${tierName} news. ${headline}. Reported by ${outlets}. ${summary}`,
  },
  es: {
    voice: 'es-US-PalomaNeural',
    speaker: 'KCXU Noticias',
    conjunction: 'y',
    tierNames: { Local: 'Local', Regional: 'Regional', State: 'Estatal', National: 'Nacional', Global: 'Global' },
    formatText: ({ tierName, headline, outlets, summary }) =>
      `Noticias de categoría ${tierName}. ${headline}. Fuentes originales: ${outlets}. ${summary}`,
  },
  vi: {
    voice: 'en-US-AvaMultilingualNeural',
    speaker: 'KCXU Tin Tức',
    conjunction: 'và',
    tierNames: { Local: 'Địa phương', Regional: 'Khu vực', State: 'Tiểu bang', National: 'Quốc gia', Global: 'Thế giới' },
    formatText: ({ tierName, headline, outlets, summary }) =>
      `Tin ${tierName}. ${headline}. Nguồn tin gốc: ${outlets}. ${summary}`,
  },
  zh: {
    voice: 'zh-CN-XiaoxiaoNeural',
    speaker: 'KCXU 新闻',
    conjunction: '和',
    tierNames: { Local: '本地', Regional: '湾区与北加', State: '加州', National: '全美', Global: '国际' },
    formatText: ({ tierName, headline, outlets, summary }) =>
      `${tierName}新闻：${headline}。消息来源：${outlets}。${summary}`,
  },
  tl: {
    voice: 'fil-PH-BlessicaNeural',
    speaker: 'KCXU Balita',
    conjunction: 'at',
    tierNames: { Local: 'Lokal', Regional: 'Rehiyonal', State: 'Estado', National: 'Pambansa', Global: 'Pandaigdig' },
    formatText: ({ tierName, headline, outlets, summary }) =>
      `Balitang ${tierName}. ${headline}. Mga sanggunian: ${outlets}. ${summary}`,
  },
  plain: {
    voice: 'en-US-JennyNeural',
    speaker: 'KCXU Plain Language',
    conjunction: 'and',
    tierNames: { Local: 'Local', Regional: 'Regional', State: 'State', National: 'National', Global: 'Global' },
    formatText: ({ headline, outlets, summary }) =>
      `Plain language summary. ${headline}. Reported by ${outlets}. ${summary}`,
  },
};

function formatOutlets(sources, conjunction = 'and') {
  const names = Array.from(new Set((sources || []).map((s) => s.outlet).filter(Boolean)));
  if (names.length === 0) return 'independent news outlets';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} ${conjunction} ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, ${conjunction} ${names[names.length - 1]}`;
}

export function formatDurationClock(totalSeconds) {
  if (!totalSeconds || totalSeconds <= 0) return null;
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function computeTextHash(voice, text) {
  return crypto
    .createHash('sha256')
    .update(`${voice}\n${String(text || '').trim()}`)
    .digest('hex')
    .slice(0, 16);
}

export function buildStorySpokenScript(story, key) {
  const cfg = LANG_VOICE_CONFIG[key];
  if (!cfg) return null;
  const tierName = cfg.tierNames[story.tier] || story.tier;
  const outlets = formatOutlets(story.sources, cfg.conjunction);

  if (key === 'en') {
    const text = cfg.formatText({
      tierName,
      headline: story.headline,
      outlets,
      summary: story.summary,
    });
    return {
      key,
      voice: cfg.voice,
      speaker: cfg.speaker,
      text,
      text_hash: computeTextHash(cfg.voice, text),
      machine_translated: false,
    };
  }

  if (key === 'plain') {
    if (!story.plain || !story.plain.summary) return null;
    const text = cfg.formatText({
      tierName,
      headline: story.plain.headline || story.headline,
      outlets,
      summary: story.plain.summary,
    });
    return {
      key,
      voice: cfg.voice,
      speaker: cfg.speaker,
      text,
      text_hash: computeTextHash(cfg.voice, text),
      machine_translated: false,
    };
  }

  const tr = story.translations?.[key];
  if (!tr || !tr.headline || !tr.summary) return null;
  const text = cfg.formatText({
    tierName,
    headline: tr.headline,
    outlets,
    summary: tr.summary,
  });
  return {
    key,
    voice: cfg.voice,
    speaker: cfg.speaker,
    text,
    text_hash: computeTextHash(cfg.voice, text),
    machine_translated: true,
  };
}

function probeValidStoryMp3(mp3Path) {
  if (!fs.existsSync(mp3Path)) return null;
  const stat = fs.statSync(mp3Path);
  if (!stat.isFile() || stat.size < 4096) return null;
  try {
    const out = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp3Path],
      { encoding: 'utf8', timeout: 5000 }
    ).trim();
    const dur = Math.max(1, Math.round(Number(out)));
    if (!Number.isFinite(dur) || dur < 1) return null;
    return { duration_seconds: dur, file_size_bytes: stat.size };
  } catch {
    // ffprobe may be unavailable in minimal CI/Pages environments; fall back to size check
    return { duration_seconds: 0, file_size_bytes: stat.size };
  }
}

function readExistingManifest(manifestPath = MANIFEST_PATH) {
  if (!fs.existsSync(manifestPath)) return { stories: {} };
  try {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (parsed && typeof parsed === 'object' && parsed.stories && typeof parsed.stories === 'object') {
      return parsed;
    }
  } catch {
    // ignore corrupt manifest
  }
  return { stories: {} };
}

function synthStoryClip({ outputMp3, speaker, voice, text }) {
  const tmpSpec = path.join(
    os.tmpdir(),
    `kcxu-story-audio-${Date.now()}-${Math.random().toString(36).slice(2)}.json`
  );
  const spec = {
    output_mp3: outputMp3,
    pause_sec: 0.2,
    turns: [{ speaker, voice, text }],
  };
  fs.writeFileSync(tmpSpec, JSON.stringify(spec, null, 2), 'utf8');
  try {
    const stdout = execFileSync(VENV_PYTHON, [SYNTH_SCRIPT, tmpSpec], {
      encoding: 'utf8',
      timeout: 180000,
    }).trim();
    const lastLine = stdout.split('\n').filter(Boolean).at(-1);
    return JSON.parse(lastLine);
  } finally {
    fs.rmSync(tmpSpec, { force: true });
  }
}

/**
 * Attaches existing valid story audio metadata from public/audio/stories/ and
 * story-audio-manifest.json without running TTS synthesis (used by update-stories.mjs
 * and remote CI builds without .venv-podcastfy).
 */
export function attachExistingStoryAudio(
  stories,
  {
    publicStoryAudioDir = PUBLIC_STORY_AUDIO_DIR,
    manifestPath = MANIFEST_PATH,
  } = {}
) {
  const manifest = readExistingManifest(manifestPath);
  return (stories || []).map((story) => {
    const cachedStory = manifest.stories?.[story.slug] || {};
    const audioFiles = {};
    const keysToCheck = [...STORY_AUDIO_LANGS, ...(story.plain ? ['plain'] : [])];

    for (const key of keysToCheck) {
      const script = buildStorySpokenScript(story, key);
      if (!script) continue;
      const filename = `${story.slug}-${key}.mp3`;
      const fullPath = path.join(publicStoryAudioDir, filename);
      const probed = probeValidStoryMp3(fullPath);
      if (!probed) continue;
      const cachedTrack = cachedStory[key];
      const dur = probed.duration_seconds || cachedTrack?.duration_seconds || 0;
      audioFiles[key] = {
        url: `/audio/stories/${filename}`,
        voice: cachedTrack?.voice || script.voice,
        duration_seconds: dur,
        duration_label: formatDurationClock(dur),
        file_size_bytes: probed.file_size_bytes,
        ai_generated: true,
        machine_translated: script.machine_translated,
      };
    }

    // Fallback any non-English language missing a translation to English track when available
    if (audioFiles.en) {
      for (const lang of STORY_AUDIO_LANGS) {
        if (!audioFiles[lang]) {
          audioFiles[lang] = {
            ...audioFiles.en,
            fallback_to_en: true,
          };
        }
      }
    }

    return {
      ...story,
      audio_url: audioFiles.en?.url || null,
      audio_files: audioFiles,
    };
  });
}

function main() {
  const forceRegen = process.argv.includes('--force');
  const allowExisting = process.argv.includes('--allow-existing');

  if (!fs.existsSync(STORIES_PATH)) {
    console.error(`[story-audio] ${STORIES_PATH} not found. Run update-stories.mjs first.`);
    process.exit(1);
  }

  const storiesData = JSON.parse(fs.readFileSync(STORIES_PATH, 'utf8'));
  const stories = Array.isArray(storiesData.stories) ? storiesData.stories : [];
  fs.mkdirSync(PUBLIC_STORY_AUDIO_DIR, { recursive: true });

  if (!storiesData.proof_gate_passed || stories.length === 0) {
    // Prune all story audio files when no approved stories are published
    for (const entry of fs.readdirSync(PUBLIC_STORY_AUDIO_DIR)) {
      if (entry.endsWith('.mp3')) {
        fs.rmSync(path.join(PUBLIC_STORY_AUDIO_DIR, entry), { force: true });
      }
    }
    fs.writeFileSync(
      MANIFEST_PATH,
      `${JSON.stringify({ generated_at: new Date().toISOString(), stories: {} }, null, 2)}\n`,
      'utf8'
    );
    console.log('[story-audio] No approved stories to voice; story audio directory cleared.');
    return;
  }

  const hasVenv = fs.existsSync(VENV_PYTHON);
  if (!hasVenv && !allowExisting) {
    console.error(`[story-audio] Isolated venv Python not found at ${VENV_PYTHON}`);
    process.exit(1);
  }

  const existingManifest = readExistingManifest(MANIFEST_PATH);
  const nextManifestStories = {};
  const activeFilenames = new Set();
  let reusedCount = 0;
  let generatedCount = 0;

  const updatedStories = stories.map((story) => {
    const cachedStory = existingManifest.stories?.[story.slug] || {};
    const audioFiles = {};
    const manifestEntry = {};
    const keysToBuild = [...STORY_AUDIO_LANGS, ...(story.plain ? ['plain'] : [])];

    for (const key of keysToBuild) {
      const script = buildStorySpokenScript(story, key);
      if (!script) continue;

      const filename = `${story.slug}-${key}.mp3`;
      const relUrl = `/audio/stories/${filename}`;
      const outMp3 = path.join(PUBLIC_STORY_AUDIO_DIR, filename);
      activeFilenames.add(filename);

      const cachedTrack = cachedStory[key];
      const existingProbe = probeValidStoryMp3(outMp3);
      const hashMatches = cachedTrack?.text_hash === script.text_hash;

      if (!forceRegen && existingProbe && (hashMatches || !hasVenv)) {
        const dur = existingProbe.duration_seconds || cachedTrack?.duration_seconds || 0;
        const track = {
          url: relUrl,
          voice: cachedTrack?.voice || script.voice,
          duration_seconds: dur,
          duration_label: formatDurationClock(dur),
          file_size_bytes: existingProbe.file_size_bytes,
          ai_generated: true,
          machine_translated: script.machine_translated,
        };
        audioFiles[key] = track;
        manifestEntry[key] = { ...track, text_hash: script.text_hash };
        reusedCount += 1;
        continue;
      }

      if (!hasVenv) {
        console.warn(`[story-audio] Skipping missing audio ${filename} (no local .venv-podcastfy in this environment)`);
        continue;
      }

      console.log(`[story-audio] Synthesizing ${filename} (${script.voice})...`);
      const res = synthStoryClip({
        outputMp3: outMp3,
        speaker: script.speaker,
        voice: script.voice,
        text: script.text,
      });

      const dur = Math.max(1, Math.round(Number(res.durationSeconds) || 0));
      const track = {
        url: relUrl,
        voice: script.voice,
        duration_seconds: dur,
        duration_label: formatDurationClock(dur),
        file_size_bytes: Number(res.fileSizeBytes) || fs.statSync(outMp3).size,
        ai_generated: true,
        machine_translated: script.machine_translated,
      };
      audioFiles[key] = track;
      manifestEntry[key] = { ...track, text_hash: script.text_hash };
      generatedCount += 1;
    }

    // Ensure every language has a playable audio track (fall back to EN if translation missing)
    if (audioFiles.en) {
      for (const lang of STORY_AUDIO_LANGS) {
        if (!audioFiles[lang]) {
          audioFiles[lang] = {
            ...audioFiles.en,
            fallback_to_en: true,
          };
        }
      }
    }

    nextManifestStories[story.slug] = manifestEntry;
    return {
      ...story,
      audio_url: audioFiles.en?.url || null,
      audio_files: audioFiles,
    };
  });

  // Prune stale MP3 files from older editions
  let prunedCount = 0;
  for (const entry of fs.readdirSync(PUBLIC_STORY_AUDIO_DIR)) {
    if (entry.endsWith('.mp3') && !activeFilenames.has(entry)) {
      fs.rmSync(path.join(PUBLIC_STORY_AUDIO_DIR, entry), { force: true });
      prunedCount += 1;
    }
  }

  const nextStoriesData = {
    ...storiesData,
    stories: updatedStories,
  };
  fs.writeFileSync(STORIES_PATH, `${JSON.stringify(nextStoriesData, null, 2)}\n`, 'utf8');

  const manifestPayload = {
    generated_at: new Date().toISOString(),
    engine: 'edge-tts (free Microsoft Edge neural voices) + ffmpeg loudnorm (-16 LUFS, 44.1kHz stereo, 128kbps)',
    total_files: activeFilenames.size,
    stories: nextManifestStories,
  };
  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifestPayload, null, 2)}\n`, 'utf8');

  console.log(
    `[story-audio] Complete: ${generatedCount} generated, ${reusedCount} reused, ${prunedCount} pruned (${activeFilenames.size} active MP3s in public/audio/stories/).`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
