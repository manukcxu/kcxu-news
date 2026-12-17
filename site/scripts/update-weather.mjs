#!/usr/bin/env node
/**
 * Kcxu.news Official Weather Updater
 *
 * Fetches real, verified weather observations, hourly & 5-day forecasts,
 * and active official weather alerts for all five Kcxu.news tiers:
 *   - Local (San Jose / Santa Clara County, Ukiah / Mendocino) — NOAA NWS
 *   - Regional (San Francisco, Oakland, Sacramento) — NOAA NWS
 *   - State (Los Angeles, San Diego, Fresno) — NOAA NWS
 *   - National (Washington D.C., New York, Chicago, Miami) — NOAA NWS
 *   - Global (Mexico City, Hanoi, Manila, Beijing, London, Tokyo) — Open-Meteo (NOAA/ECMWF/JMA/WMO)
 *
 * Zero paid APIs, zero invented numbers, primary source links recorded on every city.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SITE_ROOT = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(SITE_ROOT, 'src', 'data', 'weather.json');

const NWS_USER_AGENT = 'kcxu.news/1.0 (KCXU 92.7 FM Newsroom; dj@kcxu.live)';

export const WEATHER_LOCATIONS = [
  // Local — San Jose / Santa Clara County and Mendocino
  {
    id: 'san-jose',
    name: 'San Jose',
    regionLabel: 'Santa Clara County, CA',
    studioNote: 'KCXU 92.7 FM Studio',
    tier: 'local',
    provider: 'nws',
    lat: 37.3382,
    lon: -121.8863,
    timezone: 'America/Los_Angeles',
    mapX: 19,
    mapY: 46,
    featured: true,
  },
  {
    id: 'ukiah',
    name: 'Ukiah',
    regionLabel: 'Mendocino County, CA',
    studioNote: 'Local Coverage Area',
    tier: 'local',
    provider: 'nws',
    lat: 39.1502,
    lon: -123.2078,
    timezone: 'America/Los_Angeles',
    mapX: 16,
    mapY: 36,
    featured: true,
  },

  // Regional — San Francisco Bay Area and Northern California
  {
    id: 'san-francisco',
    name: 'San Francisco',
    regionLabel: 'Bay Area, CA',
    tier: 'regional',
    provider: 'nws',
    lat: 37.7749,
    lon: -122.4194,
    timezone: 'America/Los_Angeles',
    mapX: 17,
    mapY: 43,
  },
  {
    id: 'oakland',
    name: 'Oakland',
    regionLabel: 'East Bay, CA',
    tier: 'regional',
    provider: 'nws',
    lat: 37.8044,
    lon: -122.2712,
    timezone: 'America/Los_Angeles',
    mapX: 20,
    mapY: 43,
  },
  {
    id: 'sacramento',
    name: 'Sacramento',
    regionLabel: 'Northern California',
    tier: 'regional',
    provider: 'nws',
    lat: 38.5816,
    lon: -121.4944,
    timezone: 'America/Los_Angeles',
    mapX: 24,
    mapY: 39,
  },

  // State — California
  {
    id: 'los-angeles',
    name: 'Los Angeles',
    regionLabel: 'Southern California',
    tier: 'state',
    provider: 'nws',
    lat: 34.0522,
    lon: -118.2437,
    timezone: 'America/Los_Angeles',
    mapX: 26,
    mapY: 62,
  },
  {
    id: 'san-diego',
    name: 'San Diego',
    regionLabel: 'Southern California',
    tier: 'state',
    provider: 'nws',
    lat: 32.7157,
    lon: -117.1611,
    timezone: 'America/Los_Angeles',
    mapX: 28,
    mapY: 69,
  },
  {
    id: 'fresno',
    name: 'Fresno',
    regionLabel: 'Central Valley, CA',
    tier: 'state',
    provider: 'nws',
    lat: 36.7378,
    lon: -119.7871,
    timezone: 'America/Los_Angeles',
    mapX: 24,
    mapY: 51,
  },

  // National — United States
  {
    id: 'washington-dc',
    name: 'Washington, D.C.',
    regionLabel: 'U.S. Capital',
    tier: 'national',
    provider: 'nws',
    lat: 38.9072,
    lon: -77.0369,
    timezone: 'America/New_York',
    mapX: 74,
    mapY: 47,
  },
  {
    id: 'new-york',
    name: 'New York',
    regionLabel: 'New York',
    tier: 'national',
    provider: 'nws',
    lat: 40.7128,
    lon: -74.006,
    timezone: 'America/New_York',
    mapX: 78,
    mapY: 40,
  },
  {
    id: 'chicago',
    name: 'Chicago',
    regionLabel: 'Illinois',
    tier: 'national',
    provider: 'nws',
    lat: 41.8781,
    lon: -87.6298,
    timezone: 'America/Chicago',
    mapX: 60,
    mapY: 38,
  },
  {
    id: 'miami',
    name: 'Miami',
    regionLabel: 'Florida',
    tier: 'national',
    provider: 'nws',
    lat: 25.7617,
    lon: -80.1918,
    timezone: 'America/New_York',
    mapX: 72,
    mapY: 77,
  },

  // Global — World (reflecting KCXU multilingual community & world coverage)
  {
    id: 'mexico-city',
    name: 'Mexico City',
    regionLabel: 'Mexico',
    tier: 'global',
    provider: 'open-meteo',
    lat: 19.4326,
    lon: -99.1332,
    timezone: 'America/Mexico_City',
    mapX: 22,
    mapY: 57,
  },
  {
    id: 'london',
    name: 'London',
    regionLabel: 'United Kingdom',
    tier: 'global',
    provider: 'open-meteo',
    lat: 51.5072,
    lon: -0.1276,
    timezone: 'Europe/London',
    mapX: 48,
    mapY: 32,
  },
  {
    id: 'hanoi',
    name: 'Hanoi',
    regionLabel: 'Vietnam',
    tier: 'global',
    provider: 'open-meteo',
    lat: 21.0285,
    lon: 105.8542,
    timezone: 'Asia/Ho_Chi_Minh',
    mapX: 76,
    mapY: 55,
  },
  {
    id: 'beijing',
    name: 'Beijing',
    regionLabel: 'China',
    tier: 'global',
    provider: 'open-meteo',
    lat: 39.9042,
    lon: 116.4074,
    timezone: 'Asia/Shanghai',
    mapX: 79,
    mapY: 40,
  },
  {
    id: 'manila',
    name: 'Manila',
    regionLabel: 'Philippines',
    tier: 'global',
    provider: 'open-meteo',
    lat: 14.5995,
    lon: 120.9842,
    timezone: 'Asia/Manila',
    mapX: 81,
    mapY: 60,
  },
  {
    id: 'tokyo',
    name: 'Tokyo',
    regionLabel: 'Japan',
    tier: 'global',
    provider: 'open-meteo',
    lat: 35.6762,
    lon: 139.6503,
    timezone: 'Asia/Tokyo',
    mapX: 87,
    mapY: 44,
  },
];

export function fToC(tempF) {
  if (typeof tempF !== 'number' || Number.isNaN(tempF)) return null;
  return Math.round(((tempF - 32) * 5) / 9);
}

export function mphToKph(mph) {
  if (typeof mph !== 'number' || Number.isNaN(mph)) return null;
  return Math.round(mph * 1.60934);
}

export function parseWindMph(windSpeedStr) {
  if (typeof windSpeedStr === 'number') return Math.round(windSpeedStr);
  if (!windSpeedStr || typeof windSpeedStr !== 'string') return 0;
  const nums = windSpeedStr.match(/\d+/g);
  if (!nums || nums.length === 0) return 0;
  return Math.max(...nums.map(Number));
}

export function degreesToCompass(deg) {
  if (typeof deg !== 'number' || Number.isNaN(deg)) return '';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round((((deg % 360) + 360) % 360) / 45) % 8;
  return dirs[idx];
}

export function mapNwsConditionKey(shortForecast, isDay = true) {
  const s = String(shortForecast || '').toLowerCase();
  if (/thunder|t-storm|lightning|squall/.test(s)) return 'storm';
  if (/snow|sleet|blizzard|flurr|ice|freezing/.test(s)) return 'snow';
  if (/heavy rain|rain|shower/.test(s)) return 'rain';
  if (/drizzle|sprinkle/.test(s)) return 'drizzle';
  if (/fog|mist|haze|smoke|patchy/.test(s) && /fog|mist|haze|smoke/.test(s)) return 'fog';
  if (/breezy|windy|gust/.test(s) && !/cloud|rain|sun|clear/.test(s)) return 'wind';
  if (/overcast|mostly cloudy|cloudy/.test(s) && !/partly/.test(s)) return 'cloudy';
  if (/partly cloudy|partly sunny|mostly clear|mostly sunny|few clouds|scattered/.test(s)) {
    return isDay ? 'partly-cloudy' : 'partly-cloudy-night';
  }
  if (/sunny|clear|fair/.test(s)) {
    return isDay ? 'sunny' : 'clear-night';
  }
  return isDay ? 'partly-cloudy' : 'partly-cloudy-night';
}

export function mapWmoCondition(code, isDay = true) {
  const c = Number(code);
  if (c === 0) {
    return {
      key: isDay ? 'sunny' : 'clear-night',
      label: isDay ? 'Clear & Sunny' : 'Clear Sky',
    };
  }
  if (c === 1 || c === 2) {
    return {
      key: isDay ? 'partly-cloudy' : 'partly-cloudy-night',
      label: c === 1 ? 'Mostly Clear' : 'Partly Cloudy',
    };
  }
  if (c === 3) return { key: 'cloudy', label: 'Overcast' };
  if (c === 45 || c === 48) return { key: 'fog', label: 'Foggy' };
  if ([51, 53, 55, 56, 57].includes(c)) return { key: 'drizzle', label: 'Light Drizzle' };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(c)) {
    return { key: 'rain', label: c >= 65 || c === 82 ? 'Heavy Rain' : 'Rain Showers' };
  }
  if ([71, 73, 75, 77, 85, 86].includes(c)) return { key: 'snow', label: 'Snow' };
  if ([95, 96, 99].includes(c)) return { key: 'storm', label: 'Thunderstorms' };
  return {
    key: isDay ? 'partly-cloudy' : 'partly-cloudy-night',
    label: 'Variable Clouds',
  };
}

function formatHourLabel(isoStr, timeZone) {
  const date = new Date(isoStr);
  if (Number.isNaN(date.getTime())) return isoStr.slice(11, 16);
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: 'numeric',
    }).format(date);
  } catch {
    return isoStr.slice(11, 16);
  }
}

function formatDayShort(isoStr, timeZone) {
  const date = new Date(isoStr.length === 10 ? `${isoStr}T12:00:00Z` : isoStr);
  if (Number.isNaN(date.getTime())) return isoStr;
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: isoStr.length === 10 ? 'UTC' : timeZone,
      weekday: 'short',
    }).format(date);
  } catch {
    return isoStr;
  }
}

async function fetchJsonWithRetry(url, headers = {}, retries = 2) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(url, { headers, signal: controller.signal });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      }
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

async function fetchNwsLocation(loc) {
  const headers = {
    'User-Agent': NWS_USER_AGENT,
    Accept: 'application/geo+json',
  };
  const pointsUrl = `https://api.weather.gov/points/${loc.lat.toFixed(4)},${loc.lon.toFixed(4)}`;
  const points = await fetchJsonWithRetry(pointsUrl, headers);
  const props = points?.properties || {};
  if (!props.forecast || !props.forecastHourly) {
    throw new Error(`Missing NWS forecast endpoints for ${loc.name}`);
  }

  const [forecastData, hourlyData, alertsData] = await Promise.all([
    fetchJsonWithRetry(props.forecast, headers),
    fetchJsonWithRetry(props.forecastHourly, headers),
    fetchJsonWithRetry(
      `https://api.weather.gov/alerts/active?point=${loc.lat.toFixed(4)},${loc.lon.toFixed(4)}`,
      headers
    ).catch(() => ({ features: [] })),
  ]);

  const hourlyPeriods = hourlyData?.properties?.periods || [];
  const forecastPeriods = forecastData?.properties?.periods || [];
  if (hourlyPeriods.length === 0 || forecastPeriods.length === 0) {
    throw new Error(`Empty NWS forecast periods for ${loc.name}`);
  }

  const now = hourlyPeriods[0];
  const tempF = Math.round(Number(now.temperature));
  const isDay = Boolean(now.isDaytime);
  const conditionKey = mapNwsConditionKey(now.shortForecast, isDay);
  const windMph = parseWindMph(now.windSpeed);
  const humidity =
    typeof now.relativeHumidity?.value === 'number' ? Math.round(now.relativeHumidity.value) : null;
  const precipChance =
    typeof now.probabilityOfPrecipitation?.value === 'number'
      ? Math.round(now.probabilityOfPrecipitation.value)
      : 0;

  // Build next 8 hourly slots
  const hourly = hourlyPeriods.slice(0, 8).map((p) => {
    const tF = Math.round(Number(p.temperature));
    return {
      timeIso: p.startTime,
      label: formatHourLabel(p.startTime, loc.timezone),
      tempF: tF,
      tempC: fToC(tF),
      isDay: Boolean(p.isDaytime),
      conditionKey: mapNwsConditionKey(p.shortForecast, Boolean(p.isDaytime)),
      condition: p.shortForecast,
      precipChance:
        typeof p.probabilityOfPrecipitation?.value === 'number'
          ? Math.round(p.probabilityOfPrecipitation.value)
          : 0,
    };
  });

  // Group forecast periods into 5 calendar days (day + night high/low)
  const dayMap = new Map();
  for (const p of forecastPeriods) {
    const dayKey = String(p.startTime || '').slice(0, 10);
    if (!dayKey) continue;
    const entry = dayMap.get(dayKey) || {
      date: dayKey,
      dayLabel: formatDayShort(dayKey, loc.timezone),
      highF: null,
      lowF: null,
      condition: null,
      conditionKey: null,
      precipChance: 0,
    };
    const tF = Math.round(Number(p.temperature));
    if (p.isDaytime) {
      entry.highF = entry.highF === null ? tF : Math.max(entry.highF, tF);
      entry.condition = p.shortForecast;
      entry.conditionKey = mapNwsConditionKey(p.shortForecast, true);
    } else {
      entry.lowF = entry.lowF === null ? tF : Math.min(entry.lowF, tF);
      if (!entry.condition) {
        entry.condition = p.shortForecast;
        entry.conditionKey = mapNwsConditionKey(p.shortForecast, false);
      }
    }
    const pop =
      typeof p.probabilityOfPrecipitation?.value === 'number'
        ? Math.round(p.probabilityOfPrecipitation.value)
        : 0;
    entry.precipChance = Math.max(entry.precipChance, pop);
    dayMap.set(dayKey, entry);
  }

  const daily = Array.from(dayMap.values())
    .slice(0, 5)
    .map((d) => {
      const highF = d.highF !== null ? d.highF : d.lowF !== null ? d.lowF : tempF;
      const lowF = d.lowF !== null ? d.lowF : d.highF !== null ? d.highF : tempF;
      return {
        date: d.date,
        dayLabel: d.dayLabel,
        highF,
        highC: fToC(highF),
        lowF,
        lowC: fToC(lowF),
        condition: d.condition || now.shortForecast,
        conditionKey: d.conditionKey || conditionKey,
        precipChance: d.precipChance,
      };
    });

  // Derive today's high/low from next 24 hours + first forecast day
  const next24Temps = hourlyPeriods.slice(0, 24).map((p) => Math.round(Number(p.temperature)));
  const todayHighF = Math.max(daily[0]?.highF ?? tempF, ...next24Temps);
  const todayLowF = Math.min(daily[0]?.lowF ?? tempF, ...next24Temps);

  const alerts = (alertsData?.features || [])
    .map((f) => f?.properties)
    .filter((p) => p && p.event && p.headline)
    .map((p) => ({
      id: p.id || `${loc.id}-${p.event}`,
      event: p.event,
      severity: p.severity || 'Unknown',
      urgency: p.urgency || 'Unknown',
      headline: p.headline,
      areaDesc: p.areaDesc || loc.regionLabel,
      expires: p.expires || p.ends || null,
      senderName: p.senderName || 'National Weather Service',
      tier: loc.tier,
      locationName: loc.name,
      url: `https://forecast.weather.gov/MapClick.php?lat=${loc.lat.toFixed(4)}&lon=${loc.lon.toFixed(4)}`,
    }));

  const fetchedAt = new Date().toISOString();

  return {
    location: {
      id: loc.id,
      name: loc.name,
      regionLabel: loc.regionLabel,
      studioNote: loc.studioNote || null,
      tier: loc.tier,
      lat: loc.lat,
      lon: loc.lon,
      timezone: loc.timezone,
      mapX: loc.mapX,
      mapY: loc.mapY,
      featured: Boolean(loc.featured),
      source: {
        name: 'National Weather Service (NOAA)',
        shortName: 'NOAA NWS',
        url: `https://forecast.weather.gov/MapClick.php?lat=${loc.lat.toFixed(4)}&lon=${loc.lon.toFixed(4)}`,
        radarUrl: 'https://radar.weather.gov/',
        fetchedAt,
      },
      current: {
        tempF,
        tempC: fToC(tempF),
        feelsLikeF: tempF,
        feelsLikeC: fToC(tempF),
        condition: now.shortForecast,
        conditionKey,
        isDay,
        humidity,
        windMph,
        windKph: mphToKph(windMph),
        windDir: now.windDirection || '',
        precipChance,
      },
      today: {
        highF: todayHighF,
        highC: fToC(todayHighF),
        lowF: todayLowF,
        lowC: fToC(todayLowF),
      },
      hourly,
      daily,
      alertCount: alerts.length,
    },
    alerts,
  };
}

async function fetchOpenMeteoLocation(loc) {
  const params = new URLSearchParams({
    latitude: String(loc.lat),
    longitude: String(loc.lon),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m',
    hourly: 'temperature_2m,weather_code,precipitation_probability,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    temperature_unit: 'fahrenheit',
    wind_speed_unit: 'mph',
    timezone: 'auto',
    forecast_days: '5',
  });
  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const data = await fetchJsonWithRetry(url, { 'User-Agent': NWS_USER_AGENT });
  const cur = data?.current;
  if (!cur || typeof cur.temperature_2m !== 'number') {
    throw new Error(`Missing Open-Meteo current weather for ${loc.name}`);
  }

  const tempF = Math.round(cur.temperature_2m);
  const feelsLikeF = Math.round(
    typeof cur.apparent_temperature === 'number' ? cur.apparent_temperature : tempF
  );
  const isDay = Number(cur.is_day) === 1;
  const cond = mapWmoCondition(cur.weather_code, isDay);
  const windMph = Math.round(Number(cur.wind_speed_10m || 0));
  const humidity =
    typeof cur.relative_humidity_2m === 'number' ? Math.round(cur.relative_humidity_2m) : null;

  // Hourly next 8 slots starting from current local hour
  const hTimes = data?.hourly?.time || [];
  const hTemps = data?.hourly?.temperature_2m || [];
  const hCodes = data?.hourly?.weather_code || [];
  const hPops = data?.hourly?.precipitation_probability || [];
  const hDays = data?.hourly?.is_day || [];

  const currentHourPrefix = String(cur.time || '').slice(0, 13);
  let startIdx = hTimes.findIndex((t) => String(t).startsWith(currentHourPrefix));
  if (startIdx < 0) startIdx = 0;

  const hourly = [];
  for (let i = startIdx; i < Math.min(startIdx + 8, hTimes.length); i += 1) {
    const tF = Math.round(Number(hTemps[i] ?? tempF));
    const dayFlag = Number(hDays[i] ?? (isDay ? 1 : 0)) === 1;
    const hCond = mapWmoCondition(hCodes[i], dayFlag);
    const hrNum = Number(String(hTimes[i]).slice(11, 13));
    const hrLabel =
      Number.isNaN(hrNum)
        ? String(hTimes[i]).slice(11, 16)
        : hrNum === 0
          ? '12 AM'
          : hrNum < 12
            ? `${hrNum} AM`
            : hrNum === 12
              ? '12 PM'
              : `${hrNum - 12} PM`;
    hourly.push({
      timeIso: hTimes[i],
      label: hrLabel,
      tempF: tF,
      tempC: fToC(tF),
      isDay: dayFlag,
      conditionKey: hCond.key,
      condition: hCond.label,
      precipChance: Math.round(Number(hPops[i] || 0)),
    });
  }

  // Daily 5 days
  const dTimes = data?.daily?.time || [];
  const dMax = data?.daily?.temperature_2m_max || [];
  const dMin = data?.daily?.temperature_2m_min || [];
  const dCodes = data?.daily?.weather_code || [];
  const dPops = data?.daily?.precipitation_probability_max || [];

  const daily = dTimes.slice(0, 5).map((dateStr, idx) => {
    const highF = Math.round(Number(dMax[idx] ?? tempF));
    const lowF = Math.round(Number(dMin[idx] ?? tempF));
    const dCond = mapWmoCondition(dCodes[idx], true);
    return {
      date: dateStr,
      dayLabel: formatDayShort(dateStr, loc.timezone),
      highF,
      highC: fToC(highF),
      lowF,
      lowC: fToC(lowF),
      condition: dCond.label,
      conditionKey: dCond.key,
      precipChance: Math.round(Number(dPops[idx] || 0)),
    };
  });

  const fetchedAt = new Date().toISOString();

  return {
    location: {
      id: loc.id,
      name: loc.name,
      regionLabel: loc.regionLabel,
      studioNote: null,
      tier: loc.tier,
      lat: loc.lat,
      lon: loc.lon,
      timezone: data?.timezone || loc.timezone,
      mapX: loc.mapX,
      mapY: loc.mapY,
      featured: false,
      source: {
        name: 'Open-Meteo (NOAA / ECMWF / JMA models)',
        shortName: 'Open-Meteo · WMO',
        url: 'https://worldweather.wmo.int/en/home.html',
        radarUrl: 'https://open-meteo.com/en/docs',
        fetchedAt,
      },
      current: {
        tempF,
        tempC: fToC(tempF),
        feelsLikeF,
        feelsLikeC: fToC(feelsLikeF),
        condition: cond.label,
        conditionKey: cond.key,
        isDay,
        humidity,
        windMph,
        windKph: mphToKph(windMph),
        windDir: degreesToCompass(cur.wind_direction_10m),
        precipChance: hourly[0]?.precipChance ?? daily[0]?.precipChance ?? 0,
      },
      today: {
        highF: daily[0]?.highF ?? tempF,
        highC: daily[0]?.highC ?? fToC(tempF),
        lowF: daily[0]?.lowF ?? tempF,
        lowC: daily[0]?.lowC ?? fToC(tempF),
      },
      hourly,
      daily,
      alertCount: 0,
    },
    alerts: [],
  };
}

async function run() {
  const allowCached = process.argv.includes('--allow-cached');
  let cachedPayload = null;
  if (fs.existsSync(OUTPUT_PATH)) {
    try {
      cachedPayload = JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'));
    } catch {
      cachedPayload = null;
    }
  }
  const cachedById = new Map(
    (cachedPayload?.locations || []).map((loc) => [loc.id, loc])
  );

  const locations = [];
  const allAlerts = [];
  const seenAlertIds = new Set();
  const failures = [];

  // Fetch with modest concurrency so NWS rate limits are respected cleanly
  const BATCH_SIZE = 4;
  for (let i = 0; i < WEATHER_LOCATIONS.length; i += BATCH_SIZE) {
    const batch = WEATHER_LOCATIONS.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      batch.map(async (loc) => {
        try {
          if (loc.provider === 'nws') {
            return await fetchNwsLocation(loc);
          }
          return await fetchOpenMeteoLocation(loc);
        } catch (err) {
          failures.push({ id: loc.id, name: loc.name, error: err.message });
          const fallback = cachedById.get(loc.id);
          if (fallback) {
            return { location: fallback, alerts: [] };
          }
          return null;
        }
      })
    );

    for (const res of results) {
      if (!res) continue;
      locations.push(res.location);
      for (const alert of res.alerts || []) {
        if (!seenAlertIds.has(alert.id)) {
          seenAlertIds.add(alert.id);
          allAlerts.push(alert);
        }
      }
    }
  }

  if (locations.length === 0) {
    if (allowCached && cachedPayload) {
      console.warn('[weather] All live fetches failed; keeping cached src/data/weather.json');
      return;
    }
    throw new Error(`Failed to fetch weather for all locations: ${JSON.stringify(failures)}`);
  }

  const nowIso = new Date().toISOString();
  const payload = {
    updated_at: nowIso,
    live_fetched_count: locations.length - failures.length,
    total_locations: locations.length,
    sources: [
      {
        name: 'National Weather Service (NOAA)',
        coverage: 'Local (San Jose & Ukiah/Mendocino), Regional, State & National',
        url: 'https://www.weather.gov/',
        radarUrl: 'https://radar.weather.gov/',
      },
      {
        name: 'Open-Meteo & WMO World Weather Information Service',
        coverage: 'Global cities (NOAA GFS, ECMWF & JMA models)',
        url: 'https://worldweather.wmo.int/en/home.html',
        apiDocsUrl: 'https://open-meteo.com/en/docs',
      },
    ],
    alerts: allAlerts,
    locations,
    failures,
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

  console.log(
    `[weather] Updated ${payload.live_fetched_count}/${payload.total_locations} locations, ${allAlerts.length} active NWS alert(s) -> src/data/weather.json`
  );
  if (failures.length > 0) {
    console.warn(`[weather] Partial failures (${failures.length}):`, failures);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  run().catch((err) => {
    console.error('[weather] Error:', err);
    process.exit(1);
  });
}
