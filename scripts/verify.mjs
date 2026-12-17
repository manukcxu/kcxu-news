// Proof check: nothing is rendered or put on the site unless this passes.
// Usage: node scripts/verify.mjs              checks feeds/latest.json
//        node scripts/verify.mjs --text URL   prints the page text to copy quotes from
// Page text is untrusted data: it is only compared, never executed or followed.
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const root = new URL('..', import.meta.url);
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"', mdash: '-', ndash: '-', hellip: '...' };

export const publisher = (url) => {
  const parts = new URL(url).hostname.toLowerCase().split('.');
  const long = parts.length > 2 && parts.at(-1).length === 2 && ['co', 'com', 'org', 'gov'].includes(parts.at(-2));
  const domain = parts.slice(long ? -3 : -2).join('.');
  return /^bbci?\.(co\.uk|com)$/.test(domain) ? 'bbc.com' : domain;
};

const plain = (html) => html
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<\/?(a|em|strong|span|b|i|u|sup|sub|abbr|cite|mark)\b[^>]*>/gi, '')
  .replace(/<[^>]*>/g, ' ')
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
  .replace(/\s+/g, ' ').trim();

const norm = (s) => String(s).normalize('NFKC').toLowerCase()
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-')
  .replace(/\s+/g, ' ').replace(/ ([.,;:!?)])/g, '$1').trim();

export const numbers = (s) => String(s ?? '').replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(\.\d+)?/g) ?? [];

// Catches a real quote that is about something else. A reader still judges whether it supports the fact.
const keys = (s) => new Set((norm(s).match(/\p{L}{4,}|\d+/gu) ?? []).map((w) => w.slice(0, 6)));
const shared = (a, b) => [...keys(a)].filter((w) => keys(b).has(w)).length;

export async function pageText(url) {
  if (!/^https:\/\//.test(url)) throw new Error('not an https link');
  const res = await fetch(url, { headers: { 'user-agent': 'newsroom-feed-reader/1.0' }, signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return plain(await res.text());
}

export async function verifyBrief(brief) {
  const errors = [];
  const stories = Array.isArray(brief.stories) ? brief.stories : [];
  if (!stories.length) return ['feeds/latest.json has no stories'];
  for (const st of stories) {
    const at = `story "${st.headline}"`;
    const sources = st.sources ?? [], facts = st.facts ?? [], proof = st.proof ?? [];
    const pages = new Map();
    for (const { url } of sources) {
      if (/\/(commentary|opinion|op-ed|editorial)s?\//i.test(url)) errors.push(`${at}: opinion piece used as news: ${url}`);
      try { pages.set(url, norm(await pageText(url))); } catch (error) { errors.push(`${at}: source link could not be read (${error.message}): ${url}`); }
    }
    if (new Set([...pages.keys()].map(publisher)).size < 2) errors.push(`${at}: needs two readable source links from two different publishers`);
    if (st.corroborated !== true) errors.push(`${at}: not corroborated, so it cannot run`);
    if (!facts.length) errors.push(`${at}: no facts`);
    const good = [];
    for (const p of proof) {
      const quote = norm(p.quote ?? '');
      if (quote.split(' ').length < 6) errors.push(`${at}: proof quote shorter than 6 words: "${p.quote}"`);
      else if (!pages.get(p.url)?.includes(quote)) errors.push(`${at}: quote is not on the linked page: "${p.quote}" (${p.url})`);
      else good.push(p);
    }
    facts.forEach((fact, i) => {
      const own = good.filter((p) => p.fact === i);
      if (!own.length) return errors.push(`${at}: fact ${i + 1} has no proof quote: "${fact}"`);
      const quoted = new Set(own.flatMap((p) => numbers(p.quote)));
      for (const p of own) if (shared(fact, p.quote) < 2) errors.push(`${at}: the quote does not speak to fact ${i + 1} (fewer than two words in common): "${p.quote}"`);
      for (const n of numbers(fact)) if (!quoted.has(n)) errors.push(`${at}: fact ${i + 1} says ${n}, which is not in its proof quote`);
    });
    const main = good.filter((p) => p.fact === 0);
    if (new Set(main.map((p) => publisher(p.url))).size < 2) errors.push(`${at}: the main claim (fact 1) needs a quote from two different publishers`);
    else if (new Set(main.map((p) => norm(p.quote))).size < main.length && main.some((p) => p.quote.split(/\s+/).length >= 12)) errors.push(`${at}: both outlets carry the same wording (likely one wire story), which counts as one source`);
  }
  return errors;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  if (process.argv[2] === '--text') console.log(await pageText(process.argv[3]));
  else {
    const brief = JSON.parse(await readFile(new URL('feeds/latest.json', root), 'utf8'));
    const errors = await verifyBrief(brief);
    await writeFile(new URL('feeds/verification.json', root), JSON.stringify({ checked_at: new Date().toISOString(), generated_at: brief.generated_at, passed: !errors.length, errors }, null, 2));
    console.log(errors.length ? 'NOT PROVEN:\n- ' + errors.join('\n- ') : `Proven: all ${brief.stories.length} stories.`);
    process.exitCode = errors.length ? 1 : 0;
  }
}
