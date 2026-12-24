# Kcxu.news — Design & Engineering Specification

## 1. Purpose, Editorial Identity & One Network
**Kcxu.news** is the sources-first digital newsroom hub for **KCXU 92.7 FM**, working as one cohesive network alongside **kcxu.fm** (station home) and **kcxu.live** (live listen and community).

Our design philosophy is **"Sources First, Broadsheet Meets Broadcast Frequency"**:
- **Primary sources above everything:** On every story card and story page, clickable links to the original reporting publishers (naming each outlet and publication date) appear above our summary.
- **100% proof before publication:** No single-source stories appear. Every fact is backed by a direct, attributed quote from a linked page, and the main claim requires quotes from two independent publishers. Both `../scripts/verify.mjs` and `../scripts/review.mjs check` must pass before stories enter the build; otherwise the site renders an honest empty state (sample stories never appear in any build).
- **Cohesive network branding:** The official KCXU 92.7 FM 3D logo (`/brand/kcxu-logo.png`, web-optimized variants `kcxu-logo-256.png`, `kcxu-logo-180.png`, `kcxu-logo-64.png`), slogan (`Diverse · Community · Voices`), `KCXU 92.7 FM` badge, Newsreader/IBM Plex typography, and newsprint `#FAF8F4` / broadcast dark `#141413` / broadcast signal `#B8321A` palette appear consistently across the site masthead, shared network bar, footer, `/embed/bar`, `/embed/news`, and the 3000×3000 podcast artwork.
- **Single source of truth:** `src/data/station.json` stores every station and channel URL, show times, phone/email, and Radio.co player/status endpoints. Unset channels (such as YouTube or podcast directory links) stay hidden until populated there.

### Note on Reference Videos
Three YouTube design/AI-build videos were listed in `BRIEF.md` (`ME4MPQGxluU`, `q5isSZ1fyTY`, `nPVv0aRp0Y4`). No video transcripts or streams could be retrieved in this environment. We do not claim to have watched them. Following `BRIEF.md`, we used a design-first specification paired with calm scroll-driven pacing, crisp broadsheet hierarchy, and motion that never hides content.

---

## 2. Visual System (WCAG AA/AAA Contrast)
| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| Newsprint Canvas | `--color-paper` | `#FAF8F4` | Primary page background |
| Elevated Card | `--color-card` | `#FFFFFF` | Story cards, source & proof panels |
| Stone Tint | `--color-subtle` | `#F1EDE4` | Primary-source strips, proof quote callouts, utility bar |
| Primary Ink | `--color-ink` | `#141413` | Headlines, body copy, double rules |
| Secondary Ink | `--color-muted` | `#4A4843` | Datelines, metadata, captions |
| Hairline Rule | `--color-rule` | `#DCD6CA` | Borders, dividers |
| Broadcast Signal | `--color-signal` | `#B8321A` | `92.7 FM` badge, active section rule, reading progress hairline, primary CTAs |
| Verified Proof Badge | `--color-verified-ink` / `--color-verified-bg` | `#185435` / `#E6F3EC` | `100% Proven · N publishers` status |
| Translation / Notice Tint | `--color-caution-ink` / `--color-caution-bg` | `#7C4306` / `#FDF2DF` | Machine-translation banner & owner-to-supply notices |
| Broadcast Dark | `--color-broadcast` | `#141413` | Shared network bar, `/embed/bar`, video briefing band, podcast cover, site footer |

Self-hosted `@fontsource` fonts (`Newsreader`, `IBM Plex Sans`, `IBM Plex Mono`) ensure fast, private loads behind Cloudflare with zero third-party font tracking.

---

## 3. Information Architecture & Routes

### Five News Categories
1. **Local** (`/local/`) — San Jose / Santa Clara County and Mendocino
2. **Regional** (`/regional/`) — San Francisco Bay Area and Northern California
3. **State** (`/state/`) — California
4. **National** (`/national/`) — United States
5. **Global** (`/global/`) — World

### Five Languages (`EN`, `ES`, `VI`, `中文`, `TL`)
Every primary route exists in English at root (`/`) and in Spanish (`/es/`), Vietnamese (`/vi/`), Chinese (`/zh/`), and Tagalog (`/tl/`), with:
- Proper `<html lang="...">` and `<link rel="alternate" hreflang="...">` + `x-default`
- Visible `EN ES VI 中文 TL` switcher in the top bar preserving the exact page path
- Machine-translation label (`"machine translation; the English is the original"`) on non-English pages and automatic English fallback notice when a story translation is not yet available in `../feeds/translations.json`

### Core Pages, Live Radio, Feeds, Embeds & Sitemaps
- **`/standards/`** (linked from every page): Built directly at build time from `../EDITORIAL-STANDARDS.md`, highlighting the **Unbiased reporting** promise, SPJ Code of Ethics, sources-first rule, 100% proof requirements, and two-desk sign-off.
- **Live Radio on Every Page:** One-tap **Listen Live** (`https://kcxu.live/`) and **Call In** (`tel:+14085061772`), zero-JS collapsible Radio.co player (`https://embed.radio.co/player/s5af3914a4.html`, no autoplay), and progressive text-only now-playing status from `https://public.radio.co/stations/s5af3914a4/status` (hidden automatically if unreachable).
- **Unified Simple Mandala Theme & First-Screen Mandala Hero (`BaseLayout.astro`, `OrbitalCategoryWheel.astro`, `global.css`):** Every public page on `kcxu.news` shares the simplified dark obsidian-navy Mandala visual system (`#02050F` canvas, `#0C1326` calm dark surfaces, `#24304B` borders, `#F5F3EE` crisp ink, `#C7381D` / `#FF6B4A` broadcast signal accents, subtle sacred-geometry top strip on inner pages, and full WCAG 2.2 AA High Contrast override to `#FFFFFF`/`#000000`). A compact single-row header (`52px`) keeps Listen Live and Call In one tap away while tucking Reading/WCAG controls, site navigation, and the Radio.co live player into accessible popover menus. On all five homepages (`/` and `/{es,vi,zh,tl}/`), duplicate header language controls are removed and distracting video lettering is moved below the Mandala (inside `BriefingPlayer.astro`), making the sacred-geometry Mandala and its clearly labeled inner-circle 5-language selector (**English, Español, Tiếng Việt, 中文, Tagalog**) plus all five localized topic controls (`Local`, `Regional`, `State`, `National`, `Global`) the immediate first-screen focal point above the fold with zero artificial delay on phone, tablet, and desktop. Selecting a language applies immediately and persists across every page, navigation, and reload (`localStorage` + first-party cookie, preserving equivalent routes and direct localized links), with an easy language switcher in the header of every inner page.
- **Visual & Animated Weather Desk (`/weather/`, Front Page, & All 5 Categories):** Built via `scripts/update-weather.mjs` strictly from official free meteorological sources (**NOAA National Weather Service `api.weather.gov`** for Local San Jose/Santa Clara & Ukiah/Mendocino, Regional, State, and National + active NWS advisories; **Open-Meteo / WMO** for Global cities) with primary source links placed first on every card. Features bespoke animated SVG weather icons (`WeatherIcon.astro`), condition-keyed atmospheric sky backdrops (`WeatherAtmosphere.astro`), an animated California Doppler radar coverage map, an 8-hour studio temperature curve, 5-day animated thermal range bars, interactive `°F / °C` and tier switchers, a compact masthead weather pill on every page, contextual animated weather strips on `/local/`..`/global/`, full 5-language support, `/text/` low-bandwidth weather listings, and strict `prefers-reduced-motion` + High Contrast compliance.
- **`/podcast/`, `/podcast.xml`, `/{lang}/podcast.xml`, & `/podcast/{category}.xml`**: `KCXU 92.7 FM News` audio players and valid iTunes/RSS 2.0 feeds powered by Podcastfy's free two-host Edge neural voices across all 5 Santa Clara County (`kcxu.live`) languages (`en`, `es`, `vi`, `zh`, `tl`) plus per-category shows (`local`, `regional`, `state`, `national`, `global`), with explicit AI-generated narration & machine-translation disclosures, clickable timestamped full text transcripts (`.txt` downloads), original 3000×3000 square cover art (`/podcast/cover-3000.png`), and direct non-redirecting `-16 LUFS` MP3 endpoints (`/podcast/latest.mp3`, `/podcast/latest-{es,vi,zh,tl}.mp3`) for Radio.co automated scheduling on KCXU 92.7 FM and `kcxu.fm`.
- **Top-News Language Audio on Front Page & Category Pages:** Every language front page (`/` and `/{es,vi,zh,tl}/`) features a top-news audio player + timestamped transcript in the visitor's selected language; every category page (`/local/`..`/global/`) carries its category audio player and transcript.
- **Open Notebook Sync (`scripts/push-open-notebook.mjs`):** Pushes verified stories (sources first) and 5-language podcast transcripts to Open Notebook (`kcxu.news` notebook `notebook:mjtnq1pqvs9o4a3zroqn`), with 5 pre-configured KCXU language episode profiles (`kcxu_news_en`..`kcxu_news_tl`) ready for native Open Notebook generation once a model provider is added there.
- **`/links/` & `/call/` + `public/_redirects`**: Station directory built from `src/data/station.json`, with short redirects (`/listen`, `/issues`, `/schedule`, `/events`) and dedicated one-tap `/call/` page (`tel:+14085061772`).
- **Feeds & JSON:** `/feed.xml`, `/es/feed.xml`, `/vi/feed.xml`, `/zh/feed.xml`, `/tl/feed.xml`, and `/news.json` — approved stories only, with source links placed first in every item.
- **Embeds & Framing Security:** `/embed/news/` and `/embed/bar/` (plus all 4 non-English language variants), with `target="_top"` links and strict `Content-Security-Policy: frame-ancestors` in `public/_headers` allowing framing ONLY by `kcxu.news`, `kcxu.fm`, `kcxu.live`, and `live-line-radio.base44.app`.
- **Sitemaps:** `/sitemap.xml` (multilingual with `xhtml:link` alternates), `/news-sitemap.xml` (Google News sitemap), and `robots.txt`.

---

## 4. Access for Everyone (WCAG 2.2 AA)
Kcxu.news is designed for every way people communicate and consume news:
- **Screen readers & braille displays:** Semantic HTML landmarks (`header`, `nav`, `main tabindex="-1"`, `footer`), single `<h1>` per page, skip-to-content link, descriptive labels, `alt` text on images, and an `aria-live="polite"` status announcer when reading preferences change.
- **Full keyboard navigation & visible focus:** All navigation, radio player toggles, transcripts, and reading controls operate with Tab/Enter/Space, with high-contrast `:focus-visible` outlines and `scroll-margin-top` so focused targets are never hidden behind the sticky bar.
- **Deaf & hard of hearing:** Every daily video briefing includes a default WebVTT captions `<track>`, downloadable `.srt` captions, and a full timestamped transcript; every published podcast episode renders a full text transcript with timestamp seek buttons and downloadable `.txt` transcript below its audio player.
- **Low vision & 200% zoom:** Built-in Text Size buttons (`A`, `A+`, `A++` scaling root `rem` to `100%` / `118.75%` / `137.5%`) and a High Contrast toggle (`#FFFFFF` / `#000000` / `#8F1D00` with 2px borders and underlined links) appear on every page, persist locally without flash, respect `prefers-contrast: more` and `forced-colors: active`, and reflow cleanly at 200% browser zoom with zero horizontal overflow.
- **Plain language:** Reads `plain` entries from `../feeds/translations.json` (supporting both array and URL-keyed map formats). Readers can switch the whole site into Plain Language mode from the top reading bar, or expand the zero-JS plain-language panel on story pages whenever `plain` summaries are present.
- **Low bandwidth (`/text/`):** Dedicated text-only pages at `/text/` and `/{lang}/text/` with zero JavaScript, zero images, zero iframes, and zero external stylesheets, carrying all 5 categories, sources-first links, plain-language summaries, proof quotes, and transcripts.
- **Accessibility statement (`/accessibility/`):** Available in all 5 languages and linked from every page, stating WCAG 2.2 AA support, what is not yet available (sign language interpretation and real-time Radio.co stream captions), and how to ask for help via `dj@kcxu.live` or `(408) 506-1772`.

---

## 5. Data Pipeline & Verification Guardrails
- `scripts/update-stories.mjs` runs `node ../scripts/verify.mjs` and `node ../scripts/review.mjs check` before importing stories. If either fails, it refuses the unapproved draft and exits non-zero (unless `--allow-empty-build` is passed for local builds). When a previously verified and two-desk-approved edition already exists in `src/data/stories.json` (`proof_gate_passed: true`), it preserves that prior approved edition and its tracked `public/podcast/*` assets intact rather than wiping the site or breaking podcast links; only when no prior approved edition exists does it emit the honest empty state (`stories: []`). Sample stories never appear in any build.
- `scripts/health-check.mjs` (`npm test`) verifies 5-tier validation, opinion/single-source/unproven rejection, dual-format `translations.json` + `plain` ingestion, zero sample leakage, all 5 languages and hreflang tags, `/standards` content, sources-first HTML ordering, 3000×3000 podcast cover dimensions, feeds, sitemaps, embeds, framing headers, redirects, WCAG 2.2 AA accessibility controls, low-bandwidth `/text/` constraints, `/accessibility/` disclosures, and internal link integrity.
