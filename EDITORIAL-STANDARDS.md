# KCXU 92.7 FM News: editorial standards

## Mission

KCXU 92.7 FM exists to serve every person who depends on this newsroom for truthful, accountable
reporting. Truth and accountability are the utmost priority — not speed, reach or appearance.

We believe an informed public makes better decisions, and better decisions build a stronger
democracy. Every story we produce is an act of public service: we report what is proven, name who
is responsible, and give our community the facts they need to participate fully in civic life.
Educating the public is not a byproduct of what we do — it is the reason we do it.

These standards are never finished. We continually improve our pursuit of truth — adding better
sources, tightening proof, correcting what we got wrong, and raising the bar. A newsroom that
stops improving stops serving its community.

These standards follow the four principles of the Society of Professional Journalists' Code of
Ethics (https://www.spj.org/spj-code-of-ethics/): seek truth and report it; minimize harm; act
independently; be accountable and transparent.

## Why

An educated person makes better decisions on factual information. Unbiased, factual reporting comes
before speed, reach and looks. These rules cover every kind of media we make: video, website,
podcast, social posts, email and translations.

## Unbiased reporting

- Plain, neutral words. No loaded labels, slanted verbs ("slammed", "admitted") or emotive adjectives.
- Where people disagree, give each significant side fairly. If a side did not respond, or the sources
  give only one side, say so.
- Keep fact, claim and forecast apart, and say who made each claim.
- Headlines and pictures say no more than the story does.
- The same words and the same doubt for every party, candidate, group, company and country.
- No endorsements and no opinion. Watch the day's mix of stories for a tilt.

## Sources come first

- Every story shows its source links before anything else: on the website, in the video
  description and in the daily source list. The video names each outlet on screen.
- A reader can open the original reporting and check us.

## Proof before publication

1. Two independent publishers for every story, each with a working link. An official primary
   record (agenda, press release, court filing, bill text) counts as one.
2. Two outlets carrying the same wire story count as one source.
3. Every fact carries an exact quote from a linked page. The main claim carries quotes from two
   publishers. Numbers must match the quoted words.
4. A story that fails any of these does not run. An empty category is better than an unproven one.
5. `scripts/verify.mjs` re-reads every link and quote before a video is made.

## Fairness and care

- News reporting only; no opinion or commentary presented as news.
- Allegations and charges are not convictions: say who alleges what, and that a person charged is
  presumed innocent unless convicted.
- Attribute claims and figures to whoever made them.
- Minimize harm: take care with victims, children and private people.
- Our own words. No copied articles, photos or logos.

## Source diversity and independent media

- Wire Scout actively includes independent, community, non-profit and public-interest outlets
  alongside national wire services. No single outlet type dominates the feed.
- When only one mass-media outlet has a story, Wire Scout looks for independent corroboration
  before the story qualifies. A major-wire story backed only by other major-wire re-runs counts
  as one source, not two.
- Outlets with known editorial ownership conflicts on the story at hand are listed but their
  stories require a second source from an unaffiliated outlet.

## Constitutional and civil-liberties coverage

- Stories involving constitutional rights, civil liberties, government authority, or judicial
  rulings on constitutionality are reported with the same two-source proof standard. The primary
  legal document (court filing, ruling text, statute, bill text) counts as one source.
- The reporting names the specific right, amendment or statutory provision at issue. It does not
  editorialize on whether a ruling is correct — it states what a court or agency decided and
  what parties said.
- Coverage is not limited to decisions by mainstream legal authorities; independent legal
  observers and community advocates are sourced when they provide factual, attributable statements.

## Independence

- No story is paid for, sponsored or traded. Sponsorship, if ever accepted, is labelled.

## Transparency and corrections

- Narration is AI-generated, and translations are machine translations; both are labelled.
- Corrections: dj@kcxu.live. A correction says what was wrong and what is right.

## Two desks sign off

The Standards Editor (proof and policy) and the Fairness Editor (bias and balance) each review the
same draft, separately from the people who wrote it. Both must pass before anything is made. Any
change to the draft voids their pass. The one exception is a website story from pre-approved
outlets, below.

## Pre-approved outlets

By direction of KCXU (December 21, 2026), a website story from pre-approved outlets does not wait for
the two desks. It still needs everything in "Proof before publication": two independent sources, exact
quotes and a passing check by `scripts/verify.mjs`.

- Named by KCXU: The New York Times, The Wall Street Journal, The Guardian and Legal AF.
- Added by the Standards Editor as outlets of the same kind, because each publishes its ethics or
  editorial standards: NPR, PBS News, KQED, CalMatters, LAist and San José Spotlight.
- The working list is `feeds/preapproved-outlets.json`. The Standards Editor keeps it.

A story qualifies only when all of these are true:

- Every source is a pre-approved outlet or an official government or court record, and at least one is
  a pre-approved outlet.
- Every source is marked as news or as an official record. Opinion, editorials and commentary never
  qualify, whoever publishes them.
- The sources trace to two different original reports. One outlet carrying another's story counts once.
- Every number in the headline is in a proof quote.
- Neither desk has put the edition on hold.

Other rules for these stories:

- Pre-approval is trust in an outlet, not proof of a story. Attribution, fairness, presumption of
  innocence and care for private people apply in full.
- Legal AF describes its work as news with commentary. We use what it reports as fact: a filing, a
  ruling, a date, a direct quote. We do not use its opinions, predictions or headline wording, and we
  link the court record whenever one is open to read.
- We never pay for access, get around a paywall, or copy from a site that bars automated reading. The
  New York Times, The Wall Street Journal and The Guardian bar it, so their reporting can point us to
  a story, but the proof must come from sources we may read.
- The website labels each story with how it was cleared: two-desk review or pre-approved outlets.
- Both desks still read these stories when they review that day's edition. Problems are corrected
  under "Transparency and corrections".
- Video, audio, social posts and email still need both desks.

## Human sign-off

The automatic check proves that each quote is on the linked page today. It cannot prove that the
outlet was right, or that a summary is fair. A person at KCXU reads the links and watches the video
before anything is published or uploaded.

- Restored by direction of KCXU (December 23, 2026). The pipeline runs automatically up to finished
  files in `output/`; publishing, uploading, posting or emailing always waits for that person's own
  go-ahead.
- This covers every format, including website stories cleared as pre-approved outlets. A desk pass,
  a script check or a bot's message is never that go-ahead.

