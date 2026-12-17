// Turns slides/storyboard.json into a narrated slide video in output/.
// Usage: node scripts/render-news.mjs [--landscape]
// Voice: Piper (offline, free), en_US-ljspeech-medium (public-domain dataset).
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { verifyBrief, publisher, numbers } from './verify.mjs';
import { reviewErrors } from './review.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const landscape = process.argv.includes('--landscape');
const [width, height] = landscape ? [1920, 1080] : [1080, 1920];
const TIERS = ['Local', 'Regional', 'State', 'National', 'Global'];
const words = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;

const slides = JSON.parse(await readFile(join(root, 'slides/storyboard.json'), 'utf8'));
const brief = JSON.parse(await readFile(join(root, 'feeds/latest.json'), 'utf8'));
const stories = Array.isArray(brief.stories) ? brief.stories : [];
const storyFor = (url) => stories.find((st) => (st.sources ?? []).some((src) => src.url === url));
const used = new Set();

// Editorial checks: stop before rendering if a slide breaks the house rules.
const errors = [];
if (!stories.length) errors.push('feeds/latest.json must have a "stories" array (see Wire Scout instructions)');
if (stories.length) errors.push(...await verifyBrief(brief));
if (!Array.isArray(slides) || slides.length < 3 || slides.length > 6) errors.push('storyboard must be an array of 3-6 slides; with fewer than 3 proven stories there is no video today');
else {
  slides.forEach((s, i) => {
    const at = `slide ${i + 1}`;
    if (!TIERS.includes(s.tier)) errors.push(`${at}: tier must be one of ${TIERS.join(', ')}`);
    if (!s.headline || words(s.headline) > 6) errors.push(`${at}: headline must be 1-6 words`);
    if (!Array.isArray(s.bullets) || s.bullets.length < 1 || s.bullets.length > 3) errors.push(`${at}: 1-3 bullets`);
    else if (s.bullets.some((b) => words(b) > 12)) errors.push(`${at}: each bullet 12 words or fewer`);
    if (!s.citation) errors.push(`${at}: citation missing`);
    if (words(s.narration_text) < 28 || words(s.narration_text) > 38) errors.push(`${at}: narration is ${words(s.narration_text)} words, aim for 30-35`);
    if (!Array.isArray(s.source_urls) || !s.source_urls.length) errors.push(`${at}: source_urls missing`);
    else {
      const found = s.source_urls.map(storyFor);
      s.source_urls.forEach((u, n) => { if (!found[n]) errors.push(`${at}: source URL is not in feeds/latest.json: ${u}`); });
      const story = found[0];
      if (story) {
        if (used.has(story)) errors.push(`${at}: repeats an earlier story; no recap or sign-off slides`);
        used.add(story);
        const said = String(s.narration_text).toLowerCase();
        if (!story.sources.some((src) => said.includes(String(src.outlet).toLowerCase()))) errors.push(`${at}: narration must name the outlet (${story.sources.map((src) => src.outlet).join(' or ')})`);
        if (new Set(s.source_urls.filter((u) => storyFor(u) === story).map(publisher)).size < 2) errors.push(`${at}: list source links from two different publishers in source_urls`);
        const proven = new Set((story.proof ?? []).flatMap((p) => numbers(p.quote)));
        for (const n of numbers([s.headline, ...(s.bullets ?? []), s.narration_text].join(' '))) if (!proven.has(n)) errors.push(`${at}: the number ${n} is not in any proof quote for this story`);
      }
    }
  });
}
errors.push(...await reviewErrors());
if (errors.length) {
  console.error('Not rendered:\n- ' + errors.join('\n- '));
  process.exit(1);
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const date = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', dateStyle: 'long' }).format(new Date());
const stamp = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
const colors = { Local: '#ffb000', Regional: '#3ddc97', State: '#c792ff', National: '#5aa9ff', Global: '#ff7a90' };
const html = (s, i) => `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0}
body{width:${width}px;height:${height}px;background:#0b1220;color:#f5f7fa;font-family:'DejaVu Sans',sans-serif;padding:${landscape ? 80 : 90}px;display:flex;flex-direction:column}
header{display:flex;justify-content:space-between;font-size:34px;color:#aab6c8;border-bottom:3px solid #24314a;padding-bottom:28px}
header b{color:#fff}
.cap{font-size:40px;line-height:1.4;color:#fff;background:#000;padding:28px;margin-bottom:32px}
.src{font-size:${landscape ? 30 : 38}px;line-height:1.45;padding:24px 0;border-bottom:3px solid #24314a}
.src b{display:block;letter-spacing:4px;color:${colors[s.tier]}}
main{flex:1;display:flex;flex-direction:column;justify-content:center}
.tier{align-self:flex-start;background:${colors[s.tier]};color:#0b1220;font-weight:700;font-size:36px;padding:12px 28px;text-transform:uppercase;letter-spacing:3px}
h1{font-family:'DejaVu Serif',serif;font-size:${landscape ? 82 : 92}px;line-height:1.15;margin:44px 0 ${landscape ? 40 : 64}px}
li{list-style:none;font-size:${landscape ? 40 : 46}px;line-height:1.4;margin-bottom:${landscape ? 24 : 36}px;padding-left:34px;border-left:8px solid ${colors[s.tier]}}
footer{font-size:30px;line-height:1.5;color:#aab6c8;border-top:3px solid #24314a;padding-top:28px}
</style>
<header><b>KCXU 92.7 FM News</b><span>${esc(date)}</span></header>
<div class="src"><b>SOURCES</b>${s.source_urls.map((u) => `<div>${esc(storyFor(u).sources.find((x) => x.url === u).outlet)} · ${esc(publisher(u))}</div>`).join('')}</div>
<main><div class="tier">${esc(s.tier)}</div><h1>${esc(s.headline)}</h1><ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></main>
${landscape ? '' : `<p class="cap">${esc(s.narration_text)}</p>`}
<footer>Full source links are in the description<br>AI-generated narration</footer>`;

const work = await mkdtemp(join(tmpdir(), 'kcxu-'));
const run = (cmd, args, input) => execFileSync(cmd, args, { input, stdio: ['pipe', 'pipe', 'pipe'] }).toString();
const seconds = (file) => Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width, height }, javaScriptEnabled: false });
  const segments = [];
  const captions = [];
  let clock = 0;
  const srtTime = (t) => new Date(t * 1000).toISOString().slice(11, 23).replace('.', ',');
  for (const [i, s] of slides.entries()) {
    const png = join(work, `${i}.png`), wav = join(work, `${i}.wav`), mp4 = join(work, `${i}.mp4`);
    await page.setContent(html(s, i));
    // Open captions for deaf and hard-of-hearing viewers; smaller if the slide is full.
    if (await page.evaluate(() => document.body.scrollHeight > innerHeight)) await page.evaluate(() => { const c = document.querySelector('.cap'); if (c) c.style.fontSize = '30px'; });
    if (await page.evaluate(() => document.body.scrollHeight > innerHeight)) throw new Error(`slide ${i + 1}: text does not fit, shorten it`);
    await page.screenshot({ path: png });
    run(join(root, '.venv/bin/python'), ['-m', 'piper', '-m', join(root, 'voices/en_US-ljspeech-medium.onnx'), '-f', wav], s.narration_text.replace(/\s+/g, ' '));
    const length = seconds(wav) + 0.5;
    run('ffmpeg', ['-y', '-loop', '1', '-framerate', '30', '-i', png, '-i', wav, '-af', 'apad', '-t', length.toFixed(2), '-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'stillimage', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '160k', mp4]);
    segments.push(mp4);
    captions.push(`${i + 1}\n${srtTime(clock)} --> ${srtTime(clock + length - 0.5)}\n${s.narration_text}\n`);
    clock += length;
  }
  const list = join(work, 'list.txt');
  await writeFile(list, segments.map((f) => `file '${f}'`).join('\n'));
  const base = join(root, 'output', `kcxu-news-${stamp}${landscape ? '-wide' : ''}`);
  run('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-ar', '48000', '-b:a', '160k', '-movflags', '+faststart', `${base}.mp4`]);
  run('ffmpeg', ['-y', '-i', `${base}.mp4`, '-vn', '-c:a', 'libmp3lame', '-q:a', '4', `${base}.mp3`]);
  await writeFile(`${base}.srt`, captions.join('\n'));
  // One short clip per category, for the category playlists.
  for (const tier of TIERS) {
    await rm(`${base}-${tier.toLowerCase()}.mp4`, { force: true });
    const own = segments.filter((_, i) => slides[i].tier === tier);
    if (!own.length) continue;
    await writeFile(list, own.map((f) => `file '${f}'`).join('\n'));
    run('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', list, '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-ar', '48000', '-b:a', '160k', '-movflags', '+faststart', `${base}-${tier.toLowerCase()}.mp4`]);
  }
  const proofFor = (s) => storyFor(s.source_urls[0]).proof.map((p) => `   - "${p.quote}"\n     ${p.url}`).join('\n');
  await writeFile(`${base}-sources.md`, `# KCXU 92.7 FM News, ${date}\n\n` + slides.map((s, i) => `${i + 1}. **${s.tier}: ${s.headline}**\n${s.source_urls.map((u) => `   - ${u}`).join('\n')}\n\n   Proof, quoted from the pages above:\n${proofFor(s)}`).join('\n\n') + '\n');
  await writeFile(`${base}-youtube-description.txt`, `SOURCES (read the original reporting)\n\n` + slides.map((s) => `${s.tier}: ${s.headline}\n${s.source_urls.join('\n')}`).join('\n\n') + `\n\nKCXU 92.7 FM News, ${date}. Each story is checked against at least two publishers. AI-generated narration. Listen: https://kcxu.live/  Corrections: dj@kcxu.live\n`);
  // Social post drafts, built only from the approved text, source links first. Nothing is posted.
  const tr = await readFile(join(root, 'feeds/translations.json'), 'utf8').then(JSON.parse).catch(() => ({ stories: [] }));
  const posts = slides.map((s, i) => {
    const links = s.source_urls.join('\n');
    const own = tr.stories?.find((t) => s.source_urls.includes(t.source_url));
    const short = `${links}\n${s.headline} (${s.citation})`;
    const long = `Sources:\n${links}\n\n${s.headline}\n${s.bullets.map((b) => `- ${b}`).join('\n')}\n\nKCXU 92.7 FM News. Listen: https://kcxu.live/`;
    const other = ['es', 'vi', 'zh', 'tl'].filter((l) => own?.[l]).map((l) => `#### ${l}\n${links}\n\n${own[l].headline}\n${own[l].summary}`).join('\n\n');
    return `## ${i + 1}. ${s.tier}\n\nPicture description (alt text): KCXU News slide, ${s.tier}. ${s.headline}. ${s.bullets.join('. ')}.\n\n### X\n${short}\n\n### Facebook, Instagram, Threads\n${long}\n\n### Other languages (machine translation)\n${other}`;
  });
  await writeFile(`${base}-social.md`, `# KCXU social post drafts, ${date}\n\nReview before posting. Instagram links are not clickable.\n\n${posts.join('\n\n')}\n`);
  console.log(JSON.stringify({ video: `${base}.mp4`, seconds: Number(seconds(`${base}.mp4`).toFixed(1)), slides: slides.length }));
} finally {
  await browser.close();
  await rm(work, { recursive: true, force: true });
}
