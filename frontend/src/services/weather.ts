import { cached, type CacheEntry } from "./readCache";
export type Place = { label: string; latitude: number; longitude: number };
type City = Omit<Place, "label"> & {
  name: string;
  admin1?: string;
  country?: string;
};
type Values = (number | null)[];
export type Forecast = {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number | null;
    relative_humidity_2m: number | null;
    apparent_temperature: number | null;
    weather_code: number | null;
    wind_speed_10m: number | null;
    is_day: number;
  };
  hourly: {
    time: string[];
    temperature_2m: Values;
    weather_code: Values;
    precipitation_probability: Values;
    is_day: Values;
  };
  daily: {
    time: string[];
    temperature_2m_max: Values;
    temperature_2m_min: Values;
    weather_code: Values;
    sunrise: (string | null)[];
    sunset: (string | null)[];
    uv_index_max: Values;
  };
};
async function request<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
    credentials: "omit",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw new Error("Weather service unavailable");
  return response.json();
}
const cities = new Map<string, CacheEntry<Place[]>>();
export function findCities(name: string, signal: AbortSignal) {
  return cached(
    cities,
    name.trim().toLowerCase(),
    signal,
    (shared) => searchCities(name.trim(), shared),
    300_000,
    12,
  );
}
async function searchCities(name: string, signal: AbortSignal) {
  const { results } = await request<{ results?: City[] }>(
    `https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name, count: "6", language: "en" })}`,
    signal,
  );
  return (results ?? []).map(
    ({ latitude, longitude, name, admin1, country }) => ({
      latitude,
      longitude,
      label: [...new Set([name, admin1, country].filter(Boolean))].join(", "),
    }),
  );
}
export type AirQuality = {
  time: string;
  us_aqi: number;
  pm2_5: number | null;
  pm10: number | null;
};
const airCache = new Map<string, { expires: number; data: AirQuality }>();
export async function airQuality(place: Place, signal: AbortSignal) {
  const params = new URLSearchParams({
    latitude: place.latitude.toFixed(2),
    longitude: place.longitude.toFixed(2),
    timezone: "auto",
    current: "us_aqi,pm2_5,pm10",
  }).toString();
  const hit = airCache.get(params);
  if (hit && hit.expires > Date.now()) return hit.data;
  const { current } = await request<{ current: AirQuality }>(
    `https://air-quality-api.open-meteo.com/v1/air-quality?${params}`,
    signal,
  );
  if (!current?.time || !Number.isFinite(current.us_aqi) || current.us_aqi < 0)
    throw new Error("Missing AQI");
  if (airCache.size >= 12) airCache.clear();
  airCache.set(params, { expires: Date.now() + 600000, data: current });
  return current;
}
const cache = new Map<string, { expires: number; data: Forecast }>();
export async function forecast(place: Place, signal: AbortSignal) {
  const params = new URLSearchParams({
    latitude: place.latitude.toFixed(2),
    longitude: place.longitude.toFixed(2),
    timezone: "auto",
    forecast_days: "7",
    current:
      "temperature_2m,apparent_temperature,weather_code,is_day,relative_humidity_2m,wind_speed_10m",
    hourly: "temperature_2m,weather_code,precipitation_probability,is_day",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max",
  });
  const key = params.toString();
  const hit = cache.get(key);
  if (hit && Date.now() < hit.expires) return hit.data;
  const data = await request<Forecast>(
    `https://api.open-meteo.com/v1/forecast?${key}`,
    signal,
  );
  if (
    !data.current?.time ||
    !data.hourly?.time?.length ||
    data.daily?.time?.length !== 7
  )
    throw new Error("Incomplete weather data");
  for (const [id, item] of cache)
    if (item.expires <= Date.now()) cache.delete(id);
  if (cache.size >= 12) cache.clear();
  cache.set(key, { expires: Date.now() + 600000, data });
  return data;
}
export function condition(code: number | null, day: number | null = 1) {
  if (code == null) return ["—", "Unavailable", "cloud"];
  if (code === 0)
    return day ? ["☀️", "Clear sky", "sun"] : ["🌙", "Clear night", "night"];
  if (code <= 2)
    return [
      day ? "🌤️" : "☁️",
      code === 1 ? "Mostly clear" : "Partly cloudy",
      "cloud",
    ];
  if (code === 3) return ["☁️", "Overcast", "cloud"];
  if (code <= 48) return ["🌫️", "Fog", "cloud"];
  if (code >= 95) return ["⛈️", "Thunderstorms", "rain"];
  if ((code >= 71 && code <= 77) || code >= 85) return ["❄️", "Snow", "snow"];
  if ([56, 57, 66, 67].includes(code))
    return ["🌧️", "Freezing precipitation", "rain"];
  return [
    "🌧️",
    code < 56 ? "Drizzle" : code >= 80 ? "Showers" : "Rain",
    "rain",
  ];
}
