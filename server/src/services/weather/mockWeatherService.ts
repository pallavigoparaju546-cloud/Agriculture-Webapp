import { WeatherData, WeatherCurrent, WeatherForecastDay, WeatherCondition } from '../../types';

/**
 * Mock Weather Service — used in DEMO_MODE or when weather API key is missing.
 *
 * Provides realistic weather data that exercises the weather-aware advisory
 * engine, including a rain warning scenario to demonstrate the core feature.
 */

// Demo scenario: rain expected soon — to demonstrate the "WAIT" advisory
const DEMO_WEATHER: WeatherData = {
  current: {
    temperature: 28.4,
    feelsLike: 31.2,
    humidity: 78,
    windSpeed: 3.1,
    windDirection: 180,
    visibility: 8000,
    condition: {
      id: 803,
      main: 'Clouds',
      description: 'broken clouds',
      icon: '04d',
    },
    rainProbability: 72, // High rain probability — triggers "WAIT" advisory
    rainfall1h: 0,
    timestamp: Math.floor(Date.now() / 1000),
    locationName: 'Demo Location (Pune, MH)',
    isDemo: true,
  },
  forecast: [
    {
      date: getTodayDate(1),
      tempMin: 22,
      tempMax: 30,
      humidity: 65,
      windSpeed: 2.5,
      rainProbability: 25,
      rainfall: 0,
      condition: {
        id: 801,
        main: 'Clouds',
        description: 'few clouds',
        icon: '02d',
      },
    },
    {
      date: getTodayDate(2),
      tempMin: 21,
      tempMax: 29,
      humidity: 60,
      windSpeed: 2.0,
      rainProbability: 15,
      condition: {
        id: 800,
        main: 'Clear',
        description: 'clear sky',
        icon: '01d',
      },
    },
    {
      date: getTodayDate(3),
      tempMin: 23,
      tempMax: 31,
      humidity: 55,
      windSpeed: 1.8,
      rainProbability: 10,
      condition: {
        id: 800,
        main: 'Clear',
        description: 'clear sky',
        icon: '01d',
      },
    },
    {
      date: getTodayDate(4),
      tempMin: 24,
      tempMax: 33,
      humidity: 50,
      windSpeed: 2.2,
      rainProbability: 20,
      condition: {
        id: 801,
        main: 'Clouds',
        description: 'few clouds',
        icon: '02d',
      },
    },
  ],
  fetchedAt: new Date().toISOString(),
  isDemo: true,
};

export async function getMockWeather(
  _latitude?: number,
  _longitude?: number,
  _city?: string
): Promise<WeatherData> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 300));
  
  return {
    ...DEMO_WEATHER,
    current: {
      ...DEMO_WEATHER.current,
      timestamp: Math.floor(Date.now() / 1000),
    },
    fetchedAt: new Date().toISOString(),
  };
}

function getTodayDate(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
}
