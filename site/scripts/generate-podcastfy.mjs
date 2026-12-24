#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runNewsroomGates, TIERS } from './update-stories.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const STORIES_PATH = path.join(SITE_ROOT, 'src', 'data', 'stories.json');
const STATION_PATH = path.join(SITE_ROOT, 'src', 'data', 'station.json');
const PUBLIC_PODCAST_DIR = path.join(SITE_ROOT, 'public', 'podcast');
const MANIFEST_PATH = path.join(SITE_ROOT, 'src', 'data', 'podcastfy-manifest.json');
const YT_QUEUE_PATH = path.join(SITE_ROOT, 'src', 'data', 'youtube-queue.json');
const VENV_PYTHON = path.join(SITE_ROOT, '.venv-podcastfy', 'bin', 'python');
const SYNTH_SCRIPT = path.join(__dirname, 'podcastfy_synth.py');

const LANG_CONFIGS = {
  en: {
    code: 'en',
    locale: 'en-US',
    nativeName: 'English',
    voices: ['en-US-JennyNeural', 'en-US-EricNeural'],
    speakers: ['Host 1', 'Host 2'],
    tierNames: { Local: 'Local', Regional: 'Regional', State: 'State', National: 'National', Global: 'Global' },
    title: (date) => `KCXU 92.7 FM News — ${date}`,
    intro: (date) =>
      `You are listening to KCXU 92.7 FM News, full daily briefing for ${date}. This AI-narrated podcast is built strictly from verified reporting backed by independent publishers, with every source link posted first at kcxu.news.`,
    storyLead: (tier, headline, outlets, summary) =>
      `${tier} news: ${headline}. Reported by ${outlets}. ${summary}`,
    outro: () =>
      'Every fact in this KCXU 92.7 FM briefing links directly to its original reporting and proof quotes at kcxu.news. Listen live on KCXU 92.7 FM and digitally at kcxu.fm and kcxu.live.',
    latestFile: 'latest.mp3',
    rssPath: '/podcast.xml',
  },
  es: {
    code: 'es',
    locale: 'es-US',
    nativeName: 'Español',
    voices: ['es-US-PalomaNeural', 'es-US-AlonsoNeural'],
    speakers: ['Presentadora 1', 'Presentador 2'],
    tierNames: { Local: 'Local', Regional: 'Regional', State: 'Estatal', National: 'Nacional', Global: 'Global' },
    title: (date) => `KCXU 92.7 FM Noticias (Español) — ${date}`,
    intro: (date) =>
      `Escuchas KCXU 92.7 FM Noticias, el boletín diario del ${date}. Esta narración es generada por inteligencia artificial y traducida automáticamente del original en inglés, basada únicamente en noticias verificadas con fuentes originales en kcxu.news.`,
    storyLead: (tier, headline, outlets, summary) =>
      `Noticias de categoría ${tier}: ${headline}. Fuentes originales: ${outlets}. ${summary}`,
    outro: () =>
      'Cada dato de este boletín de KCXU 92.7 FM incluye enlaces directos a las fuentes originales y citas de prueba en kcxu.news. Escucha en vivo en KCXU 92.7 FM, kcxu.fm y kcxu.live.',
    latestFile: 'latest-es.mp3',
    rssPath: '/es/podcast.xml',
  },
  vi: {
    code: 'vi',
    locale: 'vi-VN',
    nativeName: 'Tiếng Việt',
    voices: ['en-US-AvaMultilingualNeural', 'en-US-BrianMultilingualNeural'],
    speakers: ['Biên tập viên 1', 'Biên tập viên 2'],
    tierNames: { Local: 'Địa phương', Regional: 'Khu vực', State: 'Tiểu bang', National: 'Quốc gia', Global: 'Thế giới' },
    title: (date) => `KCXU 92.7 FM Tin Tức (Tiếng Việt) — ${date}`,
    intro: (date) =>
      `Quý vị đang nghe bản tin KCXU 92.7 FM ngày ${date}. Giọng đọc này do trí tuệ nhân tạo tạo ra và là bản dịch máy từ bản gốc tiếng Anh, dựa hoàn toàn trên các nguồn báo chí độc lập đã kiểm chứng tại kcxu.news.`,
    storyLead: (tier, headline, outlets, summary) =>
      `Tin ${tier}: ${headline}. Nguồn tin gốc: ${outlets}. ${summary}`,
    outro: () =>
      'Mọi thông tin trong bản tin KCXU 92.7 FM đều kèm liên kết nguồn gốc và trích dẫn chứng cứ tại kcxu.news. Nghe trực tiếp trên KCXU 92.7 FM, kcxu.fm và kcxu.live.',
    latestFile: 'latest-vi.mp3',
    rssPath: '/vi/podcast.xml',
  },
  zh: {
    code: 'zh',
    locale: 'zh-CN',
    nativeName: '中文',
    voices: ['zh-CN-XiaoxiaoNeural', 'zh-CN-YunxiNeural'],
    speakers: ['主播 1', '主播 2'],
    tierNames: { Local: '本地', Regional: '湾区与北加', State: '加州', National: '全美', Global: '国际' },
    title: (date) => `KCXU 92.7 FM 新闻播客（中文）— ${date}`,
    intro: (date) =>
      `欢迎收听 KCXU 92.7 FM ${date} 每日新闻简报。本节目采用人工智能语音播报并由英文原稿机器翻译，所有内容均严格基于独立核实的新闻来源，完整信源链接请访问 kcxu.news。`,
    storyLead: (tier, headline, outlets, summary) =>
      `${tier}新闻：${headline}。消息来源：${outlets}。${summary}`,
    outro: () =>
      '本节目每条核实事实均在 kcxu.news 附有原始报道链接与证据引文。您也可以通过 KCXU 92.7 FM 调频广播以及 kcxu.fm 和 kcxu.live 在线收听。',
    latestFile: 'latest-zh.mp3',
    rssPath: '/zh/podcast.xml',
  },
  tl: {
    code: 'tl',
    locale: 'fil-PH',
    nativeName: 'Tagalog',
    voices: ['fil-PH-BlessicaNeural', 'fil-PH-AngeloNeural'],
    speakers: ['Tagapagbalita 1', 'Tagapagbalita 2'],
    tierNames: { Local: 'Lokal', Regional: 'Rehiyonal', State: 'Estado', National: 'Pambansa', Global: 'Pandaigdig' },
    title: (date) => `KCXU 92.7 FM Balita (Tagalog) — ${date}`,
    intro: (date) =>
      `Nakikinig ka sa KCXU 92.7 FM Balita para sa ${date}. Ang pagsasalaysay na ito ay AI-generated at salin ng makina mula sa orihinal na Ingles, batay lamang sa napatunayang ulat mula sa mga independenteng sanggunian sa kcxu.news.`,
    storyLead: (tier, headline, outlets, summary) =>
      `Balitang ${tier}: ${headline}. Mga sanggunian: ${outlets}. ${summary}`,
    outro: () =>
      'Bawat detalye sa ulat ng KCXU 92.7 FM ay may direktang link sa orihinal na balita at sipi ng patunay sa kcxu.news. Makinig nang live sa KCXU 92.7 FM, kcxu.fm, at kcxu.live.',
    latestFile: 'latest-tl.mp3',
    rssPath: '/tl/podcast.xml',
  },
};

function formatHumanDate(dateStr, locale = 'en-US') {
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${dateStr}T12:00:00Z`));
}

function formatDurationClock(totalSeconds) {
  if (!totalSeconds || totalSeconds <= 0) return null;
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

const LANG_CONJUNCTION = {
  en: 'and',
  es: 'y',
  vi: 'và',
  zh: '和',
  tl: 'at',
};

function formatOutlets(sources, langCode = 'en') {
  const names = Array.from(new Set((sources || []).map((s) => s.outlet).filter(Boolean)));
  const conj = LANG_CONJUNCTION[langCode] || 'and';
  if (names.length === 0) return 'independent news outlets';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} ${conj} ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, ${conj} ${names[names.length - 1]}`;
}

/**
 * Builds a strictly factual two-host Podcastfy dialogue in the target Santa Clara language.
 */
function buildLocalizedTurns({ langCode, dateStr, stories, scopeLabel = null }) {
  const cfg = LANG_CONFIGS[langCode];
  const humanDate = formatHumanDate(dateStr, cfg.locale);
  const [spk1, spk2] = cfg.speakers;
  const [voice1, voice2] = cfg.voices;

  const introText =
    langCode === 'en' && scopeLabel
      ? `You are listening to KCXU 92.7 FM News, ${scopeLabel} briefing for ${humanDate}. This AI-narrated podcast is generated strictly from verified reporting backed by independent publishers, with every source link posted first at kcxu.news.`
      : cfg.intro(humanDate);

  const turns = [{ speaker: spk1, voice: voice1, text: introText }];

  stories.forEach((story, idx) => {
    const outlets = formatOutlets(story.sources, langCode);
    const tierName = cfg.tierNames[story.tier] || story.tier;
    const isEven = idx % 2 === 0;
    const leadSpk = isEven ? spk2 : spk1;
    const leadVoice = isEven ? voice2 : voice1;
    const followSpk = isEven ? spk1 : spk2;
    const followVoice = isEven ? voice1 : voice2;

    if (langCode === 'en') {
      const facts = Array.isArray(story.facts) ? story.facts : [];
      turns.push({
        speaker: leadSpk,
        voice: leadVoice,
        text: `${tierName} news: ${story.headline}. According to ${outlets}, ${facts[0] || story.summary}`,
      });
      if (facts.length > 1) {
        turns.push({
          speaker: followSpk,
          voice: followVoice,
          text: facts.slice(1).join(' '),
        });
      }
    } else {
      const tr = story.translations?.[langCode];
      const headline = tr?.headline || story.headline;
      const summary = tr?.summary || story.summary;
      turns.push({
        speaker: leadSpk,
        voice: leadVoice,
        text: cfg.storyLead(tierName, headline, outlets, summary),
      });
    }
  });

  turns.push({ speaker: spk2, voice: voice2, text: cfg.outro() });
  return turns;
}

function buildYoutubeDescription({ title, stories, sectionSlug, station }) {
  const siteOrigin = station.links.news.replace(/\/+$/, '');
  const lines = [
    `${title} — ${station.stationName} (${station.slogan})`,
    '',
    'SOURCES FIRST (100% proven reporting):',
  ];
  for (const s of stories) {
    lines.push(`• [${s.tier}] ${s.headline}`);
    for (const src of s.sources) {
      lines.push(`  - ${src.outlet}: ${src.url}`);
    }
    lines.push(`  - Full facts & proof quotes: ${siteOrigin}/story/${s.slug}/`);
  }
  lines.push('');
  lines.push(`Listen & read all five languages: ${siteOrigin}${sectionSlug ? `/${sectionSlug}/` : '/'}`);
  lines.push(`Podcast & transcripts: ${siteOrigin}/podcast/`);
  lines.push(`Listen live on KCXU 92.7 FM: ${station.links.listen} | Station home: ${station.links.station}`);
  lines.push(`Editorial standards: ${siteOrigin}/standards/`);
  lines.push('');
  lines.push('Disclosure: Spoken narration is AI-generated with Podcastfy strictly from verified newsroom facts.');
  return lines.join('\n');
}

function probeValidMp3(mp3Path) {
  if (!fs.existsSync(mp3Path)) return null;
  const stat = fs.statSync(mp3Path);
  if (!stat.isFile() || stat.size < 20000) return null;
  try {
    const out = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', mp3Path],
      { encoding: 'utf8', timeout: 5000 }
    ).trim();
    const dur = Math.round(Number(out));
    if (!Number.isFinite(dur) || dur < 10) return null;
    return { durationSeconds: dur, fileSizeBytes: stat.size };
  } catch {
    return null;
  }
}

function parseTranscriptCues(txtPath) {
  if (!fs.existsSync(txtPath)) return [];
  const lines = fs.readFileSync(txtPath, 'utf8').split(/\r?\n/);
  const cues = [];
  for (const line of lines) {
    const m = line.match(/^\[(\d+):(\d{2})\]\s+(.+)$/);
    if (!m) continue;
    const startSec = Number(m[1]) * 60 + Number(m[2]);
    const text = m[3].trim();
    const colon = text.indexOf(':');
    const speaker = colon > 0 && colon < 32 ? text.slice(0, colon).trim() : 'Host';
    cues.push({
      index: cues.length + 1,
      speaker,
      startSec,
      endSec: startSec,
      timestamp: `${m[1]}:${m[2]}`,
      text,
    });
  }
  for (let i = 0; i < cues.length - 1; i += 1) {
    cues[i].endSec = cues[i + 1].startSec;
  }
  return cues;
}

function synthOrReuseEpisode(spec, force = false) {
  if (!force) {
    const existing = probeValidMp3(spec.output_mp3);
    const cues = parseTranscriptCues(spec.output_txt);
    if (existing && cues.length > 0) {
      console.log(`[podcastfy] Reusing valid existing audio ${path.basename(spec.output_mp3)} (${existing.durationSeconds}s)`);
      if (cues.length > 0) cues[cues.length - 1].endSec = existing.durationSeconds;
      return {
        output_mp3: spec.output_mp3,
        output_txt: spec.output_txt,
        durationSeconds: existing.durationSeconds,
        fileSizeBytes: existing.fileSizeBytes,
        cues,
      };
    }
  }
  return synthEpisode(spec);
}

function synthEpisode(spec) {
  const tmpSpec = path.join(os.tmpdir(), `kcxu-pfy-spec-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
  fs.writeFileSync(tmpSpec, JSON.stringify(spec, null, 2), 'utf8');
  try {
    const stdout = execFileSync(VENV_PYTHON, [SYNTH_SCRIPT, tmpSpec], {
      encoding: 'utf8',
      timeout: 300000,
    }).trim();
    const lastLine = stdout.split('\n').filter(Boolean).at(-1);
    return JSON.parse(lastLine);
  } finally {
    fs.rmSync(tmpSpec, { force: true });
  }
}

function main() {
  if (!fs.existsSync(VENV_PYTHON)) {
    console.error(`[podcastfy] Isolated venv Python not found at ${VENV_PYTHON}`);
    process.exit(1);
  }

  const gates = runNewsroomGates();
  if (!gates.passed) {
    console.error('[podcastfy] REFUSED: proof check or two-desk sign-off has not passed.');
    for (const err of gates.errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  if (!fs.existsSync(STORIES_PATH)) {
    console.error('[podcastfy] src/data/stories.json not found. Run update-stories.mjs first.');
    process.exit(1);
  }

  const storiesData = JSON.parse(fs.readFileSync(STORIES_PATH, 'utf8'));
  const station = JSON.parse(fs.readFileSync(STATION_PATH, 'utf8'));
  const stories = Array.isArray(storiesData.stories) ? storiesData.stories : [];
  if (stories.length === 0) {
    console.error('[podcastfy] No approved stories available to synthesize.');
    process.exit(1);
  }

  fs.mkdirSync(PUBLIC_PODCAST_DIR, { recursive: true });
  const dateStr = (storiesData.generated_at || new Date().toISOString()).slice(0, 10);
  const nowIso = new Date().toISOString();
  const nowRfc2822 = new Date().toUTCString();
  const siteOrigin = station.links.news.replace(/\/+$/, '');

  const forceRegen = process.argv.includes('--force');
  // 1. Full daily two-host Podcastfy shows in ALL 5 Santa Clara County (kcxu.live) languages
  const languageEpisodes = {};
  for (const langCode of ['en', 'es', 'vi', 'zh', 'tl']) {
    const cfg = LANG_CONFIGS[langCode];
    const humanDate = formatHumanDate(dateStr, cfg.locale);
    const filename =
      langCode === 'en'
        ? `kcxu-news-${dateStr}-podcast.mp3`
        : `kcxu-news-${dateStr}-${langCode}-podcast.mp3`;
    const txtName =
      langCode === 'en'
        ? `kcxu-news-${dateStr}-podcast-transcript.txt`
        : `kcxu-news-${dateStr}-${langCode}-podcast-transcript.txt`;
    const mp3Path = path.join(PUBLIC_PODCAST_DIR, filename);
    const txtPath = path.join(PUBLIC_PODCAST_DIR, txtName);
    const title = cfg.title(humanDate);
    const turns = buildLocalizedTurns({ langCode, dateStr, stories });

    console.log(`[podcastfy] Synthesizing ${cfg.nativeName} (${langCode}) full show...`);
    const res = synthOrReuseEpisode(
      {
        output_mp3: mp3Path,
        output_txt: txtPath,
        transcript_header: `${title} — Podcastfy Two-Host Transcript (${cfg.nativeName}, AI-generated narration)`,
        turns,
      },
      forceRegen
    );

    // Direct, non-redirecting static MP3 endpoint for Radio.co scheduling
    fs.copyFileSync(mp3Path, path.join(PUBLIC_PODCAST_DIR, cfg.latestFile));

    languageEpisodes[langCode] = {
      guid: `kcxu-podcastfy-${dateStr}-${langCode}`,
      lang: langCode,
      nativeName: cfg.nativeName,
      date: dateStr,
      engine: 'podcastfy-edge',
      title,
      pubDateIso: nowIso,
      pubDateRfc2822: nowRfc2822,
      filename,
      audioPath: `/podcast/${filename}`,
      latestAudioPath: `/podcast/${cfg.latestFile}`,
      rssPath: cfg.rssPath,
      fileSizeBytes: res.fileSizeBytes,
      durationSeconds: res.durationSeconds,
      durationLabel: formatDurationClock(res.durationSeconds),
      summary:
        langCode === 'en'
          ? `Two-host AI-narrated Podcastfy briefing covering ${stories.length} proven KCXU 92.7 FM stories (${stories.map((s) => `${s.tier}: ${s.headline}`).join('; ')}). Source links come first at kcxu.news.`
          : `${cfg.nativeName} AI-narrated Podcastfy briefing (${stories.length} proven KCXU 92.7 FM stories; machine translation, English is the original). Sources first at kcxu.news.`,
      cuesCount: res.cues.length,
      transcript: res.cues,
      transcriptText: res.cues.map((c) => c.text).join('\n'),
      transcriptPath: `/podcast/${txtName}`,
    };
  }

  const fullEpisode = languageEpisodes.en;

  // 2. Per-category Podcastfy episodes (Local, Regional, State, National, Global)
  const categoryEpisodes = {};
  const ytQueue = [
    {
      id: `full-${dateStr}`,
      tier: 'All',
      sectionSlug: null,
      title: `${fullEpisode.title} | KCXU 92.7 FM Daily News Podcast`,
      audioFile: path.join(PUBLIC_PODCAST_DIR, fullEpisode.filename),
      sourceVideoFile: path.resolve(SITE_ROOT, '..', 'output', `kcxu-news-${dateStr}.mp4`),
      description: buildYoutubeDescription({ title: fullEpisode.title, stories, sectionSlug: null, station }),
    },
  ];

  for (const tier of TIERS) {
    const slug = tier.toLowerCase();
    const tierStories = stories.filter((s) => s.section_slug === slug);
    const latestFile = path.join(PUBLIC_PODCAST_DIR, `${slug}-latest.mp3`);

    if (tierStories.length === 0) {
      fs.rmSync(latestFile, { force: true });
      categoryEpisodes[slug] = null;
      continue;
    }

    const catFilename = `kcxu-news-${dateStr}-${slug}-podcast.mp3`;
    const catTxtName = `kcxu-news-${dateStr}-${slug}-transcript.txt`;
    const catMp3Path = path.join(PUBLIC_PODCAST_DIR, catFilename);
    const catTxtPath = path.join(PUBLIC_PODCAST_DIR, catTxtName);
    const catTitle = `KCXU 92.7 FM ${tier} News — ${formatHumanDate(dateStr, 'en-US')}`;
    const catTurns = buildLocalizedTurns({
      langCode: 'en',
      dateStr,
      stories: tierStories,
      scopeLabel: `${tier} news`,
    });

    console.log(`[podcastfy] Synthesizing ${tier} category podcast (${tierStories.length} story/stories)...`);
    const catRes = synthOrReuseEpisode(
      {
        output_mp3: catMp3Path,
        output_txt: catTxtPath,
        transcript_header: `${catTitle} — Podcastfy Two-Host Transcript (AI-generated narration)`,
        turns: catTurns,
      },
      forceRegen
    );

    fs.copyFileSync(catMp3Path, latestFile);

    categoryEpisodes[slug] = {
      guid: `kcxu-podcastfy-${dateStr}-${slug}`,
      date: dateStr,
      tier,
      sectionSlug: slug,
      engine: 'podcastfy-edge',
      title: catTitle,
      pubDateIso: nowIso,
      pubDateRfc2822: nowRfc2822,
      filename: catFilename,
      audioPath: `/podcast/${catFilename}`,
      latestAudioPath: `/podcast/${slug}-latest.mp3`,
      rssPath: `/podcast/${slug}.xml`,
      fileSizeBytes: catRes.fileSizeBytes,
      durationSeconds: catRes.durationSeconds,
      durationLabel: formatDurationClock(catRes.durationSeconds),
      summary: `KCXU 92.7 FM ${tier} Podcastfy briefing: ${tierStories.map((s) => s.headline).join('; ')}. Narration is AI-generated strictly from proven sources.`,
      cuesCount: catRes.cues.length,
      transcript: catRes.cues,
      transcriptText: catRes.cues.map((c) => c.text).join('\n'),
      transcriptPath: `/podcast/${catTxtName}`,
      storySlugs: tierStories.map((s) => s.slug),
    };

    ytQueue.push({
      id: `${slug}-${dateStr}`,
      tier,
      sectionSlug: slug,
      title: `${catTitle} | KCXU 92.7 FM`,
      audioFile: catMp3Path,
      sourceVideoFile: path.resolve(SITE_ROOT, '..', 'output', `kcxu-news-${dateStr}-${slug}.mp4`),
      description: buildYoutubeDescription({ title: catTitle, stories: tierStories, sectionSlug: slug, station }),
    });
  }

  const manifest = {
    generated_at: nowIso,
    date: dateStr,
    engine: 'podcastfy (EdgeTTS free two-host neural voices across EN/ES/VI/ZH/TL)',
    radioCoLatestUrl: `${siteOrigin}/podcast/latest.mp3`,
    radioCoLanguageUrls: Object.fromEntries(
      Object.entries(LANG_CONFIGS).map(([code, cfg]) => [code, `${siteOrigin}/podcast/${cfg.latestFile}`])
    ),
    fullEpisode,
    languageEpisodes,
    categoryEpisodes,
  };

  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  fs.writeFileSync(YT_QUEUE_PATH, `${JSON.stringify({ generated_at: nowIso, date: dateStr, items: ytQueue }, null, 2)}\n`, 'utf8');

  console.log(
    `[podcastfy] Complete: 5 language shows (EN/ES/VI/ZH/TL) + ${Object.values(categoryEpisodes).filter(Boolean).length} category shows written to public/podcast/ and ${path.relative(SITE_ROOT, MANIFEST_PATH)}.`
  );
}

main();
