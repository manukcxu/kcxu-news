#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const NEWSROOM_ROOT = path.resolve(SITE_ROOT, '..');
const DEFAULT_OUT_DIR = path.join(NEWSROOM_ROOT, 'output', 'youtube');

const require = createRequire(import.meta.url);
const playwrightPath = path.resolve(NEWSROOM_ROOT, 'scripts', 'node_modules', 'playwright');
const { chromium } = require(playwrightPath);

function fontDataUri(relPath) {
  const full = path.join(SITE_ROOT, 'node_modules', relPath);
  const buf = fs.readFileSync(full);
  return `data:font/woff2;base64,${buf.toString('base64')}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function buildCoverHtml({ tierLabel, subtitle, dateLabel, fonts, logoDataUri }) {
  const isAll = !tierLabel || tierLabel.toLowerCase() === 'all';
  const kickerText = isAll
    ? 'KCXU NEWSROOM · DAILY AUDIO PODCAST'
    : `KCXU NEWSROOM · ${tierLabel.toUpperCase()} BRIEFING`;
  const headingLine2 = isAll ? 'NEWS' : tierLabel.toUpperCase();
  const subText = subtitle || 'San Jose · Mendocino · California · National · Global';

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face { font-family: 'Newsreader'; font-weight: 600; src: url('${fonts.newsreader600}') format('woff2'); }
  @font-face { font-family: 'Newsreader'; font-weight: 700; src: url('${fonts.newsreader700}') format('woff2'); }
  @font-face { font-family: 'IBM Plex Mono'; font-weight: 500; src: url('${fonts.mono500}') format('woff2'); }
  @font-face { font-family: 'IBM Plex Mono'; font-weight: 600; src: url('${fonts.mono600}') format('woff2'); }
  @font-face { font-family: 'IBM Plex Sans'; font-weight: 500; src: url('${fonts.sans500}') format('woff2'); }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1920px;
    height: 1080px;
    background: #141413;
    color: #FAF8F4;
    position: relative;
    overflow: hidden;
    font-family: 'IBM Plex Sans', sans-serif;
  }

  .arcs {
    position: absolute;
    top: -140px;
    right: -120px;
    width: 980px;
    height: 980px;
    opacity: 0.22;
    pointer-events: none;
  }

  .frame {
    position: absolute;
    inset: 48px;
    border: 3px solid rgba(250, 248, 244, 0.24);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 54px 72px;
  }

  .frame::before {
    content: "";
    position: absolute;
    inset: 12px;
    border: 1px solid rgba(250, 248, 244, 0.12);
    pointer-events: none;
  }

  .top-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 2.5px solid #FAF8F4;
    padding-bottom: 24px;
  }

  .top-left {
    display: flex;
    align-items: center;
    gap: 24px;
  }

  .freq-pill {
    display: inline-flex;
    align-items: center;
    gap: 14px;
    background: #B8321A;
    color: #FAF8F4;
    padding: 14px 28px;
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 600;
    font-size: 28px;
    letter-spacing: 0.12em;
    border-radius: 6px;
  }

  .dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #FAF8F4;
  }

  .slogan {
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 500;
    font-size: 22px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: rgba(250, 248, 244, 0.78);
  }

  .edition-tag {
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 600;
    font-size: 24px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #FAF8F4;
  }

  .center {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 72px;
    flex: 1;
    padding: 20px 0;
  }

  .center-text {
    flex: 1;
    min-width: 0;
  }

  .kicker {
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 600;
    font-size: 26px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: #E05336;
    margin-bottom: 18px;
  }

  h1 {
    font-family: 'Newsreader', serif;
    font-weight: 700;
    font-size: 148px;
    line-height: 0.94;
    letter-spacing: -0.025em;
    color: #FAF8F4;
  }

  h1 .accent {
    color: #E05336;
  }

  .sub {
    margin-top: 28px;
    font-family: 'Newsreader', serif;
    font-weight: 600;
    font-size: 40px;
    line-height: 1.25;
    color: rgba(250, 248, 244, 0.9);
  }

  .dial-bar {
    margin-top: 38px;
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .tick {
    height: 16px;
    width: 4px;
    background: rgba(250, 248, 244, 0.28);
  }

  .tick.tall {
    height: 32px;
    background: rgba(250, 248, 244, 0.55);
  }

  .tick.active {
    height: 48px;
    width: 8px;
    background: #E05336;
  }

  .logo-box {
    width: 420px;
    height: 420px;
    flex-shrink: 0;
    border-radius: 24px;
    border: 4px solid rgba(250, 248, 244, 0.28);
    overflow: hidden;
    background: #2b2b2b;
    box-shadow: 0 28px 60px rgba(0, 0, 0, 0.55);
  }

  .logo-box img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .bottom-row {
    border-top: 2px solid rgba(250, 248, 244, 0.25);
    padding-top: 24px;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 24px;
  }

  .disclosure {
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 500;
    font-size: 20px;
    letter-spacing: 0.08em;
    color: rgba(250, 248, 244, 0.78);
  }

  .domain {
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 600;
    font-size: 28px;
    letter-spacing: 0.08em;
    color: #FAF8F4;
    white-space: nowrap;
  }
</style>
</head>
<body>
  <svg class="arcs" viewBox="0 0 600 600" fill="none">
    <circle cx="520" cy="80" r="140" stroke="#E05336" stroke-width="5"/>
    <circle cx="520" cy="80" r="240" stroke="#FAF8F4" stroke-width="3"/>
    <circle cx="520" cy="80" r="340" stroke="#E05336" stroke-width="3"/>
    <circle cx="520" cy="80" r="440" stroke="#FAF8F4" stroke-width="2"/>
    <circle cx="520" cy="80" r="540" stroke="#FAF8F4" stroke-width="1.5"/>
  </svg>

  <div class="frame">
    <div class="top-row">
      <div class="top-left">
        <div class="freq-pill"><span class="dot"></span>92.7 FM</div>
        <div class="slogan">DIVERSE · COMMUNITY · VOICES</div>
      </div>
      <div class="edition-tag">${escapeHtml(dateLabel || 'SOURCES FIRST · VERIFIED REPORTING')}</div>
    </div>

    <div class="center">
      <div class="center-text">
        <div class="kicker">${escapeHtml(kickerText)}</div>
        <h1>KCXU<span class="accent">.</span><br/>${escapeHtml(headingLine2)}</h1>
        <div class="sub">${escapeHtml(subText)}</div>

        <div class="dial-bar" aria-hidden="true">
          <span class="tick"></span><span class="tick"></span><span class="tick tall"></span>
          <span class="tick"></span><span class="tick"></span><span class="tick"></span>
          <span class="tick tall"></span><span class="tick"></span><span class="tick"></span>
          <span class="tick active"></span>
          <span class="tick"></span><span class="tick"></span><span class="tick tall"></span>
          <span class="tick"></span><span class="tick"></span><span class="tick"></span>
          <span class="tick tall"></span><span class="tick"></span><span class="tick"></span>
          <span class="tick tall"></span><span class="tick"></span><span class="tick"></span>
          <span class="tick"></span><span class="tick tall"></span><span class="tick"></span>
          <span class="tick"></span><span class="tick"></span><span class="tick tall"></span>
          <span class="tick"></span><span class="tick"></span><span class="tick tall"></span>
        </div>
      </div>
      ${logoDataUri ? `<div class="logo-box"><img src="${logoDataUri}" alt="KCXU 92.7 FM Official Logo" /></div>` : ''}
    </div>

    <div class="bottom-row">
      <div class="disclosure">AI-NARRATED PODCAST · EVERY FACT LINKED TO INDEPENDENT PUBLISHERS</div>
      <div class="domain">kcxu.news/podcast</div>
    </div>
  </div>
</body>
</html>`;
}

export async function generateYoutubeCovers(targets) {
  const fonts = {
    newsreader600: fontDataUri('@fontsource/newsreader/files/newsreader-latin-600-normal.woff2'),
    newsreader700: fontDataUri('@fontsource/newsreader/files/newsreader-latin-700-normal.woff2'),
    mono500: fontDataUri('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2'),
    mono600: fontDataUri('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2'),
    sans500: fontDataUri('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2'),
  };

  const logoFullPath = path.join(SITE_ROOT, 'public', 'brand', 'kcxu-logo.png');
  const logoDataUri = fs.existsSync(logoFullPath)
    ? `data:image/png;base64,${fs.readFileSync(logoFullPath).toString('base64')}`
    : null;

  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    const written = [];
    for (const t of targets) {
      fs.mkdirSync(path.dirname(t.outPath), { recursive: true });
      const html = buildCoverHtml({
        tierLabel: t.tierLabel,
        subtitle: t.subtitle,
        dateLabel: t.dateLabel,
        fonts,
        logoDataUri,
      });
      await page.setContent(html, { waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: t.outPath, type: 'png' });
      const stat = fs.statSync(t.outPath);
      written.push({ outPath: t.outPath, sizeBytes: stat.size });
    }
    return written;
  } finally {
    await browser.close();
  }
}

async function main() {
  const args = process.argv.slice(2);
  let tierLabel = 'All';
  let dateLabel = '';
  let outPath = path.join(DEFAULT_OUT_DIR, 'cover-1920x1080.png');

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--tier' && args[i + 1]) tierLabel = args[++i];
    else if (args[i] === '--date' && args[i + 1]) dateLabel = args[++i];
    else if (args[i] === '--out' && args[i + 1]) outPath = path.resolve(args[++i]);
  }

  const res = await generateYoutubeCovers([{ tierLabel, dateLabel, outPath }]);
  console.log(
    `[youtube-cover] Generated 1920x1080 PNG at ${res[0].outPath} (${Math.round(res[0].sizeBytes / 1024)} KB)`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((err) => {
    console.error('[youtube-cover] Failed:', err);
    process.exit(1);
  });
}
