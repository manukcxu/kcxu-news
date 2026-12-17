// Editorial sign-off. Nothing is rendered or published without a pass from both reviewers
// for exactly the current story file, storyboard and translations. Any edit voids the pass.
// Usage: node scripts/review.mjs pass standards|fairness "what you checked"
//        node scripts/review.mjs fail standards|fairness "what is wrong"
//        node scripts/review.mjs check
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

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

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [verdict, desk, notes] = process.argv.slice(2);
  if (verdict === 'check') {
    const errors = await reviewErrors();
    console.log(errors.length ? 'Not approved:\n- ' + errors.join('\n- ') : 'Approved by both desks.');
    process.exitCode = errors.length ? 1 : 0;
  } else if (['pass', 'fail'].includes(verdict) && DESKS.includes(desk) && notes) {
    await writeFile(new URL(`slides/review-${desk}.json`, root), JSON.stringify({ desk, verdict, notes, sha256: await contentHash(), at: new Date().toISOString() }, null, 2));
    console.log(`${desk}: ${verdict} recorded`);
  } else {
    console.error('Usage: review.mjs pass|fail standards|fairness "notes"  |  review.mjs check');
    process.exitCode = 2;
  }
}
