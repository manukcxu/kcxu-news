#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const OUT_PATH = path.join(SITE_ROOT, 'public', 'podcast', 'cover-3000.png');

const require = createRequire(import.meta.url);
const playwrightPath = path.resolve(SITE_ROOT, '..', 'scripts', 'node_modules', 'playwright');
const { chromium } = require(playwrightPath);

function fontDataUri(relPath) {
  const full = path.join(SITE_ROOT, 'node_modules', relPath);
  const buf = fs.readFileSync(full);
  return `data:font/woff2;base64,${buf.toString('base64')}`;
}

async function main() {
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });

  const newsreader600 = fontDataUri('@fontsource/newsreader/files/newsreader-latin-600-normal.woff2');
  const newsreader700 = fontDataUri('@fontsource/newsreader/files/newsreader-latin-700-normal.woff2');
  const mono500 = fontDataUri('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2');
  const mono600 = fontDataUri('@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2');
  const sans500 = fontDataUri('@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2');

  const logoFullPath = path.join(SITE_ROOT, 'public', 'brand', 'kcxu-logo.png');
  const logoDataUri = fs.existsSync(logoFullPath)
    ? `data:image/png;base64,${fs.readFileSync(logoFullPath).toString('base64')}`
    : null;

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face { font-family: 'Newsreader'; font-weight: 600; src: url('${newsreader600}') format('woff2'); }
  @font-face { font-family: 'Newsreader'; font-weight: 700; src: url('${newsreader700}') format('woff2'); }
  @font-face { font-family: 'IBM Plex Mono'; font-weight: 500; src: url('${mono500}') format('woff2'); }
  @font-face { font-family: 'IBM Plex Mono'; font-weight: 600; src: url('${mono600}') format('woff2'); }
  @font-face { font-family: 'IBM Plex Sans'; font-weight: 500; src: url('${sans500}') format('woff2'); }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1500px;
    height: 1500px;
    background: #141413;
    color: #FAF8F4;
    position: relative;
    overflow: hidden;
    font-family: 'IBM Plex Sans', sans-serif;
  }

  /* Subtle broadcast signal arcs in top-right corner */
  .arcs {
    position: absolute;
    top: -120px;
    right: -120px;
    width: 960px;
    height: 960px;
    opacity: 0.22;
    pointer-events: none;
  }

  /* Outer archival broadsheet frame */
  .frame {
    position: absolute;
    inset: 64px;
    border: 4px solid rgba(250, 248, 244, 0.22);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 86px 90px;
  }

  .frame::before {
    content: "";
    position: absolute;
    inset: 14px;
    border: 1.5px solid rgba(250, 248, 244, 0.12);
    pointer-events: none;
  }

  .top-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 3px solid #FAF8F4;
    padding-bottom: 36px;
  }

  .freq-pill {
    display: inline-flex;
    align-items: center;
    gap: 20px;
    background: #B8321A;
    color: #FAF8F4;
    padding: 20px 36px;
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 600;
    font-size: 42px;
    letter-spacing: 0.12em;
    border-radius: 6px;
  }

  .dot {
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #FAF8F4;
  }

  .edition-tag {
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 500;
    font-size: 32px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: rgba(250, 248, 244, 0.72);
  }

  .center {
    margin-top: -12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 56px;
  }

  .center-text {
    flex: 1;
    min-width: 0;
  }

  .logo-box {
    width: 440px;
    height: 440px;
    flex-shrink: 0;
    border-radius: 22px;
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

  .kicker {
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 600;
    font-size: 32px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: #E05336;
    margin-bottom: 20px;
  }

  h1 {
    font-family: 'Newsreader', serif;
    font-weight: 700;
    font-size: 205px;
    line-height: 0.94;
    letter-spacing: -0.025em;
    color: #FAF8F4;
  }

  h1 .accent {
    color: #E05336;
  }

  .sub {
    margin-top: 40px;
    font-family: 'Newsreader', serif;
    font-weight: 600;
    font-size: 56px;
    line-height: 1.2;
    color: rgba(250, 248, 244, 0.9);
  }

  .dial-bar {
    margin-top: 56px;
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .tick {
    height: 18px;
    width: 4px;
    background: rgba(250, 248, 244, 0.28);
  }

  .tick.tall {
    height: 36px;
    background: rgba(250, 248, 244, 0.55);
  }

  .tick.active {
    height: 54px;
    width: 8px;
    background: #E05336;
  }

  .bottom-row {
    border-top: 2px solid rgba(250, 248, 244, 0.25);
    padding-top: 36px;
    display: flex;
    align-items: baseline;
    justify-content: space-between;
  }

  .geo {
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 500;
    font-size: 30px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: rgba(250, 248, 244, 0.8);
  }

  .domain {
    font-family: 'IBM Plex Mono', monospace;
    font-weight: 600;
    font-size: 34px;
    letter-spacing: 0.06em;
    color: #FAF8F4;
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
      <div class="freq-pill"><span class="dot"></span>92.7 FM</div>
      <div class="edition-tag">DAILY AUDIO BRIEFING</div>
    </div>

    <div class="center">
      <div class="center-text">
        <div class="kicker">KCXU NEWSROOM PODCAST</div>
        <h1>KCXU<span class="accent">.</span><br/>NEWS</h1>
        <div class="sub">San Jose · Mendocino · California · World</div>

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
        </div>
      </div>
      ${logoDataUri ? `<div class="logo-box"><img src="${logoDataUri}" alt="KCXU 92.7 FM Official Logo" /></div>` : ''}
    </div>

    <div class="bottom-row">
      <div class="geo">LOCAL · REGIONAL · STATE · NATIONAL · GLOBAL</div>
      <div class="domain">kcxu.news</div>
    </div>
  </div>
</body>
</html>`;

  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 1500, height: 1500 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: OUT_PATH, type: 'png' });
    const stat = fs.statSync(OUT_PATH);
    console.log(`[podcast-cover] Generated 3000x3000 PNG at ${path.relative(SITE_ROOT, OUT_PATH)} (${Math.round(stat.size / 1024)} KB)`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('[podcast-cover] Failed:', err);
  process.exit(1);
});
