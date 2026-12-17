#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const UPLOADS_PATH = path.join(SITE_ROOT, 'src', 'data', 'youtube-uploads.json');

function main() {
  const args = process.argv.slice(2);
  let id = '';
  let videoId = '';
  let channelUrl = '';

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--id' && args[i + 1]) id = args[++i].trim();
    else if (args[i] === '--video-id' && args[i + 1]) videoId = args[++i].trim();
    else if (args[i] === '--channel-url' && args[i + 1]) channelUrl = args[++i].trim();
  }

  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    console.error('Usage: node scripts/record-youtube-upload.mjs --id <queue-id> --video-id <11-char-id> [--channel-url <url>]');
    process.exit(1);
  }

  let data = { updated_at: null, channelUrl: '', episodes: {} };
  if (fs.existsSync(UPLOADS_PATH)) {
    data = JSON.parse(fs.readFileSync(UPLOADS_PATH, 'utf8'));
    if (!data.episodes || typeof data.episodes !== 'object') data.episodes = {};
  }

  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  data.episodes[id] = watchUrl;
  data.updated_at = new Date().toISOString();
  if (channelUrl) data.channelUrl = channelUrl;

  fs.writeFileSync(UPLOADS_PATH, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ ok: true, id, url: watchUrl, file: UPLOADS_PATH }));
}

main();
