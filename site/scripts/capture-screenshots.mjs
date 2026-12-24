#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(SITE_ROOT, 'dist');
const PREVIEW_DIR = path.join(SITE_ROOT, 'preview');

const require = createRequire(import.meta.url);
const playwrightPath = path.resolve(SITE_ROOT, '..', 'scripts', 'node_modules', 'playwright');
const { chromium } = require(playwrightPath);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp4': 'video/mp4',
  '.vtt': 'text/vtt; charset=utf-8',
  '.srt': 'text/plain; charset=utf-8',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      let filePath = path.join(rootDir, decodeURIComponent(reqUrl.pathname));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const stat = fs.statSync(filePath);
      const range = req.headers.range;

      if (range) {
        const match = range.match(/bytes=(\d*)-(\d*)/);
        const start = match && match[1] ? Number(match[1]) : 0;
        const end = match && match[2] ? Number(match[2]) : stat.size - 1;
        res.writeHead(206, {
          'Content-Type': contentType,
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
      } else {
        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': stat.size,
          'Accept-Ranges': 'bytes',
        });
        fs.createReadStream(filePath).pipe(res);
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function scrollToRevealAll(page) {
  await page.evaluate(async () => {
    const total = document.body.scrollHeight;
    const step = Math.max(300, Math.floor(window.innerHeight * 0.7));
    for (let y = 0; y <= total; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    await new Promise((r) => setTimeout(r, 80));
  });
}

async function run() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('dist/ not found. Run `npm run build` first.');
  }
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });

  const { server, baseUrl } = await startStaticServer(DIST_DIR);
  const browser = await chromium.launch({ headless: true });

  const consoleErrors = [];
  const pageErrors = [];

  try {
    // 1. Desktop (1440 x 900)
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const desktopPage = await desktopCtx.newPage();
    desktopPage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`desktop: ${msg.text()}`);
    });
    desktopPage.on('pageerror', (err) => pageErrors.push(`desktop: ${err.message}`));

    await desktopPage.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await desktopPage.evaluate(() => document.fonts.ready);

    // Above-the-fold desktop
    await desktopPage.screenshot({
      path: path.join(PREVIEW_DIR, 'front-desktop-fold.png'),
      fullPage: false,
    });

    // Scroll through to trigger calm reveals, then capture full page
    await scrollToRevealAll(desktopPage);
    await desktopPage.screenshot({
      path: path.join(PREVIEW_DIR, 'front-desktop.png'),
      fullPage: true,
    });

    const desktopOverflow = await desktopPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );

    // Test interactive Weather Desk tier tab & °C toggle on front page
    await desktopPage.click('[data-wx-tab="global"]');
    await desktopPage.click('[data-temp-unit-btn="C"]');
    const frontWxState = await desktopPage.evaluate(() => ({
      unit: document.documentElement.dataset.tempUnit,
      globalVisible: !document.querySelector('[data-wx-panel="global"]')?.hasAttribute('hidden'),
      localHidden: document.querySelector('[data-wx-panel="local"]')?.hasAttribute('hidden'),
    }));
    await desktopPage.click('[data-temp-unit-btn="F"]');

    // Test interactive Daily Spoken-Language Audio Dropdown on front page
    await desktopPage.selectOption('[data-daily-audio-select]', 'es');
    const audioDropdownState = await desktopPage.evaluate(() => ({
      selected: document.querySelector('[data-daily-audio-select]')?.value,
      esVisible: !document.querySelector('[data-daily-audio-panel="es"]')?.hasAttribute('hidden'),
      enHidden: document.querySelector('[data-daily-audio-panel="en"]')?.hasAttribute('hidden'),
    }));
    await desktopPage.selectOption('[data-daily-audio-select]', 'en');

    // Test Mandala language persistence: pick Español -> Local -> direct /weather/ stays in Spanish -> switch back to English
    await desktopPage.click('[data-mandala-lang-selector] a[data-lang-select="es"]');
    await desktopPage.waitForURL('**/es/**');
    await desktopPage.click('[data-mandala-node="local"]');
    await desktopPage.waitForURL('**/es/local/**');
    const localEsLang = await desktopPage.evaluate(() => document.documentElement.lang);
    await desktopPage.goto(`${baseUrl}/weather/`, { waitUntil: 'networkidle' });
    const persistedWeatherUrl = desktopPage.url();
    const persistedWeatherLang = await desktopPage.evaluate(() => document.documentElement.lang);
    // Visiting /newsletter/ after choosing Español persists to /es/newsletter/ with Spanish audio embedded
    await desktopPage.goto(`${baseUrl}/newsletter/`, { waitUntil: 'networkidle' });
    const persistedNewsletterUrl = desktopPage.url();
    const newsletterAudioState = await desktopPage.evaluate(() => ({
      lang: document.documentElement.lang,
      audioSelect: document.querySelector('[data-daily-audio-select]')?.value,
      newsletterLang: document.querySelector('[data-newsletter-lang]')?.value,
      esAudioVisible: !document.querySelector('[data-daily-audio-panel="es"]')?.hasAttribute('hidden'),
    }));
    await desktopPage.click('[data-header-lang-switcher] a[data-lang-select="en"]');
    await desktopPage.waitForURL('**/newsletter/**');
    const restoredEnLang = await desktopPage.evaluate(() => document.documentElement.lang);
    const langPersistState = {
      localEsLang,
      persistedWeatherIsEs: persistedWeatherUrl.includes('/es/weather/') && persistedWeatherLang === 'es',
      persistedNewsletterIsEs:
        persistedNewsletterUrl.includes('/es/newsletter/') &&
        newsletterAudioState.lang === 'es' &&
        newsletterAudioState.audioSelect === 'es' &&
        newsletterAudioState.newsletterLang === 'es' &&
        newsletterAudioState.esAudioVisible,
      restoredEnLang,
    };

    // Capture dedicated /weather/ page on desktop
    await desktopPage.goto(`${baseUrl}/weather/`, { waitUntil: 'networkidle' });
    await desktopPage.evaluate(() => document.fonts.ready);
    await desktopPage.screenshot({
      path: path.join(PREVIEW_DIR, 'weather-desktop-fold.png'),
      fullPage: false,
    });
    await scrollToRevealAll(desktopPage);
    await desktopPage.screenshot({
      path: path.join(PREVIEW_DIR, 'weather-desktop.png'),
      fullPage: true,
    });
    const weatherDesktopOverflow = await desktopPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    await desktopCtx.close();

    // 2. Phone (390 x 844)
    const phoneCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
    });
    const phonePage = await phoneCtx.newPage();
    phonePage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`phone: ${msg.text()}`);
    });
    phonePage.on('pageerror', (err) => pageErrors.push(`phone: ${err.message}`));

    await phonePage.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await phonePage.evaluate(() => document.fonts.ready);

    await phonePage.screenshot({
      path: path.join(PREVIEW_DIR, 'front-phone-fold.png'),
      fullPage: false,
    });

    await scrollToRevealAll(phonePage);
    await phonePage.screenshot({
      path: path.join(PREVIEW_DIR, 'front-phone.png'),
      fullPage: true,
    });

    const phoneOverflow = await phonePage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );

    await phonePage.goto(`${baseUrl}/weather/`, { waitUntil: 'networkidle' });
    await phonePage.evaluate(() => document.fonts.ready);
    await phonePage.screenshot({
      path: path.join(PREVIEW_DIR, 'weather-phone-fold.png'),
      fullPage: false,
    });
    const weatherPhoneOverflow = await phonePage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    await phoneCtx.close();

    // 2a. Small Phone (360 x 800) multi-page mobile friendliness audit
    const smallPhoneCtx = await browser.newContext({
      viewport: { width: 360, height: 800 },
      deviceScaleFactor: 2,
      isMobile: true,
    });
    const smallPhonePage = await smallPhoneCtx.newPage();
    smallPhonePage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`phone360: ${msg.text()}`);
    });
    smallPhonePage.on('pageerror', (err) => pageErrors.push(`phone360: ${err.message}`));

    const mobileAuditRoutes = ['/', '/local/', '/weather/', '/podcast/', '/standards/', '/politics/', '/newsletter/', '/about/'];
    const smallPhoneOverflows = [];
    for (const route of mobileAuditRoutes) {
      await smallPhonePage.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
      await smallPhonePage.evaluate(() => document.fonts.ready);
      const hasOverflow = await smallPhonePage.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      if (hasOverflow) smallPhoneOverflows.push(route);
      if (route === '/local/') {
        await smallPhonePage.screenshot({
          path: path.join(PREVIEW_DIR, 'local-phone-360.png'),
          fullPage: false,
        });
      }
    }
    await smallPhoneCtx.close();

    // 2b. Tablet Portrait (820 x 1180)
    const tabletCtx = await browser.newContext({
      viewport: { width: 820, height: 1180 },
      deviceScaleFactor: 2,
      isMobile: true,
    });
    const tabletPage = await tabletCtx.newPage();
    tabletPage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(`tablet: ${msg.text()}`);
    });
    tabletPage.on('pageerror', (err) => pageErrors.push(`tablet: ${err.message}`));

    await tabletPage.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await tabletPage.evaluate(() => document.fonts.ready);
    await tabletPage.screenshot({
      path: path.join(PREVIEW_DIR, 'front-tablet-fold.png'),
      fullPage: false,
    });
    const tabletOverflow = await tabletPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    await tabletCtx.close();

    // 3. No-JS Verification Check (ensures front page & story page are 100% readable without JS)
    const noJsCtx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      javaScriptEnabled: false,
    });
    const noJsPage = await noJsCtx.newPage();
    await noJsPage.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
    const noJsHiddenCount = await noJsPage.evaluate(() => {
      const articles = Array.from(document.querySelectorAll('article'));
      return articles.filter((el) => getComputedStyle(el).opacity === '0').length;
    });
    const noJsTextLen = await noJsPage.evaluate(() => document.body.innerText.trim().length);
    await noJsCtx.close();

    // 4. Accessibility & 200% Zoom Reflow Check (WCAG 2.2 AA)
    const a11yCtx = await browser.newContext({
      viewport: { width: 720, height: 900 }, // 1440px at 200% browser zoom
      deviceScaleFactor: 2,
    });
    const a11yPage = await a11yCtx.newPage();
    a11yPage.on('pageerror', (err) => pageErrors.push(`a11y: ${err.message}`));

    await a11yPage.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });
    await a11yPage.click('[data-a11y-menu] > summary');
    await a11yPage.click('[data-text-size-btn="xlarge"]');
    await a11yPage.click('[data-contrast-toggle]');
    await a11yPage.click('[data-plain-toggle]');
    await a11yPage.click('[data-a11y-menu] > summary');

    const a11yState = await a11yPage.evaluate(() => ({
      textSize: document.documentElement.dataset.textSize,
      contrast: document.documentElement.dataset.contrast,
      reading: document.documentElement.dataset.reading,
      overflowAt200Zoom: document.documentElement.scrollWidth > window.innerWidth,
      statusText: document.querySelector('[data-a11y-status]')?.textContent || '',
    }));

    // Check /accessibility/ and /text/ pages render cleanly without overflow
    await a11yPage.goto(`${baseUrl}/accessibility/`, { waitUntil: 'networkidle' });
    const a11yPageOverflow = await a11yPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );

    await a11yPage.goto(`${baseUrl}/text/`, { waitUntil: 'domcontentloaded' });
    const textPageOverflow = await a11yPage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    await a11yCtx.close();

    console.log('[screenshots] Saved desktop, tablet & phone screenshots in preview/');
    console.log(`[screenshots] Desktop horizontal overflow: ${desktopOverflow}, /weather/: ${weatherDesktopOverflow}`);
    console.log(`[screenshots] Tablet horizontal overflow: ${tabletOverflow}`);
    console.log(`[screenshots] Phone horizontal overflow: ${phoneOverflow}, /weather/: ${weatherPhoneOverflow}`);
    console.log(`[screenshots] Small phone (360px) overflow routes (${mobileAuditRoutes.length} checked): ${smallPhoneOverflows.length ? smallPhoneOverflows.join(', ') : 'none'}`);
    console.log(`[screenshots] Front Weather interactive state: ${JSON.stringify(frontWxState)}`);
    console.log(`[screenshots] Daily Audio Dropdown state: ${JSON.stringify(audioDropdownState)}`);
    console.log(`[screenshots] Mandala Language Persistence state: ${JSON.stringify(langPersistState)}`);
    console.log(`[screenshots] 200% zoom + A++ + High Contrast overflow: ${a11yState.overflowAt200Zoom}`);
    console.log(`[screenshots] /accessibility/ 200% zoom overflow: ${a11yPageOverflow}, /text/ overflow: ${textPageOverflow}`);
    console.log(`[screenshots] A11y controls state: textSize=${a11yState.textSize}, contrast=${a11yState.contrast}, reading=${a11yState.reading}`);
    console.log(`[screenshots] No-JS hidden articles: ${noJsHiddenCount}, visible text chars: ${noJsTextLen}`);
    console.log(`[screenshots] Console errors: ${consoleErrors.length}, page errors: ${pageErrors.length}`);

    if (
      desktopOverflow ||
      weatherDesktopOverflow ||
      tabletOverflow ||
      phoneOverflow ||
      weatherPhoneOverflow ||
      smallPhoneOverflows.length > 0 ||
      a11yState.overflowAt200Zoom ||
      a11yPageOverflow ||
      textPageOverflow
    ) {
      throw new Error(`Horizontal overflow detected in rendered layout (360px: ${smallPhoneOverflows.join(', ') || 'none'}).`);
    }
    if (frontWxState.unit !== 'C' || !frontWxState.globalVisible || !frontWxState.localHidden) {
      throw new Error(`Weather interactive controls failed: ${JSON.stringify(frontWxState)}`);
    }
    if (audioDropdownState.selected !== 'es' || !audioDropdownState.esVisible || !audioDropdownState.enHidden) {
      throw new Error(`Daily audio dropdown failed: ${JSON.stringify(audioDropdownState)}`);
    }
    if (
      langPersistState.localEsLang !== 'es' ||
      !langPersistState.persistedWeatherIsEs ||
      !langPersistState.persistedNewsletterIsEs ||
      langPersistState.restoredEnLang !== 'en'
    ) {
      throw new Error(`Mandala language persistence failed: ${JSON.stringify(langPersistState)}`);
    }
    if (a11yState.textSize !== 'xlarge' || a11yState.contrast !== 'high' || a11yState.reading !== 'plain') {
      throw new Error(`Accessibility toggles did not apply expected state: ${JSON.stringify(a11yState)}`);
    }
    if (noJsHiddenCount > 0 || noJsTextLen < 500) {
      throw new Error('Content failed no-JS visibility verification.');
    }
    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(`Browser errors detected: ${[...consoleErrors, ...pageErrors].join('; ')}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error('[screenshots] Failed:', err);
  process.exit(1);
});
