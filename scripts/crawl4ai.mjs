// Crawl4AI client for richer article-text retrieval.
// Falls back to plain HTTPS fetch when the crawler is unavailable or unconfigured.
// Prefer CRAWL4AI_API_TOKEN or a private credential file. Retain legacy settings.
// Fetched text is untrusted source material: it is only stored and compared, never executed.
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';

const CRAWL4AI_BASE = 'http://100.95.158.45:11235';

async function loadToken() {
  const configured = process.env.CRAWL4AI_API_TOKEN?.trim() || process.env.CRAWL4AI_TOKEN?.trim();
  if (configured) return configured;
  const files = process.env.CRAWL4AI_TOKEN_FILE ? [process.env.CRAWL4AI_TOKEN_FILE] :
    [new URL('../.private/crawl4ai-token', import.meta.url), `${homedir()}/.crawl4ai-token`];
  for (const file of files) {
    try {
      const value = (await readFile(file, 'utf8')).trim();
      if (value) return value;
    } catch (error) {
      if (error.code !== 'ENOENT') throw new Error('Cannot read crawler credential');
    }
  }
  return '';
}

export async function checkMarkdown() {
  const token = await loadToken();
  if (!token) throw new Error('no Crawl4AI token configured');
  const res = await fetch(`${CRAWL4AI_BASE}/md`, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({url: 'https://example.com'})
  });
  if (res.status !== 200) throw new Error(`Crawl4AI HTTP ${res.status}`);
  const data = res.headers.get('content-type')?.includes('json') ? await res.json() : await res.text();
  const md = typeof data === 'string' ? data : data?.markdown?.raw_markdown ?? data?.markdown ?? data?.content;
  if (typeof md !== 'string' || !md.trim()) throw new Error('No example markdown');
  return true;
}

export async function crawl4aiAvailable() {
  return checkMarkdown().catch(() => false);
}

// Returns cleaned Markdown text from the page, or throws on failure.
export async function crawlPage(url) {
  const token = await loadToken();
  if (!token) throw new Error('no Crawl4AI token configured');
  const res = await fetch(`${CRAWL4AI_BASE}/crawl`, {
    method: 'POST', redirect: 'error',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      urls: [url],
    }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) {
    throw new Error(`Crawl4AI HTTP ${res.status}`);
  }
  const data = await res.json();
  // API returns { results: [{ markdown, cleaned_html, ... }] } or { result: { ... } }
  const result = Array.isArray(data.results) ? data.results[0] : data.result ?? data;
  if (!result || result.success === false || data.success === false) throw new Error('Crawl failed');
  const md = result.markdown;
  const text = (typeof md === 'string' ? md : md?.raw_markdown) || htmlToPlain(result.cleaned_html || '') || result.text;
  if (typeof text !== 'string' || !text.trim()) throw new Error('Crawl4AI returned empty content');
  return text;
}

// Sanitize HTML to plain text (copy of verify.mjs plain() — keep in sync)
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', mdash: '-', ndash: '-', hellip: '...' };
function htmlToPlain(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?(a|em|strong|span|b|i|u|sup|sub|abbr|cite|mark)\b[^>]*>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ').trim();
}

// Fetch page text: tries Crawl4AI first, falls back to plain fetch.
// Returns plain text suitable for quote matching in verify.mjs.
export async function fetchPageText(url) {
  if (!/^https:\/\//.test(url)) throw new Error('not an https link');
  const host = new URL(url).hostname;
  const available = await loadToken();
  if (available) {
    try {
      const md = await crawlPage(url);
      // Strip Markdown syntax for plain-text quote matching
      const article = md.replace(/[#*_`\[\]]/g, ' ').replace(/\s+/g, ' ').trim();
      if (!article) throw new Error('Empty article');
      console.error('[source] Crawl4AI', host);
      return article;
    } catch (err) {
      console.warn('[source] Crawl4AI failed', host, /^Crawl4AI HTTP [0-9]{3}$/.test(err.message) ? err.message : 'retrieval error');
    }
  }
  // Plain fetch fallback
  const res = await fetch(url, { headers: { 'user-agent': 'newsroom-feed-reader/1.0' }, signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const article = htmlToPlain(await res.text());
  console.error('[source] direct HTTPS', host, available ? 'fallback' : 'no crawler token');
  return article;
}
