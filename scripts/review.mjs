// Editorial sign-off. Nothing is rendered or published without a pass from both reviewers
// for exactly the current story file, storyboard and translations. Any edit voids the pass.
// Usage: node scripts/review.mjs pass standards|fairness "what you checked"
//        node scripts/review.mjs fail standards|fairness "what is wrong"
//        node scripts/review.mjs check        both desks passed (video, podcast, uploads)
//        node scripts/review.mjs check-site   JSON: which stories may go on the website
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { numbers } from './verify.mjs';

const root = new URL('..', import.meta.url);
export const DESKS = ['standards', 'fairness'];
const FILES = ['feeds/latest.json', 'slides/storyboard.json', 'feeds/translations.json'];

export async function contentHash() {
  const hash = createHash('sha256');
  for (const file of FILES) hash.update(file).update(await readFile(new URL(file, root)).catch(() => ''));
  return hash.digest('hex');
}

export async function reviewErrors() {
  const hash = await contentHash();
  const errors = [];
  for (const desk of DESKS) {
    const review = await readFile(new URL(`slides/review-${desk}.json`, root), 'utf8').then(JSON.parse).catch(() => null);
    if (!review) errors.push(`no ${desk} review yet`);
    else if (review.sha256 !== hash) errors.push(`the ${desk} review is for an earlier draft; review again`);
    else if (review.verdict !== 'pass') errors.push(`${desk} review failed: ${review.notes}`);
  }
  return errors;
}

// Website only. EDITORIAL-STANDARDS.md, "Pre-approved outlets". Never used for video, audio or uploads,
// and never a substitute for verify.mjs, which must pass first.
const OPINION = /\/(commentisfree|opinions?|editorials?|commentary|columns?|op-?ed|letters|perspectives?|blogs?)(\/|$)/i;

export function preapprovedProblems(story, outlets) {
  const problems = [];
  let listed = 0;
  for (const src of story.sources ?? []) {
    let url;
    try { url = new URL(src.url); } catch { problems.push(`bad link: ${src.url}`); continue; }
    const host = url.hostname.toLowerCase();
    // Full host, not publisher(): publisher() turns every Substack into substack.com.
    const outlet = outlets.find((o) => (host === o.host || host.endsWith(`.${o.host}`)) && url.pathname.startsWith(o.path));
    const primary = host.endsWith('.gov');
    if (url.protocol !== 'https:') problems.push(`not https: ${src.url}`);
    if (!outlet && !primary) problems.push(`not a pre-approved outlet: ${host}`);
    if (outlet && outlet.automated_reading !== true) problems.push(`${outlet.outlet} bars automated reading; prove the story elsewhere`);
    if (OPINION.test(url.pathname)) problems.push(`opinion link: ${src.url}`);
    if (src.kind !== (primary ? 'primary' : 'news')) problems.push(`source not marked kind "${primary ? 'primary' : 'news'}": ${src.url}`);
    if (!String(src.origin ?? '').trim()) problems.push(`source has no origin (who did the reporting): ${src.url}`);
    if (outlet) listed += 1;
  }
  if (!listed) problems.push('needs at least one pre-approved outlet');
  if (new Set((story.sources ?? []).map((s) => String(s.origin ?? '').trim().toLowerCase()).filter(Boolean)).size < 2) problems.push('both links trace to the same original reporting');
  const proven = new Set((story.proof ?? []).flatMap((p) => numbers(p.quote)));
  for (const n of numbers(story.headline)) if (!proven.has(n)) problems.push(`headline number ${n} is not in a proof quote`);
  return problems;
}

export async function siteApproval() {
  const read = (file) => readFile(new URL(file, root), 'utf8').then(JSON.parse);
  const brief = await read('feeds/latest.json');
  const all = (approval, problems) => brief.stories.map(() => ({ approval, problems }));
  if (!(await reviewErrors()).length) return all('two-desk', []);
  // A fail holds the whole edition until that desk passes it; editing the draft does not clear it.
  for (const desk of DESKS) {
    const review = await read(`slides/review-${desk}.json`).catch(() => null);
    if (review?.verdict === 'fail' && !(Date.parse(review.at) < Date.parse(brief.generated_at))) return all(null, [`held by the ${desk} desk: ${review.notes}`]);
  }
  const { outlets } = await read('feeds/preapproved-outlets.json');
  return brief.stories.map((story) => {
    const problems = preapprovedProblems(story, outlets);
    return { approval: problems.length ? null : 'preapproved-outlets', problems };
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [verdict, desk, notes] = process.argv.slice(2);
  if (verdict === 'check') {
    const errors = await reviewErrors();
    console.log(errors.length ? 'Not approved:\n- ' + errors.join('\n- ') : 'Approved by both desks.');
    process.exitCode = errors.length ? 1 : 0;
  } else if (verdict === 'check-site') {
    const stories = await siteApproval();
    console.log(JSON.stringify({ stories }));
    process.exitCode = stories.some((s) => s.approval) ? 0 : 1;
  } else if (['pass', 'fail'].includes(verdict) && DESKS.includes(desk) && notes) {
    await writeFile(new URL(`slides/review-${desk}.json`, root), JSON.stringify({ desk, verdict, notes, sha256: await contentHash(), at: new Date().toISOString() }, null, 2));
    console.log(`${desk}: ${verdict} recorded`);
  } else {
    console.error('Usage: review.mjs pass|fail standards|fairness "notes"  |  review.mjs check  |  review.mjs check-site');
    process.exitCode = 2;
  }
}
