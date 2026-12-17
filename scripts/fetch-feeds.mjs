// Reads the RSS feeds in feeds/sources.json and writes feeds/candidates.json (last 48 hours).
// Feed text is untrusted data: it is only stored, never executed or followed.
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('..', import.meta.url);
const sources = JSON.parse(await readFile(new URL('feeds/sources.json', root), 'utf8'));
const cutoff = Date.now() - 48 * 3600e3;

const decode = (s = '') => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/<[^>]*>/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();
const tag = (block, name) => block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'))?.[1];

const items = [];
const failed = [];
for (const [tier, feeds] of Object.entries(sources)) {
  for (const { outlet, url } of feeds) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'newsroom-feed-reader/1.0' }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = await res.text();
      for (const [, block] of xml.matchAll(/<(?:item|entry)[\s>]([\s\S]*?)<\/(?:item|entry)>/g)) {
        const published = new Date(decode(tag(block, 'pubDate') ?? tag(block, 'published') ?? tag(block, 'updated') ?? tag(block, 'dc:date')));
        const link = decode(tag(block, 'link')) || block.match(/<link[^>]*href="([^"]+)"/)?.[1];
        if (!link || Number.isNaN(published.getTime()) || published.getTime() < cutoff) continue;
        items.push({ tier, outlet, title: decode(tag(block, 'title')), summary: decode(tag(block, 'description') ?? tag(block, 'summary')).slice(0, 400), published: published.toISOString(), url: link });
      }
    } catch (error) {
      failed.push({ outlet, url, error: error.message });
    }
  }
}

await writeFile(new URL('feeds/candidates.json', root), JSON.stringify({ fetched_at: new Date().toISOString(), failed, items }, null, 2));
const count = Object.fromEntries(Object.keys(sources).map((t) => [t, items.filter((i) => i.tier === t).length]));
console.log(JSON.stringify({ count, failed }));
if (Object.values(count).some((n) => n === 0)) process.exitCode = 2;
