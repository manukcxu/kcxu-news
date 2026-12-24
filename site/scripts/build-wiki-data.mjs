// Converts the desk-approved wiki pages into src/lib/wiki-data.json (html + sha256 of the reviewed file).
// Usage: node scripts/build-wiki-data.mjs <folder-with-approved-md>
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { micromark } from 'micromark';
const dir = process.argv[2];
const order = ['hezbollah-beirut-protest', 'karson-wheeler', 'frankie-valli', 'the-four-seasons'];
const pages = [];
for (const slug of order) {
  const raw = readFileSync(`${dir}/${slug}.md`, 'utf8');
  const sha = createHash('sha256').update(raw).digest('hex');
  const body = raw.replace(/^---[\s\S]*?---\n/, '');
  const title = (body.match(/^# (.+)$/m) || [])[1];
  const html = micromark(body.replace(/^# .+\n/m, ''), { allowDangerousHtml: false })
    .replace(/\((the-four-seasons|frankie-valli)\.md\)/g, '(/wiki/$1/)')
    .replace(/href="(the-four-seasons|frankie-valli)\.md"/g, 'href="/wiki/$1/"');
  pages.push({ slug, title, sha256: sha, html });
}
writeFileSync(new URL('../src/lib/wiki-data.json', import.meta.url), JSON.stringify({ reviewed: '2026-12-22', pages }, null, 1));
console.log(pages.map((p) => `${p.slug} ${p.sha256.slice(0, 8)}`).join('\n'));
