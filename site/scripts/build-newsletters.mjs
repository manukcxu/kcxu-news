#!/usr/bin/env node
/**
 * Generates all 40 localized HTML email newsletter editions
 * ({en,es,vi,zh,tl} x {all,local,regional,state,national,global,politics,weather})
 * plus newsletter/template.html and newsletter/KCXU-newsletters.zip.
 *
 * Every edition embeds spoken audio in the subscriber's exact language:
 * - Inline HTML5 <audio controls> (plays natively in Apple Mail, iOS Mail, Thunderbird)
 * - Universal "Play Audio (MP3)" + web player/transcript links (works in Gmail, Outlook, Yahoo)
 * - Sources listed FIRST above every story summary (EDITORIAL-STANDARDS.md)
 * - Refuses to include unapproved stories if proof_gate_passed !== true.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const NEWSLETTER_ROOT = path.resolve(SITE_ROOT, '..', 'newsletter');
const EDITIONS_DIR = path.join(NEWSLETTER_ROOT, 'editions');

const LANGS = ['en', 'es', 'vi', 'zh', 'tl'];
const TOPICS = ['all', 'local', 'regional', 'state', 'national', 'global', 'politics', 'weather'];

const LATEST_AUDIO_BY_LANG = {
  en: 'latest.mp3',
  es: 'latest-es.mp3',
  vi: 'latest-vi.mp3',
  zh: 'latest-zh.mp3',
  tl: 'latest-tl.mp3',
};

const COPY = {
  en: {
    title: 'This week from Kcxu.news',
    subtitle: 'KCXU 92.7 FM · Verified news & spoken audio',
    audioTitle: 'Listen in English',
    audioSubtitle: 'Embedded daily spoken briefing (AI-generated narration from verified sources)',
    audioButton: '▶ Play English Audio (MP3)',
    audioWebLink: 'Open player & transcript on Kcxu.news',
    yourPick: 'Your top category',
    alsoThisWeek: 'Also this week',
    noCategoryStories: 'No story in your chosen category met our two-source proof rule in this edition.',
    sourcesPrefix: 'Sources:',
    readStory: 'Read full proof on Kcxu.news',
    weatherHeading: 'San Jose weather',
    weatherLink: 'Full 5-tier forecast on Kcxu.news',
    sponsors: 'Sponsors supporting KCXU, Inc., which creates this news:',
    callUs: 'Call us:',
    footerNote: 'You signed up at kcxu.news.',
    unsubscribe: 'Unsubscribe',
  },
  es: {
    title: 'Esta semana en Kcxu.news',
    subtitle: 'KCXU 92.7 FM · Noticias verificadas y audio en español',
    audioTitle: 'Escuchar en Español',
    audioSubtitle: 'Boletín diario en audio integrado (narración por IA y traducción automática del inglés)',
    audioButton: '▶ Escuchar audio en Español (MP3)',
    audioWebLink: 'Abrir reproductor y transcripción en Kcxu.news',
    yourPick: 'Su elección',
    alsoThisWeek: 'También esta semana',
    noCategoryStories: 'Ninguna historia en su categoría cumplió la regla de dos fuentes verificadas en esta edición.',
    sourcesPrefix: 'Fuentes:',
    readStory: 'Leer con pruebas en Kcxu.news',
    weatherHeading: 'El tiempo en San José',
    weatherLink: 'Pronóstico completo en Kcxu.news',
    sponsors: 'Patrocinadores que apoyan a KCXU, Inc., creadora de estas noticias:',
    callUs: 'Llámanos:',
    footerNote: 'Se suscribió en kcxu.news.',
    unsubscribe: 'Cancelar suscripción',
  },
  vi: {
    title: 'Tuần này trên Kcxu.news',
    subtitle: 'KCXU 92.7 FM · Tin đã kiểm chứng & âm thanh tiếng Việt',
    audioTitle: 'Nghe bằng Tiếng Việt',
    audioSubtitle: 'Bản tin âm thanh tích hợp hằng ngày (giọng đọc AI và bản dịch máy từ bản gốc tiếng Anh)',
    audioButton: '▶ Nghe âm thanh Tiếng Việt (MP3)',
    audioWebLink: 'Mở trình phát & bản ghi trên Kcxu.news',
    yourPick: 'Mục bạn chọn',
    alsoThisWeek: 'Cũng trong tuần này',
    noCategoryStories: 'Chưa có tin nào trong mục bạn chọn đạt quy tắc hai nguồn kiểm chứng ở số này.',
    sourcesPrefix: 'Nguồn tin:',
    readStory: 'Đọc chứng cứ đầy đủ trên Kcxu.news',
    weatherHeading: 'Thời tiết San Jose',
    weatherLink: 'Xem dự báo đầy đủ trên Kcxu.news',
    sponsors: 'Nhà tài trợ ủng hộ KCXU, Inc., đơn vị làm ra bản tin này:',
    callUs: 'Gọi cho chúng tôi:',
    footerNote: 'Bạn đã đăng ký tại kcxu.news.',
    unsubscribe: 'Hủy đăng ký',
  },
  zh: {
    title: '本周 Kcxu.news 精选',
    subtitle: 'KCXU 92.7 FM · 经核实新闻与中文语音播报',
    audioTitle: '收听中文语音播报',
    audioSubtitle: '内嵌每日语音简报（人工智能语音播报，由英文原稿机器翻译）',
    audioButton: '▶ 播放中文语音 (MP3)',
    audioWebLink: '在 Kcxu.news 打开播放器与文字稿',
    yourPick: '您关注的类别',
    alsoThisWeek: '本周其他报道',
    noCategoryStories: '本期您所选类别暂无符合双独立信源核查标准的报道。',
    sourcesPrefix: '信源：',
    readStory: '在 Kcxu.news 查看完整证据',
    weatherHeading: '圣何塞天气',
    weatherLink: '在 Kcxu.news 查看完整天气预报',
    sponsors: '支持本新闻制作方 KCXU, Inc. 的赞助商：',
    callUs: '致电我们：',
    footerNote: '您在 kcxu.news 订阅了本电子报。',
    unsubscribe: '退订',
  },
  tl: {
    title: 'Ngayong linggo sa Kcxu.news',
    subtitle: 'KCXU 92.7 FM · Beripikadong balita at audio sa Tagalog',
    audioTitle: 'Makinig sa Tagalog',
    audioSubtitle: 'Naka-embed na pang-araw-araw na audio (AI-generated na pagsasalaysay at salin ng makina mula sa Ingles)',
    audioButton: '▶ I-play ang Audio sa Tagalog (MP3)',
    audioWebLink: 'Buksan ang player at transcript sa Kcxu.news',
    yourPick: 'Napili mong kategorya',
    alsoThisWeek: 'Kasama rin ngayong linggo',
    noCategoryStories: 'Walang balita sa piniling kategorya ang pumasa sa aming dalawang-sangguniang patunay sa edisyong ito.',
    sourcesPrefix: 'Mga sanggunian:',
    readStory: 'Basahin ang buong patunay sa Kcxu.news',
    weatherHeading: 'Panahon sa San Jose',
    weatherLink: 'Buong ulat ng panahon sa Kcxu.news',
    sponsors: 'Mga sponsor na sumusuporta sa KCXU, Inc., ang gumagawa ng balitang ito:',
    callUs: 'Tumawag sa amin:',
    footerNote: 'Nag-sign up ka sa kcxu.news.',
    unsubscribe: 'Mag-unsubscribe',
  },
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function localizedUrl(origin, lang, suffix) {
  const clean = suffix.startsWith('/') ? suffix : `/${suffix}`;
  return lang === 'en' ? `${origin}${clean}` : `${origin}/${lang}${clean}`;
}

function renderAudioBlock({ lang, origin, podcastData }) {
  const c = COPY[lang];
  const ep = podcastData?.languageEpisodes?.[lang] || (lang === 'en' ? podcastData?.episodes?.[0] : null);
  const mp3Url = `${origin}/podcast/${LATEST_AUDIO_BY_LANG[lang]}`;
  const webAudioUrl = `${localizedUrl(origin, lang, '/newsletter/')}#newsletter-audio`;
  const durationBadge = ep?.durationLabel ? ` · ${esc(ep.durationLabel)}` : '';
  const epDate = ep?.date ? ` · ${esc(ep.date)}` : '';

  return [
    `<div style="margin:18px 0 22px;padding:16px;background:#faf7f2;border:1px solid #e4ddd2;border-left:4px solid #b7301a;border-radius:8px">`,
    `  <p style="margin:0 0 4px;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:0.06em;color:#b7301a">${esc(c.audioTitle)}${durationBadge}${epDate}</p>`,
    `  <p style="margin:0 0 12px;font-size:13px;line-height:1.45;color:#444">${esc(c.audioSubtitle)}</p>`,
    `  <audio controls preload="none" style="width:100%;max-width:540px;display:block;margin:0 0 12px">`,
    `    <source src="${esc(mp3Url)}" type="audio/mpeg">`,
    `  </audio>`,
    `  <p style="margin:0;font-size:13px;line-height:1.6">`,
    `    <a href="${esc(mp3Url)}" style="display:inline-block;padding:9px 15px;background:#b7301a;color:#ffffff;text-decoration:none;font-weight:bold;border-radius:999px;margin-right:10px">${esc(c.audioButton)}</a>`,
    `    <a href="${esc(webAudioUrl)}" style="color:#b7301a;font-weight:bold;text-decoration:underline">${esc(c.audioWebLink)}</a>`,
    `  </p>`,
    `</div>`,
  ].join('\n');
}

function renderStoryHtml(story, lang, origin) {
  const c = COPY[lang];
  const tr = lang !== 'en' ? story.translations?.[lang] : null;
  const headline = tr?.headline || story.headline;
  const summary = tr?.summary || story.summary;
  const storyUrl = localizedUrl(origin, lang, `/story/${story.slug}/`);
  const audioTrack = story.audio_files?.[lang] || story.audio_files?.en || null;
  const audioUrl = audioTrack?.url ? `${origin}${audioTrack.url}` : story.audio_url ? `${origin}${story.audio_url}` : null;
  const sourcesHtml = (story.sources || [])
    .map(
      (s) =>
        `<a href="${esc(s.url)}" style="color:#b7301a;text-decoration:underline">${esc(s.outlet)}</a>`
    )
    .join(' · ');

  const audioLinkHtml = audioUrl
    ? ` &nbsp;·&nbsp; <a href="${esc(audioUrl)}" style="font-size:13px;color:#b7301a;font-weight:bold">♪ ${esc(c.audioTitle)} (MP3${audioTrack?.duration_label ? `, ${esc(audioTrack.duration_label)}` : ''})</a>`
    : '';

  return [
    `<div style="margin:18px 0 0;padding-bottom:14px;border-bottom:1px solid #eee">`,
    `  <p style="margin:0 0 4px;font-size:12px;color:#555"><strong>${esc(c.sourcesPrefix)}</strong> ${sourcesHtml}</p>`,
    `  <h3 style="margin:0 0 6px;font-size:18px;line-height:1.3;color:#111">${esc(headline)}</h3>`,
    `  <p style="margin:0 0 8px;font-size:15px;line-height:1.5;color:#222">${esc(summary)}</p>`,
    `  <a href="${esc(storyUrl)}" style="font-size:13px;color:#b7301a;font-weight:bold">${esc(c.readStory)} →</a>${audioLinkHtml}`,
    `</div>`,
  ].join('\n');
}

function matchesTopic(story, topic) {
  if (topic === 'all' || topic === 'weather') return false;
  if (topic === 'politics') {
    return ['local', 'regional', 'state', 'national', 'global'].includes(story.section_slug) &&
      /\b(senate|house|congress|board|county|governor|president|bill|law|court|supreme|election|vote|policy|trump|biden|parliament|minister|treaty|sanction|department|agency)\b/i.test(
        `${story.headline} ${story.summary}`
      );
  }
  return story.section_slug === topic;
}

const WIKI_COPY = {
  en: ['From the KCXU wiki', 'Short pages built only from linked sources, checked by our Standards and Fairness desks (English).', 'Open the KCXU wiki'],
  es: ['De la wiki de KCXU', 'Páginas breves hechas solo con las fuentes enlazadas, revisadas por nuestras mesas de Estándares y Equidad (en inglés).', 'Abrir la wiki de KCXU'],
  vi: ['Từ wiki KCXU', 'Các trang ngắn chỉ dựa trên nguồn đã gắn liên kết, được ban Tiêu chuẩn và ban Công bằng của chúng tôi kiểm tra (tiếng Anh).', 'Mở wiki KCXU'],
  zh: ['来自 KCXU 维基', '仅依据所附来源编写的简短页面，经我们的标准与公平编辑部审核（英文）。', '打开 KCXU 维基'],
  tl: ['Mula sa KCXU wiki', 'Maiikling pahina na gawa lamang sa mga naka-link na source, sinuri ng aming Standards at Fairness desk (English).', 'Buksan ang KCXU wiki'],
};
const WIKI = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'src', 'lib', 'wiki-data.json'), 'utf8'));

function renderWikiBlock(lang, origin) {
  const w = WIKI_COPY[lang];
  const items = WIKI.pages
    .map((q) => `<li><a href="${esc(origin)}/wiki/${esc(q.slug)}/" style="color:#b7301a">${esc(q.title)}</a></li>`)
    .join('');
  return [
    `<h2 style="font-size:14px;text-transform:uppercase;letter-spacing:0.06em;color:#b7301a;margin:24px 0 6px">${esc(w[0])}</h2>`,
    `<p style="margin:0 0 6px;font-size:14px;color:#222">${esc(w[1])}</p>`,
    `<ul style="padding-left:18px;margin:0 0 6px">${items}</ul>`,
    `<p style="margin:0"><a href="${esc(origin)}/wiki/" style="color:#b7301a;font-weight:bold">${esc(w[2])}</a></p>`,
  ].join('\n');
}

function renderEdition({ lang, topic, stories, editionDate, localWeather, station, podcastData, wiki = true}) {
  const c = COPY[lang];
  const origin = station.links.news.replace(/\/+$/, '');
  const audioBlock = renderAudioBlock({ lang, origin, podcastData });

  let bodyHtml = '';
  if (topic === 'all' || topic === 'weather') {
    bodyHtml = stories.map((s) => renderStoryHtml(s, lang, origin)).join('\n');
  } else {
    const picked = stories.filter((s) => matchesTopic(s, topic));
    const rest = stories.filter((s) => !picked.includes(s));
    bodyHtml += `<h2 style="font-size:14px;text-transform:uppercase;letter-spacing:0.06em;color:#b7301a;margin:20px 0 0">${esc(c.yourPick)}</h2>\n`;
    if (picked.length > 0) {
      bodyHtml += picked.map((s) => renderStoryHtml(s, lang, origin)).join('\n');
    } else {
      bodyHtml += `<p style="margin:8px 0 12px;font-size:14px;color:#555">${esc(c.noCategoryStories)}</p>\n`;
    }
    if (rest.length > 0) {
      bodyHtml += `<h2 style="font-size:14px;text-transform:uppercase;letter-spacing:0.06em;color:#b7301a;margin:24px 0 0">${esc(c.alsoThisWeek)}</h2>\n`;
      bodyHtml += rest.map((s) => renderStoryHtml(s, lang, origin)).join('\n');
    }
  }

  const weatherUrl = localizedUrl(origin, lang, '/weather/');
  const tempLine = localWeather
    ? `${localWeather.current.tempF}°F (${localWeather.current.tempC}°C) · ${esc(localWeather.current.condition || '')}`
    : '';
  const weatherSection = localWeather
    ? [
        `<h2 style="font-size:14px;text-transform:uppercase;letter-spacing:0.06em;color:#b7301a;margin:24px 0 6px">${esc(c.weatherHeading)}</h2>`,
        `<p style="margin:0;font-size:14px;color:#222">${tempLine} · <a href="${esc(weatherUrl)}" style="color:#b7301a;font-weight:bold">${esc(c.weatherLink)}</a></p>`,
      ].join('\n')
    : '';

  const topWeather = topic === 'weather' ? weatherSection : '';
  const bottomWeather = topic === 'weather' ? '' : weatherSection;

  return [
    '<!doctype html>',
    `<html lang="${esc(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.title)}</title></head>`,
    '<body style="margin:0;background:#f7f5f0;font-family:Arial,Helvetica,sans-serif;color:#111">',
    '<div style="max-width:600px;margin:0 auto;padding:24px;background:#ffffff">',
    `  <h1 style="font-size:24px;margin:0;color:#111">${esc(c.title)}</h1>`,
    `  <p style="margin:4px 0 0;font-size:13px;color:#555">${esc(c.subtitle)} · ${esc(editionDate)}</p>`,
    audioBlock,
    topWeather,
    bodyHtml,
    bottomWeather,
    wiki ? renderWikiBlock(lang, new URL(weatherUrl).origin) : '',
    '  <hr style="border:0;border-top:1px solid #ddd;margin:24px 0">',
    `  <p style="font-size:13px;color:#444;line-height:1.5">${esc(c.sponsors)}<br><a href="https://trueprice.club/" style="color:#111">trueprice.club</a> · <a href="https://adridiscounts.org/" style="color:#111">adridiscounts.org</a></p>`,
    `  <p style="font-size:14px;font-weight:bold;color:#111">${esc(c.callUs)} <a href="${esc(station.phoneTel)}" style="color:#b7301a">${esc(station.phoneDisplay)}</a></p>`,
    `  <p style="font-size:12px;color:#666">${esc(c.footerNote)} <a href="{{ UnsubscribeURL . }}" style="color:#666">${esc(c.unsubscribe)}</a></p>`,
    '</div>',
    '</body></html>',
    '',
  ].join('\n');
}

function main() {
  const storiesData = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'src', 'data', 'stories.json'), 'utf8'));
  const podcastData = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'src', 'data', 'podcast.json'), 'utf8'));
  const weatherData = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'src', 'data', 'weather.json'), 'utf8'));
  const station = JSON.parse(fs.readFileSync(path.join(SITE_ROOT, 'src', 'data', 'station.json'), 'utf8'));

  const twoDeskApproved =
    storiesData.is_sample === false &&
    storiesData.proof_gate_passed === true &&
    storiesData.gate_status?.verify_passed === true &&
    storiesData.gate_status?.review_passed === true;
  const stories = twoDeskApproved
    ? (storiesData.stories || []).filter(
        (s) => s && s.is_sample === false && s.corroborated === true && s.approval === 'two-desk'
      )
    : [];
  const editionDate = (storiesData.generated_at || new Date().toISOString()).slice(0, 10);
  const localWeather =
    (weatherData.locations || []).find((loc) => loc.id === 'san-jose') ||
    (weatherData.locations || [])[0] ||
    null;

  fs.mkdirSync(EDITIONS_DIR, { recursive: true });

  // Update base template.html with embedded audio slot & verified station phone
  const origin = station.links.news.replace(/\/+$/, '');
  const templateHtml = [
    '<!doctype html>',
    '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kcxu.news Newsletter</title></head>',
    '<body style="margin:0;background:#f7f5f0;font-family:Arial,Helvetica,sans-serif;color:#111">',
    '<div style="max-width:600px;margin:0 auto;padding:24px;background:#ffffff">',
    '  <h1 style="font-size:24px;margin:0 0 4px">Kcxu.news</h1>',
    '  <p style="margin:0 0 16px;color:#555">The week\'s top verified stories · KCXU 92.7 FM</p>',
    renderAudioBlock({ lang: 'en', origin, podcastData }),
    '  <!-- STORIES -->',
    `  <p><a href="${esc(origin)}/" style="color:#b7301a;font-weight:bold">Read this week's stories on Kcxu.news</a></p>`,
    '  <hr style="border:0;border-top:1px solid #ddd;margin:24px 0">',
    '  <p style="font-size:13px">Sponsors of this Kcxu.news website by KCXU, Inc.:<br>',
    '    <a href="https://trueprice.club/">trueprice.club</a> · <a href="https://adridiscounts.org/">adridiscounts.org</a></p>',
    `  <p style="font-size:14px;font-weight:bold">Call us: <a href="${esc(station.phoneTel)}">${esc(station.phoneDisplay)}</a></p>`,
    '  <p style="font-size:12px;color:#666">You signed up at kcxu.news. <a href="{{ UnsubscribeURL . }}">Unsubscribe</a></p>',
    '</div>',
    '</body></html>',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(NEWSLETTER_ROOT, 'template.html'), templateHtml, 'utf8');

  let count = 0;
  for (const lang of LANGS) {
    for (const topic of TOPICS) {
      const html = renderEdition({
        lang,
        topic,
        stories,
        editionDate,
        localWeather,
        station,
        podcastData,
      });
      fs.writeFileSync(path.join(EDITIONS_DIR, `${lang}-${topic}.html`), html, 'utf8');
      const plain = renderEdition({ lang, topic, stories, editionDate, localWeather, station, podcastData, wiki: false });
      fs.writeFileSync(path.join(EDITIONS_DIR, `${lang}-${topic}-nowiki.html`), plain, 'utf8');
      count += 1;
    }
  }

  // Rebuild KCXU-newsletters.zip cleanly if zip or python3 is available
  const zipPath = path.join(NEWSLETTER_ROOT, 'KCXU-newsletters.zip');
  try {
    execFileSync(
      'python3',
      [
        '-c',
        `import os, zipfile, sys
root = sys.argv[1]
out_zip = sys.argv[2]
with zipfile.ZipFile(out_zip, 'w', zipfile.ZIP_DEFLATED) as zf:
    zf.write(os.path.join(root, 'template.html'), 'template.html')
    ed_dir = os.path.join(root, 'editions')
    for name in sorted(os.listdir(ed_dir)):
        if name.endswith('.html'):
            zf.write(os.path.join(ed_dir, name), os.path.join('editions', name))
`,
        NEWSLETTER_ROOT,
        zipPath,
      ],
      { timeout: 15000 }
    );
  } catch (err) {
    console.warn('[newsletters] Warning: could not rebuild zip:', err.message);
  }

  console.log(
    `[newsletters] Built ${count} audio-enabled multilingual HTML editions (5 languages × 8 topics) for ${editionDate} in ${EDITIONS_DIR}`
  );
}

main();
