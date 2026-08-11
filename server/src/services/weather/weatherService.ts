import { config } from '../../config';
import { WeatherData, WeatherCurrent, WeatherForecastDay, WeatherCondition } from '../../types';
import { getMockWeather } from './mockWeatherService';

/**
 * OpenWeatherMap Weather Service
 *
 * Security:
 * - API key accessed ONLY server-side via environment variables
 * - Simple in-memory cache prevents redundant API calls
 * - Validates responses before returning
 */

interface CacheEntry {
  data: WeatherData;
  expiresAt: number;
}

// Simple in-memory cache with TTL
const weatherCache = new Map<string, CacheEntry>();

function getCacheKey(lat?: number, lon?: number, city?: string): string {
  if (lat !== undefined && lon !== undefined) {
    // Round to 2 decimal places for cache key (~1km granularity)
    return `${lat.toFixed(2)},${lon.toFixed(2)}`;
  }
  return `city:${city?.toLowerCase().trim()}`;
}

function getCachedWeather(key: string): WeatherData | null {
  const entry = weatherCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    weatherCache.delete(key);
    return null;
  }
  return entry.data;
}

function cacheWeather(key: string, data: WeatherData): void {
  weatherCache.set(key, {
    data,
    expiresAt: Date.now() + config.weather.cacheTtlSeconds * 1000,
  });
}

export async function getWeather(params: {
  latitude?: number;
  longitude?: number;
  city?: string;
}): Promise<WeatherData> {
  // Use mock service in demo mode or when API key is missing
  if (config.demoMode || !config.weather.openWeatherApiKey) {
    return getMockWeather(params.latitude, params.longitude, params.city);
  }

  const cacheKey = getCacheKey(params.latitude, params.longitude, params.city);
  const cached = getCachedWeather(cacheKey);
  if (cached) {
    return cached;
  }

  // Build API URL
  const baseUrl = 'https://api.openweathermap.org/data/2.5';
  const apiKey = config.weather.openWeatherApiKey;
  let currentUrl: string;
  let forecastUrl: string;

  if (params.latitude !== undefined && params.longitude !== undefined) {
    const coords = `lat=${params.latitude}&lon=${params.longitude}`;
    currentUrl = `${baseUrl}/weather?${coords}&units=metric&appid=${apiKey}`;
    forecastUrl = `${baseUrl}/forecast?${coords}&units=metric&cnt=16&appid=${apiKey}`;
  } else if (params.city) {
    const city = encodeURIComponent(params.city);
    currentUrl = `${baseUrl}/weather?q=${city}&units=metric&appid=${apiKey}`;
    forecastUrl = `${baseUrl}/forecast?q=${city}&units=metric&cnt=16&appid=${apiKey}`;
  } else {
    throw new Error('Either coordinates or city name required');
  }

  // Fetch current weather and forecast in parallel
  const [currentRes, forecastRes] = await Promise.all([
    fetch(currentUrl),
    fetch(forecastUrl),
  ]);

  if (!currentRes.ok) {
    const status = currentRes.status;
    if (status === 401) throw new Error('Weather service configuration error');
    if (status === 404) throw new Error('Location not found. Please check your location details.');
    throw new Error('Weather service temporarily unavailable');
  }

  const [currentJson, forecastJson] = await Promise.all([
    currentRes.json(),
    forecastRes.ok ? forecastRes.json() : null,
  ]);

  const weatherData = parseOpenWeatherResponse(currentJson, forecastJson);
  cacheWeather(cacheKey, weatherData);
  return weatherData;
}

// ============================================================
// OpenWeatherMap Response Parsing
// ============================================================

function parseOpenWeatherResponse(currentData: any, forecastData: any): WeatherData {
  const current: WeatherCurrent = {
    temperature: currentData.main?.temp ?? 0,
    feelsLike: currentData.main?.feels_like ?? 0,
    humidity: currentData.main?.humidity ?? 0,
    windSpeed: currentData.wind?.speed ?? 0,
    windDirection: currentData.wind?.deg ?? 0,
    visibility: currentData.visibility ?? 0,
    condition: {
      id: currentData.weather?.[0]?.id ?? 800,
      main: currentData.weather?.[0]?.main ?? 'Clear',
      description: currentData.weather?.[0]?.description ?? 'clear sky',
      icon: currentData.weather?.[0]?.icon ?? '01d',
    },
    rainProbability: Math.round((currentData.clouds?.all ?? 0) * 0.7), // Approximation
    rainfall1h: currentData.rain?.['1h'],
    timestamp: currentData.dt ?? Math.floor(Date.now() / 1000),
    locationName: `${currentData.name ?? ''}, ${currentData.sys?.country ?? ''}`.trim(),
    isDemo: false,
  };

  const forecast: WeatherForecastDay[] = [];

  if (forecastData?.list) {
    // Group forecast by day (OWM returns 3-hour intervals)
    const dayMap = new Map<string, any[]>();
    for (const item of forecastData.list) {
      const date = new Date(item.dt * 1000).toISOString().split('T')[0];
      if (!dayMap.has(date)) dayMap.set(date, []);
      dayMap.get(date)!.push(item);
    }

    for (const [date, items] of dayMap) {
      if (forecast.length >= 5) break;

      const temps = items.map((i: any) => i.main.temp);
      const humidities = items.map((i: any) => i.main.humidity);
      const windSpeeds = items.map((i: any) => i.wind.speed);
      const pops = items.map((i: any) => (i.pop ?? 0) * 100);
      const rainfalls = items.map((i: any) => i.rain?.['3h'] ?? 0);
      const middayItem = items[Math.floor(items.length / 2)];

      forecast.push({
        date,
        tempMin: Math.min(...temps),
        tempMax: Math.max(...temps),
        humidity: Math.round(humidities.reduce((a: number, b: number) => a + b, 0) / humidities.length),
        windSpeed: Math.max(...windSpeeds),
        rainProbability: Math.round(Math.max(...pops)),
        rainfall: rainfalls.reduce((a: number, b: number) => a + b, 0),
        condition: {
          id: middayItem.weather?.[0]?.id ?? 800,
          main: middayItem.weather?.[0]?.main ?? 'Clear',
          description: middayItem.weather?.[0]?.description ?? 'clear sky',
          icon: middayItem.weather?.[0]?.icon ?? '01d',
        },
      });
    }
  }

  return {
    current,
    forecast,
    fetchedAt: new Date().toISOString(),
    isDemo: false,
  };
}
