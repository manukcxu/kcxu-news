import weatherRaw from '../data/weather.json';
import type { Lang } from './i18n';
import type { SectionSlug } from './news';

export type WeatherConditionKey =
  | 'sunny'
  | 'clear-night'
  | 'partly-cloudy'
  | 'partly-cloudy-night'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'wind';

export interface WeatherSourceMeta {
  name: string;
  shortName: string;
  url: string;
  radarUrl?: string;
  fetchedAt: string;
}

export interface WeatherHourlyPoint {
  timeIso: string;
  label: string;
  tempF: number;
  tempC: number;
  isDay: boolean;
  conditionKey: WeatherConditionKey;
  condition: string;
  precipChance: number;
}

export interface WeatherDailyPoint {
  date: string;
  dayLabel: string;
  highF: number;
  highC: number;
  lowF: number;
  lowC: number;
  condition: string;
  conditionKey: WeatherConditionKey;
  precipChance: number;
}

export interface WeatherLocation {
  id: string;
  name: string;
  regionLabel: string;
  studioNote: string | null;
  tier: SectionSlug;
  lat: number;
  lon: number;
  timezone: string;
  mapX: number;
  mapY: number;
  featured: boolean;
  source: WeatherSourceMeta;
  current: {
    tempF: number;
    tempC: number;
    feelsLikeF: number;
    feelsLikeC: number;
    condition: string;
    conditionKey: WeatherConditionKey;
    isDay: boolean;
    humidity: number | null;
    windMph: number;
    windKph: number;
    windDir: string;
    precipChance: number;
  };
  today: {
    highF: number;
    highC: number;
    lowF: number;
    lowC: number;
  };
  hourly: WeatherHourlyPoint[];
  daily: WeatherDailyPoint[];
  alertCount: number;
}

export interface WeatherAlert {
  id: string;
  event: string;
  severity: string;
  urgency: string;
  headline: string;
  areaDesc: string;
  expires: string | null;
  senderName: string;
  tier: SectionSlug;
  locationName: string;
  url: string;
}

export interface WeatherPayload {
  updated_at: string;
  live_fetched_count: number;
  total_locations: number;
  sources: Array<{
    name: string;
    coverage: string;
    url: string;
    radarUrl?: string;
    apiDocsUrl?: string;
  }>;
  alerts: WeatherAlert[];
  locations: WeatherLocation[];
  failures: Array<{ id: string; name: string; error: string }>;
}

export const weatherData = weatherRaw as WeatherPayload;

export function getWeatherByTier(tier: SectionSlug): WeatherLocation[] {
  return (weatherData.locations || []).filter((loc) => loc.tier === tier);
}

export function getAlertsByTier(tier: SectionSlug): WeatherAlert[] {
  return (weatherData.alerts || []).filter((a) => a.tier === tier);
}

export function getPrimaryLocalWeather(): WeatherLocation | null {
  return (
    weatherData.locations.find((loc) => loc.id === 'san-jose') ||
    weatherData.locations.find((loc) => loc.tier === 'local') ||
    weatherData.locations[0] ||
    null
  );
}

export function getSecondaryLocalWeather(): WeatherLocation | null {
  return (
    weatherData.locations.find((loc) => loc.id === 'ukiah') ||
    weatherData.locations.filter((loc) => loc.tier === 'local')[1] ||
    null
  );
}

export interface WeatherUiCopy {
  navLabel: string;
  kicker: string;
  pageTitle: string;
  pageSubtitle: string;
  frontBarHeading: string;
  fullForecastLink: string;
  radarLink: string;
  sourcesFirstPrefix: string;
  officialSource: string;
  alertsHeading: (n: number) => string;
  noAlertsNotice: string;
  highShort: string;
  lowShort: string;
  windLabel: string;
  humidityLabel: string;
  precipLabel: string;
  feelsLikeLabel: string;
  hourlyHeading: string;
  fiveDayHeading: string;
  coverageMapHeading: string;
  coverageMapSub: string;
  tierWeatherLabel: (tierName: string) => string;
  allTiersHeading: string;
  updatedPrefix: string;
  unitToggleAria: string;
  studioBadge: string;
  conditions: Record<WeatherConditionKey, string>;
}

export const WEATHER_COPY: Record<Lang, WeatherUiCopy> = {
  en: {
    navLabel: 'Weather',
    kicker: 'KCXU 92.7 FM · Live Broadcast Weather Desk',
    pageTitle: 'Weather Center',
    pageSubtitle:
      'Animated forecasts, hourly trends, 5-day outlooks, and active official advisories across Local (San Jose & Mendocino), Regional, State, National, and Global coverage areas.',
    frontBarHeading: 'Live Weather Desk',
    fullForecastLink: 'Full animated forecast & 5-day radar',
    radarLink: 'NOAA Live Radar',
    sourcesFirstPrefix: 'Official Weather Sources:',
    officialSource: 'Official forecast',
    alertsHeading: (n) => (n === 1 ? '1 Active Official Weather Advisory' : `${n} Active Official Weather Advisories`),
    noAlertsNotice: 'No active NOAA National Weather Service advisories for tracked stations right now.',
    highShort: 'H',
    lowShort: 'L',
    windLabel: 'Wind',
    humidityLabel: 'Humidity',
    precipLabel: 'Precip',
    feelsLikeLabel: 'Feels like',
    hourlyHeading: 'Next 8 Hours — Local Studio Outlook',
    fiveDayHeading: '5-Day Temperature Range',
    coverageMapHeading: 'Animated Coverage Board — Local to Global',
    coverageMapSub: 'Select any tier to jump to its cities, official source links, and 5-day animated forecast bars.',
    tierWeatherLabel: (name) => `${name} Weather`,
    allTiersHeading: 'Forecasts by News Category',
    updatedPrefix: 'Weather updated',
    unitToggleAria: 'Temperature unit',
    studioBadge: '92.7 FM Studio',
    conditions: {
      sunny: 'Clear & Sunny',
      'clear-night': 'Clear Night',
      'partly-cloudy': 'Partly Cloudy',
      'partly-cloudy-night': 'Mostly Clear Night',
      cloudy: 'Cloudy',
      fog: 'Fog & Mist',
      drizzle: 'Light Drizzle',
      rain: 'Rain Showers',
      storm: 'Thunderstorms',
      snow: 'Snow',
      wind: 'Breezy & Windy',
    },
  },
  es: {
    navLabel: 'Clima',
    kicker: 'KCXU 92.7 FM · Mesa Meteorológica en Vivo',
    pageTitle: 'Centro del Clima',
    pageSubtitle:
      'Pronósticos animados, tendencias por hora, perspectivas de 5 días y avisos oficiales activos para Local (San José y Mendocino), Regional, Estatal, Nacional y Global.',
    frontBarHeading: 'Clima en Vivo',
    fullForecastLink: 'Pronóstico animado completo de 5 días',
    radarLink: 'Radar en vivo NOAA',
    sourcesFirstPrefix: 'Fuentes meteorológicas oficiales:',
    officialSource: 'Pronóstico oficial',
    alertsHeading: (n) => (n === 1 ? '1 aviso meteorológico oficial activo' : `${n} avisos meteorológicos oficiales activos`),
    noAlertsNotice: 'No hay avisos activos del Servicio Meteorológico Nacional (NOAA) en este momento.',
    highShort: 'Máx',
    lowShort: 'Mín',
    windLabel: 'Viento',
    humidityLabel: 'Humedad',
    precipLabel: 'Lluvia',
    feelsLikeLabel: 'Sensación',
    hourlyHeading: 'Próximas 8 horas — Estudio local',
    fiveDayHeading: 'Rango térmico de 5 días',
    coverageMapHeading: 'Mapa animado de cobertura — Local a Global',
    coverageMapSub: 'Seleccione una categoría para ver sus ciudades, fuentes oficiales y barras animadas de 5 días.',
    tierWeatherLabel: (name) => `Clima · ${name}`,
    allTiersHeading: 'Pronósticos por categoría',
    updatedPrefix: 'Clima actualizado',
    unitToggleAria: 'Unidad de temperatura',
    studioBadge: 'Estudio 92.7 FM',
    conditions: {
      sunny: 'Despejado y soleado',
      'clear-night': 'Noche despejada',
      'partly-cloudy': 'Parcialmente nublado',
      'partly-cloudy-night': 'Noche mayormente despejada',
      cloudy: 'Nublado',
      fog: 'Niebla y neblina',
      drizzle: 'Llovizna ligera',
      rain: 'Lluvias',
      storm: 'Tormentas eléctricas',
      snow: 'Nieve',
      wind: 'Ventoso',
    },
  },
  vi: {
    navLabel: 'Thời tiết',
    kicker: 'KCXU 92.7 FM · Bản tin Thời tiết Trực tiếp',
    pageTitle: 'Trung tâm Thời tiết',
    pageSubtitle:
      'Dự báo sinh động theo giờ, triển vọng 5 ngày và cảnh báo chính thức cho Địa phương (San Jose & Mendocino), Khu vực, Tiểu bang, Quốc gia và Quốc tế.',
    frontBarHeading: 'Thời tiết Trực tiếp',
    fullForecastLink: 'Xem dự báo sinh động 5 ngày',
    radarLink: 'Radar NOAA trực tiếp',
    sourcesFirstPrefix: 'Nguồn thời tiết chính thức:',
    officialSource: 'Dự báo chính thức',
    alertsHeading: (n) => `${n} cảnh báo thời tiết chính thức đang hiệu lực`,
    noAlertsNotice: 'Hiện không có cảnh báo nào từ Cơ quan Thời tiết Quốc gia NOAA.',
    highShort: 'Cao',
    lowShort: 'Thấp',
    windLabel: 'Gió',
    humidityLabel: 'Độ ẩm',
    precipLabel: 'Mưa',
    feelsLikeLabel: 'Cảm nhận',
    hourlyHeading: '8 giờ tới — Đài Địa phương',
    fiveDayHeading: 'Biên độ nhiệt 5 ngày',
    coverageMapHeading: 'Bản đồ Thời tiết Động — Từ Địa phương đến Quốc tế',
    coverageMapSub: 'Chọn danh mục để xem các thành phố, nguồn chính thức và biểu đồ nhiệt độ 5 ngày.',
    tierWeatherLabel: (name) => `Thời tiết ${name}`,
    allTiersHeading: 'Dự báo theo Chuyên mục',
    updatedPrefix: 'Cập nhật thời tiết',
    unitToggleAria: 'Đơn vị nhiệt độ',
    studioBadge: 'Đài 92.7 FM',
    conditions: {
      sunny: 'Nắng quang đãng',
      'clear-night': 'Đêm quang mây',
      'partly-cloudy': 'Có mây rải rác',
      'partly-cloudy-night': 'Đêm ít mây',
      cloudy: 'Nhiều mây',
      fog: 'Sương mù',
      drizzle: 'Mưa phùn nhẹ',
      rain: 'Mưa rào',
      storm: 'Dông bão',
      snow: 'Tuyết rơi',
      wind: 'Có gió mạnh',
    },
  },
  zh: {
    navLabel: '天气',
    kicker: 'KCXU 92.7 FM · 实时广播气象台',
    pageTitle: '气象中心',
    pageSubtitle:
      '覆盖本地（圣何塞与门多西诺）、区域、加州、全美及全球的动态天气预报、逐小时趋势、五日展望与官方预警。',
    frontBarHeading: '实时气象台',
    fullForecastLink: '查看完整动态五日预报',
    radarLink: 'NOAA 实时雷达',
    sourcesFirstPrefix: '官方气象来源：',
    officialSource: '官方预报',
    alertsHeading: (n) => `${n} 条生效中的官方气象预警`,
    noAlertsNotice: '目前追踪地区暂无美国国家气象局 (NOAA) 生效预警。',
    highShort: '高',
    lowShort: '低',
    windLabel: '风速',
    humidityLabel: '湿度',
    precipLabel: '降水',
    feelsLikeLabel: '体感',
    hourlyHeading: '未来 8 小时 — 本地演播室展望',
    fiveDayHeading: '5 日温度区间',
    coverageMapHeading: '动态气象覆盖图 — 从本地到全球',
    coverageMapSub: '选择任一栏目查看各城市实况、官方气象链接与五日动态温差条。',
    tierWeatherLabel: (name) => `${name}天气`,
    allTiersHeading: '按新闻栏目查看天气',
    updatedPrefix: '天气更新于',
    unitToggleAria: '温度单位',
    studioBadge: '92.7 FM 演播室',
    conditions: {
      sunny: '晴朗',
      'clear-night': '夜间晴朗',
      'partly-cloudy': '局部多云',
      'partly-cloudy-night': '夜间少云',
      cloudy: '多云阴天',
      fog: '雾霾与薄雾',
      drizzle: '小雨毛毛雨',
      rain: '阵雨',
      storm: '雷暴',
      snow: '降雪',
      wind: '大风',
    },
  },
  tl: {
    navLabel: 'Panahon',
    kicker: 'KCXU 92.7 FM · Live Broadcast Weather Desk',
    pageTitle: 'Sentro ng Panahon',
    pageSubtitle:
      'Mga animated na taya ng panahon, oras-oras na lagay, 5-araw na forecast, at opisyal na abiso para sa Lokal (San Jose at Mendocino), Rehiyonal, Estado, Pambansa, at Pandaigdig.',
    frontBarHeading: 'Live na Panahon',
    fullForecastLink: 'Buong animated na 5-araw na forecast',
    radarLink: 'NOAA Live Radar',
    sourcesFirstPrefix: 'Opisyal na Pinagmulan ng Panahon:',
    officialSource: 'Opisyal na forecast',
    alertsHeading: (n) => (n === 1 ? '1 Aktibong Opisyal na Abiso sa Panahon' : `${n} Aktibong Opisyal na Abiso sa Panahon`),
    noAlertsNotice: 'Walang aktibong abiso mula sa NOAA National Weather Service sa ngayon.',
    highShort: 'Taas',
    lowShort: 'Baba',
    windLabel: 'Hangin',
    humidityLabel: 'Halumigmig',
    precipLabel: 'Ulan',
    feelsLikeLabel: 'Pakiramdam',
    hourlyHeading: 'Susunod na 8 Oras — Lokal na Studio',
    fiveDayHeading: '5-Araw na Saklaw ng Temperatura',
    coverageMapHeading: 'Animated na Mapa ng Saklaw — Lokal hanggang Pandaigdig',
    coverageMapSub: 'Pumili ng kategorya upang tingnan ang mga lungsod, opisyal na source, at 5-araw na forecast.',
    tierWeatherLabel: (name) => `Panahon · ${name}`,
    allTiersHeading: 'Forecast ayon sa Kategorya',
    updatedPrefix: 'Na-update ang panahon',
    unitToggleAria: 'Yunit ng temperatura',
    studioBadge: 'Studio 92.7 FM',
    conditions: {
      sunny: 'Maaraw at Maaliwalas',
      'clear-night': 'Maaliwalas na Gabi',
      'partly-cloudy': 'Bahagyang Maulap',
      'partly-cloudy-night': 'Halos Maaliwalas na Gabi',
      cloudy: 'Maulap',
      fog: 'May Hamog',
      drizzle: 'Ambon',
      rain: 'Pag-ulan',
      storm: 'May Bagyo at Kidlat',
      snow: 'Niyebe',
      wind: 'Mahangin',
    },
  },
};

export function getConditionLabel(
  conditionKey: WeatherConditionKey,
  englishFallback: string,
  lang: Lang
): string {
  if (lang === 'en') return englishFallback || WEATHER_COPY.en.conditions[conditionKey];
  return WEATHER_COPY[lang].conditions[conditionKey] || englishFallback;
}
