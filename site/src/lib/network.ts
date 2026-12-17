import { stationData } from './news';
import { localizePath, type Lang } from './i18n';

export interface NetworkNavItem {
  id: 'listen' | 'news' | 'station' | 'youtube' | 'podcast' | 'facebook' | 'instagram' | 'x';
  label: string;
  href: string;
  external: boolean;
  isCurrentSite?: boolean;
}

export interface NetworkLabels {
  listenLive: string;
  news: string;
  station: string;
  youtube: string;
  podcast: string;
  facebook: string;
  instagram: string;
  x: string;
  liveRadioPlayer: string;
  closePlayer: string;
  onAirLabel: string;
  nowPlayingLabel: string;
  embedHeading: string;
  embedMoreLink: string;
  embedEmpty: string;
  embedReadStandards: string;
}

export const NETWORK_LABELS: Record<Lang, NetworkLabels> = {
  en: {
    listenLive: 'Listen live',
    news: 'News',
    station: 'Station',
    youtube: 'YouTube',
    podcast: 'Podcast',
    facebook: 'Facebook',
    instagram: 'Instagram',
    x: 'X',
    liveRadioPlayer: 'Listen Live · 92.7 FM Player',
    closePlayer: 'Radio.co Live Stream',
    onAirLabel: 'On Air',
    nowPlayingLabel: 'Now Playing',
    embedHeading: 'Latest Proven News',
    embedMoreLink: 'All news at Kcxu.news →',
    embedEmpty: 'No stories have met the 100% proof and two-desk sign-off rule for today’s edition yet.',
    embedReadStandards: 'Editorial Standards',
  },
  es: {
    listenLive: 'Escuchar en vivo',
    news: 'Noticias',
    station: 'Estación',
    youtube: 'YouTube',
    podcast: 'Podcast',
    facebook: 'Facebook',
    instagram: 'Instagram',
    x: 'X',
    liveRadioPlayer: 'Escuchar en vivo · Reproductor 92.7 FM',
    closePlayer: 'Transmisión en vivo Radio.co',
    onAirLabel: 'Al aire',
    nowPlayingLabel: 'Sonando ahora',
    embedHeading: 'Últimas Noticias Probadas',
    embedMoreLink: 'Todas las noticias en Kcxu.news →',
    embedEmpty: 'Ninguna noticia ha cumplido todavía la verificación al 100 % y aprobación doble de hoy.',
    embedReadStandards: 'Estándares Editoriales',
  },
  vi: {
    listenLive: 'Nghe trực tiếp',
    news: 'Tin tức',
    station: 'Đài phát thanh',
    youtube: 'YouTube',
    podcast: 'Podcast',
    facebook: 'Facebook',
    instagram: 'Instagram',
    x: 'X',
    liveRadioPlayer: 'Nghe trực tiếp · Trình phát 92.7 FM',
    closePlayer: 'Phát sóng trực tiếp Radio.co',
    onAirLabel: 'Đang phát sóng',
    nowPlayingLabel: 'Đang phát',
    embedHeading: 'Tin Tức Đã Chứng Minh Mới Nhất',
    embedMoreLink: 'Xem toàn bộ tin tại Kcxu.news →',
    embedEmpty: 'Hôm nay chưa có tin nào vượt qua quy tắc chứng cứ 100% và duyệt hai bàn biên tập.',
    embedReadStandards: 'Chuẩn Mực Biên Tập',
  },
  zh: {
    listenLive: '在线收听',
    news: '新闻',
    station: '电台主页',
    youtube: 'YouTube',
    podcast: '播客',
    facebook: 'Facebook',
    instagram: 'Instagram',
    x: 'X',
    liveRadioPlayer: '在线收听 · 92.7 FM 播放器',
    closePlayer: 'Radio.co 实时广播',
    onAirLabel: '正在播出',
    nowPlayingLabel: '正在播放',
    embedHeading: '最新核实新闻',
    embedMoreLink: '访问 Kcxu.news 查看全部新闻 →',
    embedEmpty: '今日尚无报道通过 100% 证据校验与双编辑台签核。',
    embedReadStandards: '编辑准则',
  },
  tl: {
    listenLive: 'Makinig live',
    news: 'Balita',
    station: 'Estasyon',
    youtube: 'YouTube',
    podcast: 'Podcast',
    facebook: 'Facebook',
    instagram: 'Instagram',
    x: 'X',
    liveRadioPlayer: 'Makinig Live · 92.7 FM Player',
    closePlayer: 'Radio.co Live Stream',
    onAirLabel: 'On Air',
    nowPlayingLabel: 'Pinapatugtog',
    embedHeading: 'Pinakabagong Napatunayang Balita',
    embedMoreLink: 'Lahat ng balita sa Kcxu.news →',
    embedEmpty: 'Wala pang balitang pumasa sa 100% patunay at dalawang desk sign-off ngayong araw.',
    embedReadStandards: 'Pamantayang Editoryal',
  },
};

/**
 * Builds the shared KCXU network navigation menu strictly from src/data/station.json.
 * Order: Listen live, News, Station, YouTube (hidden when unset), Podcast, Facebook, Instagram, X.
 */
export function getNetworkMenu(lang: Lang, { absolute = false } = {}): NetworkNavItem[] {
  const labels = NETWORK_LABELS[lang];
  const base = stationData.links.news.replace(/\/+$/, '');
  const newsHref = absolute ? `${base}${localizePath(lang, '/')}` : localizePath(lang, '/');
  const podcastHref = absolute
    ? `${base}${localizePath(lang, '/podcast/')}`
    : localizePath(lang, '/podcast/');

  const items: NetworkNavItem[] = [];

  if (stationData.links.listen) {
    items.push({
      id: 'listen',
      label: labels.listenLive,
      href: stationData.links.listen,
      external: true,
    });
  }

  items.push({
    id: 'news',
    label: labels.news,
    href: newsHref,
    external: absolute,
    isCurrentSite: !absolute,
  });

  if (stationData.links.station) {
    items.push({
      id: 'station',
      label: labels.station,
      href: stationData.links.station,
      external: true,
    });
  }

  if (stationData.links.youtube) {
    items.push({
      id: 'youtube',
      label: labels.youtube,
      href: stationData.links.youtube,
      external: true,
    });
  }

  if (stationData.links.podcast) {
    items.push({
      id: 'podcast',
      label: labels.podcast,
      href: podcastHref,
      external: absolute,
    });
  }

  if (stationData.links.facebook) {
    items.push({
      id: 'facebook',
      label: labels.facebook,
      href: stationData.links.facebook,
      external: true,
    });
  }

  if (stationData.links.instagram) {
    items.push({
      id: 'instagram',
      label: labels.instagram,
      href: stationData.links.instagram,
      external: true,
    });
  }

  if (stationData.links.x) {
    items.push({
      id: 'x',
      label: labels.x,
      href: stationData.links.x,
      external: true,
    });
  }

  return items;
}
