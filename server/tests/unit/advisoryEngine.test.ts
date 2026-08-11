import { describe, it, expect } from 'vitest';
import { generateWeatherAwareAdvisory } from '../../src/services/advisory/advisoryEngine';
import { WEATHER_RULES } from '../../src/services/advisory/weatherRules';
import { DiagnosisResult, WeatherData } from '../../src/types';

// ============================================================
// Test Fixtures
// ============================================================

function makeDiagnosis(overrides: Partial<DiagnosisResult> = {}): DiagnosisResult {
  return {
    crop: 'Tomato',
    probable_issue: 'Early Blight',
    confidence: 85,
    confidenceLevel: 'high',
    severity: 'moderate',
    symptoms: ['spots on leaves'],
    possible_causes: ['fungal infection'],
    recommended_actions: ['remove affected leaves'],
    prevention: ['crop rotation'],
    treatment_guidance: 'Apply approved fungicide.',
    follow_up: ['monitor for 48 hours'],
    isDemo: true,
    ...overrides,
  };
}

function makeWeather(overrides: Partial<WeatherData['current']> = {}): WeatherData {
  return {
    current: {
      temperature: 25,
      feelsLike: 26,
      humidity: 60,
      windSpeed: 2,
      windDirection: 180,
      visibility: 10000,
      condition: { id: 800, main: 'Clear', description: 'clear sky', icon: '01d' },
      rainProbability: 10,
      timestamp: Date.now(),
      locationName: 'Test Location',
      isDemo: true,
      ...overrides,
    },
    forecast: [
      {
        date: '2024-01-02',
        tempMin: 18,
        tempMax: 28,
        humidity: 55,
        windSpeed: 1.5,
        rainProbability: 10,
        condition: { id: 800, main: 'Clear', description: 'clear sky', icon: '01d' },
      },
    ],
    fetchedAt: new Date().toISOString(),
    isDemo: true,
  };
}

// ============================================================
// Weather Advisory Tests
// ============================================================

describe('generateWeatherAwareAdvisory', () => {
  describe('Rain Risk Tests', () => {
    it('should return WAIT when rain probability is high', () => {
      const diagnosis = makeDiagnosis();
      const weather = makeWeather({ rainProbability: 80 });

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(advisory.treatmentSuitability).toBe('wait');
      expect(advisory.doNotApplyReasons.length).toBeGreaterThan(0);
      expect(advisory.risks.some((r) => r.type === 'rain')).toBe(true);
    });

    it('should return CAUTION when rain probability is moderate', () => {
      const diagnosis = makeDiagnosis();
      const weather = makeWeather({ rainProbability: 50 });

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(['caution', 'wait']).toContain(advisory.treatmentSuitability);
    });

    it('should return SUITABLE when rain probability is low', () => {
      const diagnosis = makeDiagnosis();
      const weather = makeWeather({ rainProbability: 10, windSpeed: 1 });

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(advisory.treatmentSuitability).toBe('suitable');
      expect(advisory.doNotApplyReasons.length).toBe(0);
    });

    it('should detect current rainfall and mark as high risk', () => {
      const diagnosis = makeDiagnosis();
      const weather = makeWeather({ rainfall1h: 3, rainProbability: 90 });

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(advisory.treatmentSuitability).toMatch(/wait|unsafe/);
    });
  });

  describe('Wind Risk Tests', () => {
    it('should warn when wind speed is above unsafe threshold', () => {
      const diagnosis = makeDiagnosis();
      const weather = makeWeather({ windSpeed: 6 }); // Above 5.5 m/s threshold

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(advisory.risks.some((r) => r.type === 'wind' && r.level === 'high')).toBe(true);
      expect(advisory.treatmentSuitability).toMatch(/wait|unsafe/);
    });

    it('should show caution for moderate wind speed', () => {
      const diagnosis = makeDiagnosis();
      const weather = makeWeather({ windSpeed: 4, rainProbability: 10 });

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(advisory.risks.some((r) => r.type === 'wind')).toBe(true);
      expect(advisory.risks.find((r) => r.type === 'wind')?.level).toBe('medium');
    });

    it('should be suitable when wind speed is low', () => {
      const diagnosis = makeDiagnosis();
      const weather = makeWeather({ windSpeed: 1.5, rainProbability: 5 });

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(advisory.risks.some((r) => r.type === 'wind')).toBe(false);
    });
  });

  describe('Temperature Risk Tests', () => {
    it('should warn against extreme heat', () => {
      const diagnosis = makeDiagnosis();
      const weather = makeWeather({ temperature: 40, rainProbability: 5, windSpeed: 1 });

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(advisory.risks.some((r) => r.type === 'heat' && r.level === 'high')).toBe(true);
    });

    it('should warn about high heat with caution', () => {
      const diagnosis = makeDiagnosis();
      const weather = makeWeather({ temperature: 34, rainProbability: 5, windSpeed: 1 });

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      const heatRisk = advisory.risks.find((r) => r.type === 'heat');
      expect(heatRisk).toBeDefined();
      expect(heatRisk?.level).toBe('medium');
    });

    it('should be suitable in ideal temperature range', () => {
      const diagnosis = makeDiagnosis();
      const weather = makeWeather({ temperature: 22, rainProbability: 5, windSpeed: 1 });

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(advisory.risks.some((r) => r.type === 'heat')).toBe(false);
    });
  });

  describe('Low Confidence Tests', () => {
    it('should add expert consultation precaution for low confidence diagnosis', () => {
      const diagnosis = makeDiagnosis({ confidenceLevel: 'low', confidence: 35 });
      const weather = makeWeather();

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(
        advisory.specialPrecautions.some((p) =>
          p.toLowerCase().includes('expert') || p.toLowerCase().includes('consult')
        )
      ).toBe(true);
    });

    it('should add expert consultation precaution for insufficient confidence', () => {
      const diagnosis = makeDiagnosis({ confidenceLevel: 'insufficient', confidence: 20 });
      const weather = makeWeather();

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(advisory.specialPrecautions.length).toBeGreaterThan(0);
    });
  });

  describe('No Weather Data Tests', () => {
    it('should return caution when weather data is unavailable', () => {
      const diagnosis = makeDiagnosis();

      const advisory = generateWeatherAwareAdvisory(diagnosis, undefined);

      expect(advisory.treatmentSuitability).toBe('caution');
      expect(advisory.suitabilityReason).toContain('Weather data is unavailable');
    });
  });

  describe('Multiple Risk Tests', () => {
    it('should return UNSAFE when multiple high-risk conditions exist', () => {
      const diagnosis = makeDiagnosis();
      const weather = makeWeather({
        windSpeed: 6,         // High wind risk
        rainProbability: 80,  // High rain risk
      });

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(advisory.treatmentSuitability).toBe('unsafe');
    });
  });

  describe('Next Suitable Window Tests', () => {
    it('should provide next suitable window when current conditions are bad', () => {
      const diagnosis = makeDiagnosis();
      const weather: WeatherData = {
        current: makeWeather({ rainProbability: 80 }).current,
        forecast: [
          {
            date: '2024-01-01',
            tempMin: 22,
            tempMax: 30,
            humidity: 75,
            windSpeed: 4, // Still too windy today
            rainProbability: 80, // Still raining
            condition: { id: 500, main: 'Rain', description: 'rain', icon: '10d' },
          },
          {
            date: '2024-01-02',
            tempMin: 20,
            tempMax: 28,
            humidity: 55,
            windSpeed: 1.5, // Good wind
            rainProbability: 15, // Low rain
            condition: { id: 800, main: 'Clear', description: 'clear sky', icon: '01d' },
          },
        ],
        fetchedAt: new Date().toISOString(),
        isDemo: true,
      };

      const advisory = generateWeatherAwareAdvisory(diagnosis, weather);

      expect(advisory.nextSuitableWindow).toBeDefined();
      expect(advisory.nextSuitableWindow?.startTime).toBeDefined();
    });
  });
});

// ============================================================
// Weather Rules Threshold Tests
// ============================================================

describe('WEATHER_RULES thresholds', () => {
  it('should have rain probability high risk threshold above caution threshold', () => {
    expect(WEATHER_RULES.rain.probabilityHighRisk).toBeGreaterThan(
      WEATHER_RULES.rain.probabilityCautionRisk
    );
  });

  it('should have unsafe wind speed above caution wind speed', () => {
    expect(WEATHER_RULES.wind.unsafeWindSpeedMs).toBeGreaterThan(
      WEATHER_RULES.wind.cautionWindSpeedMs
    );
  });

  it('should have extreme heat above high heat', () => {
    expect(WEATHER_RULES.temperature.extremeHeatCelsius).toBeGreaterThan(
      WEATHER_RULES.temperature.highHeatCelsius
    );
  });

  it('should have morning window start before end', () => {
    expect(WEATHER_RULES.timing.morningWindowStart).toBeLessThan(
      WEATHER_RULES.timing.morningWindowEnd
    );
  });
});
