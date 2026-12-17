#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runNewsroomGates } from './update-stories.mjs';
import { generateYoutubeCovers } from './generate-youtube-cover.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const NEWSROOM_ROOT = path.resolve(SITE_ROOT, '..');
const YT_QUEUE_PATH = path.join(SITE_ROOT, 'src', 'data', 'youtube-queue.json');
const YT_OUTPUT_DIR = path.join(NEWSROOM_ROOT, 'output', 'youtube');

function formatHumanDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr || '';
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${dateStr}T12:00:00Z`));
}

function tierSubtitle(tier) {
  const key = (tier || 'All').toLowerCase();
  const map = {
    all: 'San Jose · Mendocino · California · National · Global',
    local: 'San Jose · Santa Clara County · South Bay',
    regional: 'Mendocino County · Bay Area · Northern California',
    state: 'California State Government & Public Policy',
    national: 'United States National News & Policy',
    global: 'International Reporting & World Affairs',
  };
  return map[key] || map.all;
}

function probeMp4(mp4Path) {
  const raw = execFileSync(
    'ffprobe',
    ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', mp4Path],
    { encoding: 'utf8', timeout: 30000 }
  );
  const info = JSON.parse(raw);
  const streams = Array.isArray(info.streams) ? info.streams : [];
  const video = streams.find((s) => s.codec_type === 'video');
  const audio = streams.find((s) => s.codec_type === 'audio');
  if (!video || video.codec_name !== 'h264') {
    throw new Error(`Expected h264 video stream in ${mp4Path}, got ${video?.codec_name || 'none'}`);
  }
  if (!audio || audio.codec_name !== 'aac') {
    throw new Error(`Expected aac audio stream in ${mp4Path}, got ${audio?.codec_name || 'none'}`);
  }
  if (Number(video.width) % 2 !== 0 || Number(video.height) % 2 !== 0) {
    throw new Error(`Video dimensions must be even in ${mp4Path}, got ${video.width}x${video.height}`);
  }
  const vDur = Number(video.duration || info.format?.duration || 0);
  const aDur = Number(audio.duration || info.format?.duration || 0);
  if (Math.abs(vDur - aDur) > 1.5) {
    throw new Error(`Stream duration mismatch in ${mp4Path}: video=${vDur.toFixed(2)}s audio=${aDur.toFixed(2)}s`);
  }
  const durationSeconds = Number(Number(info.format?.duration || aDur || vDur).toFixed(2));
  return {
    videoCodec: video.codec_name,
    audioCodec: audio.codec_name,
    pixFmt: video.pix_fmt,
    width: Number(video.width),
    height: Number(video.height),
    durationSeconds,
    videoDurationSeconds: Number(vDur.toFixed(2)),
    audioDurationSeconds: Number(aDur.toFixed(2)),
  };
}

function encodeStillImageMp4({ coverPath, audioPath, outMp4Path }) {
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-loop', '1',
      '-framerate', '1',
      '-i', coverPath,
      '-i', audioPath,
      '-c:v', 'libx264',
      '-tune', 'stillimage',
      '-crf', '28',
      '-pix_fmt', 'yuv420p',
      '-vf', "scale='iw-mod(iw,2)':'ih-mod(ih,2)'",
      '-c:a', 'aac',
      '-b:a', '192k',
      '-movflags', '+faststart',
      '-shortest',
      outMp4Path,
    ],
    {
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 300000,
    }
  );
}

async function main() {
  const gates = runNewsroomGates();
  if (!gates.passed) {
    console.error('[podcast-youtube] REFUSED: proof check or two-desk sign-off has not passed.');
    for (const err of gates.errors) console.error(`  - ${err}`);
    process.exit(1);
  }

  if (!fs.existsSync(YT_QUEUE_PATH)) {
    console.error(`[podcast-youtube] Queue not found at ${YT_QUEUE_PATH}. Run "npm run podcast:generate" first.`);
    process.exit(1);
  }

  const queue = JSON.parse(fs.readFileSync(YT_QUEUE_PATH, 'utf8'));
  const items = Array.isArray(queue.items) ? queue.items : [];
  if (items.length === 0) {
    console.error('[podcast-youtube] No episodes in youtube-queue.json.');
    process.exit(1);
  }

  fs.mkdirSync(YT_OUTPUT_DIR, { recursive: true });
  const dateStr = queue.date || new Date().toISOString().slice(0, 10);
  const humanDate = formatHumanDate(dateStr);

  // 1. Render 1920x1080 covers (universal + per-episode date/tier stamped)
  const coverTargets = [
    {
      id: '__default__',
      tierLabel: 'All',
      subtitle: tierSubtitle('All'),
      dateLabel: 'SOURCES FIRST · VERIFIED REPORTING',
      outPath: path.join(YT_OUTPUT_DIR, 'cover-1920x1080.png'),
    },
  ];
  const coverByItemId = new Map();
  for (const item of items) {
    const slug = item.sectionSlug || 'full';
    const coverPath = path.join(YT_OUTPUT_DIR, `cover-1920x1080-${dateStr}-${slug}.png`);
    coverByItemId.set(item.id, coverPath);
    coverTargets.push({
      id: item.id,
      tierLabel: item.tier || 'All',
      subtitle: tierSubtitle(item.tier),
      dateLabel: `${humanDate.toUpperCase()} EDITION`,
      outPath: coverPath,
    });
  }

  console.log(`[podcast-youtube] Rendering ${coverTargets.length} 1920x1080 cover PNG(s)...`);
  await generateYoutubeCovers(coverTargets);

  // 2. Render lightweight 1080p YouTube-ready MP4 for each Podcastfy MP3
  const renderedSummary = [];
  const updatedItems = [];

  for (const item of items) {
    if (!item.audioFile || !fs.existsSync(item.audioFile)) {
      throw new Error(`Missing Podcastfy MP3 for ${item.id}: ${item.audioFile}`);
    }
    const slug = item.sectionSlug || 'full';
    const coverPath = coverByItemId.get(item.id);
    const outMp4Path = path.join(YT_OUTPUT_DIR, `kcxu-podcast-${dateStr}-${slug}.mp4`);

    console.log(`[podcast-youtube] Encoding ${path.basename(outMp4Path)} from ${path.basename(item.audioFile)}...`);
    encodeStillImageMp4({
      coverPath,
      audioPath: item.audioFile,
      outMp4Path,
    });

    const probe = probeMp4(outMp4Path);
    const stat = fs.statSync(outMp4Path);

    const enriched = {
      ...item,
      coverFile: coverPath,
      youtubeVideoFile: outMp4Path,
      resolution: `${probe.width}x${probe.height}`,
      videoCodec: probe.videoCodec,
      audioCodec: probe.audioCodec,
      pixFmt: probe.pixFmt,
      durationSeconds: probe.durationSeconds,
      fileSizeBytes: stat.size,
      readyForHumanReview: true,
    };
    updatedItems.push(enriched);
    renderedSummary.push({
      id: item.id,
      tier: item.tier,
      mp4: outMp4Path,
      durationSeconds: probe.durationSeconds,
      sizeKB: Math.round(stat.size / 1024),
      streams: `${probe.videoCodec} ${probe.width}x${probe.height} (${probe.pixFmt}) + ${probe.audioCodec}`,
    });
  }

  const nextQueue = {
    ...queue,
    rendered_at: new Date().toISOString(),
    outputDir: YT_OUTPUT_DIR,
    items: updatedItems,
  };

  fs.writeFileSync(YT_QUEUE_PATH, `${JSON.stringify(nextQueue, null, 2)}\n`, 'utf8');
  fs.writeFileSync(
    path.join(YT_OUTPUT_DIR, 'youtube-queue.json'),
    `${JSON.stringify(nextQueue, null, 2)}\n`,
    'utf8'
  );

  console.log('[podcast-youtube] Done (all MP4s verified with ffprobe; nothing uploaded):');
  console.log(JSON.stringify(renderedSummary, null, 2));
}

main().catch((err) => {
  console.error('[podcast-youtube] Failed:', err.message || err);
  process.exit(1);
});
