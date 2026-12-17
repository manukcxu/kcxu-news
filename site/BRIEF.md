# Kcxu.news: build brief

News site for KCXU 92.7 FM. Domain: kcxu.news (do NOT deploy, do not touch DNS).
Build it in this folder (/home/ubuntu/kcxu-newsroom/site) with Astro. Never read or change /home/ubuntu/trueprice-club.

## Owner's request
"create an Astro site utilizing Gemini neon and antigravity from the best journalistic digital media. Making it user friendly and new design based on previous structure of trueprice.club" plus three YouTube videos:
- Jack Roberts, "I Let Antigravity Build My Website… Holy Sh*t" https://www.youtube.com/watch?v=ME4MPQGxluU
- Ruben Stom, "Watch Me Build an Animated Website with Claude Opus 5.5" https://www.youtube.com/watch?v=q5isSZ1fyTY
- Ruben Stom, "Build These Insane Websites with AI" https://www.youtube.com/watch?v=nPVv0aRp0Y4
No transcript was retrievable. If you can watch or read them, do, and note what you took. If not, do not claim you did. From their titles and similar write-ups: a strong animated, scroll-driven front page, planned design first, then build and refine.

## Structure carried over from trueprice.club (rebuilt fresh, nothing copied)
- Astro static site; content lives in JSON under src/data/ and pages render from it.
- One curated front page with a small fixed set of items, refreshed automatically by a script.
- public/ for assets; scripts/ for the updater and a health check; `npm run build` and `npm test` must pass.
- Tailwind is fine. Hosting will be behind Cloudflare.

## Content
- Data source: ../feeds/latest.json ({"generated_at","stories":[{"tier","headline","facts":[],"corroborated","sources":[{"outlet","published","url"}]}]}). Write scripts/update-stories.mjs that turns it into src/data/stories.json. It must refuse opinion URLs and stories without facts or sources.
- Four sections: Local (San Jose / Santa Clara County and Mendocino), Regional (California), National, Global.
- Daily video briefing player: ../output/kcxu-news-YYYY-MM-DD.mp4 with .srt captions. Show it only when the file exists.
- Every story: our own short summary from the facts, outlet name and date, link to the original. A visible "single source" label when corroborated is false. Never copy article text or other outlets' photos or logos.
- Pages: front page, one per section, one per story, About (how stories are gathered; AI-assisted, AI narration), Corrections.
- Do not invent contacts, staff, addresses, licences or claims about the station. Mark anything the owner must supply.

## Design
Original design for this site, taking good practice from respected digital newsrooms (clear hierarchy, readable type, timestamps, source transparency, fast pages) without copying any one of them. Mobile first, accessible contrast, keyboard friendly, respects reduced motion, works without JavaScript for reading. Motion supports the news and never hides it.

## Deliver
The built site, screenshots of the front page at desktop and phone width in preview/, and a short DESIGN.md. Report what you verified and what you did not.

## Five news categories (owner, 16 Dec; replaces the four sections above)

Local (San Jose / Santa Clara County and Mendocino), Regional (San Francisco Bay Area and Northern California), State (California), National, Global. `tier` in latest.json uses these names. A category with no story today says so.

## Sources first, proof required (owner, 16 Dec; overrides anything above that conflicts)

"Link of sources is primary and backed by journalistic guidelines and proof of stories at 100 percent."

- On every story card and story page the source links come first: above the summary, clickable, naming each outlet and date.
- Story pages list each fact with its proof quote (short, attributed) and link, from `proof` in latest.json: [{"fact": index, "url", "quote"}].
- scripts/update-stories.mjs runs `node ../scripts/verify.mjs` and `node ../scripts/review.mjs check` first and refuses the whole update if either fails. Do not run `review.mjs pass` yourself. No "single source" stories any more: they do not appear.
- Add a `/standards` page built from ../EDITORIAL-STANDARDS.md and link it from every page.
- Five categories everywhere, including TIERS in your scripts. An empty category says no story met the proof rule today. Sample stories never appear in a build.

## Added requirements (owner, 16 Dec)

1. **Five languages, as kcxu.live offers:** English, Español, Tiếng Việt, 中文, Tagalog, with a visible switcher (EN ES VI 中文 TL), a separate URL per language, correct `lang` and `hreflang`. Translate the site's own text. Story translations come from `../feeds/translations.json` when present: `{"generated_at", "stories":[{"source_url", "es":{"headline","summary"}, "vi":{...}, "zh":{...}, "tl":{...}}]}`, matched on the story's first source URL. If a translation is missing, show English and say so. Label translated pages "machine translation; the English is the original".
2. **Podcast:** a `/podcast` page with an audio player and a valid podcast RSS feed (`/podcast.xml`) built from `../output/kcxu-news-YYYY-MM-DD.mp3` files that exist. Title "KCXU 92.7 FM News". Say the narration is AI-generated. Include original square cover art (3000x3000).
3. **Links page** (`/links`) and short addresses in `public/_redirects`:
   - `/listen` -> https://kcxu.live/ (live stream)
   - `/call` -> a page with tel:+14085061772
   - `/issues` -> https://live-line-radio.base44.app/community-pulse
   - `/schedule` -> https://live-line-radio.base44.app/schedule
   - `/events` -> https://live-line-radio.base44.app/event-posts
   - Facebook https://www.facebook.com/profile.php?id=100063510369168 , Instagram https://www.instagram.com/kcxu92.7fm/ , X https://x.com/kcxumanu , email dj@kcxu.live
   - Show times (from kcxu.live): Monday and Friday, 9:00-9:30 AM and 5:00-5:30 PM Pacific.
   - `/youtube`: the channel does not exist yet. Keep its address in one data file and hide the link until it is set.
   Put Listen live and Call in where a phone visitor reaches them in one tap.

## Live radio and sharing (owner, 16 Dec)

Owner: incorporate the news reports into kcxu.live and kcxu.fm, reach consumers worldwide by language, and carry the Radio.co live broadcast.

1. **Live radio:** a "Listen live" player on every page using the station's Radio.co player `https://embed.radio.co/player/s5af3914a4.html`, and a now-playing line from `https://public.radio.co/stations/s5af3914a4/status` (fields status, source.type, current_track.title; text only, never as HTML; hide if the request fails). No autoplay.
2. **Feeds, one per language:** `/feed.xml`, `/es/feed.xml`, `/vi/feed.xml`, `/zh/feed.xml`, `/tl/feed.xml`, plus `/news.json`. Each item carries its source links first. Only approved stories.
3. **News box for other sites:** `/embed/news` and `/{lang}/embed/news`, a small self-contained page listing today's approved headlines with source links, linking back to kcxu.news (links open in the top window). Allow framing of the embed pages only by kcxu.news, kcxu.fm, kcxu.live and live-line-radio.base44.app (public/_headers, Content-Security-Policy frame-ancestors).
4. Sitemap and a news sitemap.

## One network (owner, 16 Dec)

Owner: "These websites must be interfaced together for cohesiveness to the various media channels."

- Roles: kcxu.fm = station home, kcxu.live = listen and community, kcxu.news = news. This site is the hub the others read from.
- One data file (src/data/station.json) holds every site and channel address. Menus, /links, feeds and the embeds are all built from it. A channel with no address yet (YouTube, podcast apps) stays hidden.
- A shared network menu on every page here: Listen live, News, Station, then YouTube, Podcast, Facebook, Instagram, X.
- `/embed/bar` and `/{lang}/embed/bar`: the same menu as a small self-contained strip for kcxu.fm and kcxu.live (links open in the top window, same frame-ancestors rule as the news box).
- Same station name, "92.7 FM", colours and logo treatment in the menu, news box, video and podcast art.

## Access for everyone (owner, 16 Dec)

Owner: "All ways people communicate including handy cap other than top demographic translations."
- Meet WCAG 2.2 AA: screen readers (and so braille displays), full keyboard use, visible focus, alt text, contrast, reduced motion.
- Deaf and hard of hearing: captions track on every video, full text transcript for video and podcast.
- Low vision: text size and high-contrast buttons; works at 200% zoom.
- Reading or learning difficulties: "Plain language" view from `plain` in ../feeds/translations.json when present.
- Low bandwidth: a text-only page `/text`.
- An `/accessibility` page saying what is supported, what is not yet (sign language), and how to ask for help (dj@kcxu.live).
