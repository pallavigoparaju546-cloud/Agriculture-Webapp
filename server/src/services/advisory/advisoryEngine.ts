import {
  WeatherData,
  DiagnosisResult,
  WeatherAwareAdvisory,
  TreatmentSuitability,
  WeatherRisk,
  TreatmentWindow,
} from '../../types';
import { WEATHER_RULES } from './weatherRules';

/**
 * Weather-Aware Advisory Engine
 *
 * This service combines crop diagnosis results with real-time weather data
 * to generate actionable, weather-informed treatment timing recommendations.
 *
 * It does NOT rely on AI to generate treatment timing — it uses a
 * deterministic, configurable rules layer (weatherRules.ts).
 */

export function generateWeatherAwareAdvisory(
  diagnosis: DiagnosisResult,
  weather?: WeatherData
): WeatherAwareAdvisory {
  if (!weather) {
    return {
      treatmentSuitability: 'caution',
      suitabilityReason: 'Weather data is unavailable. Please check local conditions before applying any treatment.',
      risks: [],
      doNotApplyReasons: [],
      specialPrecautions: ['Check local weather forecast before any treatment application.'],
      weatherSummaryForFarmer: 'Weather information could not be retrieved. Please check conditions locally.',
    };
  }

  const { current, forecast } = weather;
  const rules = WEATHER_RULES;
  const risks: WeatherRisk[] = [];
  const doNotApplyReasons: string[] = [];
  const specialPrecautions: string[] = [];

  // ---- Analyze rain risk ----
  const rainRisk = analyzeRainRisk(current, forecast, rules);
  if (rainRisk) risks.push(rainRisk);

  // ---- Analyze wind risk ----
  const windRisk = analyzeWindRisk(current.windSpeed, rules);
  if (windRisk) risks.push(windRisk);

  // ---- Analyze temperature risk ----
  const tempRisk = analyzeTemperatureRisk(current.temperature, rules);
  if (tempRisk) risks.push(tempRisk);

  // ---- Analyze humidity risk ----
  const humidityRisk = analyzeHumidityRisk(current.humidity, rules);
  if (humidityRisk) risks.push(humidityRisk);

  // ---- Collect do-not-apply reasons ----
  const highRisks = risks.filter((r) => r.level === 'high');
  for (const risk of highRisks) {
    doNotApplyReasons.push(risk.message);
  }

  // ---- Add precautions for medium risks ----
  const mediumRisks = risks.filter((r) => r.level === 'medium');
  for (const risk of mediumRisks) {
    specialPrecautions.push(risk.message);
  }

  // ---- Add low confidence precaution ----
  if (diagnosis.confidenceLevel === 'low' || diagnosis.confidenceLevel === 'insufficient') {
    specialPrecautions.push(
      'Diagnosis confidence is low. Consider consulting an agricultural expert before applying treatment.'
    );
  }

  // ---- Determine overall suitability ----
  const { suitability, reason } = determineSuitability(risks, doNotApplyReasons);

  // ---- Find next suitable window ----
  const nextWindow =
    suitability !== 'suitable' ? findNextSuitableWindow(forecast, rules) : undefined;

  // ---- Weather summary for farmer ----
  const weatherSummary = buildWeatherSummary(current, forecast);

  return {
    treatmentSuitability: suitability,
    suitabilityReason: reason,
    risks,
    nextSuitableWindow: nextWindow,
    doNotApplyReasons,
    specialPrecautions,
    weatherSummaryForFarmer: weatherSummary,
  };
}

// ============================================================
// Risk Analysis Functions
// ============================================================

function analyzeRainRisk(
  current: WeatherData['current'],
  forecast: WeatherData['forecast'],
  rules: typeof WEATHER_RULES
): WeatherRisk | null {
  // Check current rainfall
  if (current.rainfall1h && current.rainfall1h >= rules.rain.recentRainfallMmHigh) {
    return {
      type: 'rain',
      level: 'high',
      message: `Currently raining (${current.rainfall1h.toFixed(1)} mm/h). Do not apply foliar treatment now.`,
    };
  }

  // Check next 6 hours forecast rain probability
  const next6HoursForecasts = forecast.slice(0, 2); // Approximation (each forecast slot ≈ 3h)
  const maxRainProbNext6h = Math.max(...next6HoursForecasts.map((f) => f.rainProbability), 0);

  if (maxRainProbNext6h >= rules.rain.probabilityHighRisk) {
    return {
      type: 'rain',
      level: 'high',
      message: `Rain risk: HIGH (${maxRainProbNext6h}% chance in the next few hours). Applying treatment now may reduce effectiveness.`,
    };
  }

  if (current.rainProbability >= rules.rain.probabilityCautionRisk) {
    return {
      type: 'rain',
      level: 'medium',
      message: `Rain chance: MODERATE (${current.rainProbability}%). Consider waiting for clearer conditions.`,
    };
  }

  if (current.rainfall1h && current.rainfall1h >= rules.rain.recentRainfallMmLow) {
    return {
      type: 'rain',
      level: 'low',
      message: `Light rain detected recently. Ensure leaf surfaces are dry before applying treatment.`,
    };
  }

  return null;
}

function analyzeWindRisk(
  windSpeedMs: number,
  rules: typeof WEATHER_RULES
): WeatherRisk | null {
  if (windSpeedMs >= rules.wind.unsafeWindSpeedMs) {
    return {
      type: 'wind',
      level: 'high',
      message: `Wind speed: HIGH (${(windSpeedMs * 3.6).toFixed(0)} km/h). Spraying in these conditions causes drift and uneven coverage.`,
    };
  }

  if (windSpeedMs >= rules.wind.cautionWindSpeedMs) {
    return {
      type: 'wind',
      level: 'medium',
      message: `Wind speed: MODERATE (${(windSpeedMs * 3.6).toFixed(0)} km/h). Spray carefully to minimize drift.`,
    };
  }

  return null;
}

function analyzeTemperatureRisk(
  tempC: number,
  rules: typeof WEATHER_RULES
): WeatherRisk | null {
  if (tempC >= rules.temperature.extremeHeatCelsius) {
    return {
      type: 'heat',
      level: 'high',
      message: `Extreme heat (${tempC.toFixed(0)}°C). Application may stress plants and reduce product effectiveness. Wait for cooler conditions.`,
    };
  }

  if (tempC >= rules.temperature.highHeatCelsius) {
    return {
      type: 'heat',
      level: 'medium',
      message: `High temperature (${tempC.toFixed(0)}°C). Apply treatment early morning or late afternoon.`,
    };
  }

  if (tempC <= rules.temperature.coldThresholdCelsius) {
    return {
      type: 'cold',
      level: 'medium',
      message: `Cool conditions (${tempC.toFixed(0)}°C). Some treatments work less effectively in low temperatures.`,
    };
  }

  return null;
}

function analyzeHumidityRisk(
  humidity: number,
  rules: typeof WEATHER_RULES
): WeatherRisk | null {
  if (humidity < rules.humidity.tooLowForSprayPercent) {
    return {
      type: 'heat',
      level: 'medium',
      message: `Very low humidity (${humidity}%). Spray may evaporate quickly — apply during cooler, higher-humidity periods.`,
    };
  }

  return null;
}

// ============================================================
// Suitability Determination
// ============================================================

function determineSuitability(
  risks: WeatherRisk[],
  doNotApplyReasons: string[]
): { suitability: TreatmentSuitability; reason: string } {
  const highRiskCount = risks.filter((r) => r.level === 'high').length;
  const mediumRiskCount = risks.filter((r) => r.level === 'medium').length;

  if (highRiskCount >= 2) {
    return {
      suitability: 'unsafe',
      reason: 'Multiple high-risk weather conditions make treatment application unsafe right now.',
    };
  }

  if (highRiskCount === 1) {
    return {
      suitability: 'wait',
      reason: doNotApplyReasons[0] ?? 'Weather conditions are not suitable for treatment right now.',
    };
  }

  if (mediumRiskCount >= 2) {
    return {
      suitability: 'caution',
      reason: 'Several weather conditions require care. Proceed with caution if you must apply treatment.',
    };
  }

  if (mediumRiskCount === 1) {
    return {
      suitability: 'caution',
      reason: risks.find((r) => r.level === 'medium')?.message ?? 'Proceed with care.',
    };
  }

  return {
    suitability: 'suitable',
    reason: 'Current weather conditions are suitable for treatment application.',
  };
}

// ============================================================
// Next Suitable Window
// ============================================================

function findNextSuitableWindow(
  forecast: WeatherData['forecast'],
  rules: typeof WEATHER_RULES
): TreatmentWindow | undefined {
  for (let i = 0; i < Math.min(forecast.length, 4); i++) {
    const day = forecast[i];
    const isSuitable =
      day.rainProbability < rules.rain.probabilityCautionRisk &&
      day.windSpeed < rules.wind.cautionWindSpeedMs &&
      day.tempMax < rules.temperature.extremeHeatCelsius &&
      day.tempMin > rules.temperature.coldThresholdCelsius;

    if (isSuitable) {
      const startHour = rules.timing.morningWindowStart;
      const endHour = rules.timing.morningWindowEnd;

      return {
        startTime: `${String(startHour).padStart(2, '0')}:00`,
        endTime: `${String(endHour).padStart(2, '0')}:00`,
        dayDescription: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `In ${i + 1} days`,
        conditions: `Expected ${day.tempMin.toFixed(0)}–${day.tempMax.toFixed(0)}°C, ${day.rainProbability}% rain chance, wind ${(day.windSpeed * 3.6).toFixed(0)} km/h`,
      };
    }
  }

  return undefined;
}

// ============================================================
// Weather Summary Builder
// ============================================================

function buildWeatherSummary(
  current: WeatherData['current'],
  forecast: WeatherData['forecast']
): string {
  const parts: string[] = [];

  parts.push(`Current: ${current.temperature.toFixed(0)}°C, ${current.condition.description}`);
  parts.push(`Humidity: ${current.humidity}%`);
  parts.push(`Wind: ${(current.windSpeed * 3.6).toFixed(0)} km/h`);

  if (current.rainProbability > 0) {
    parts.push(`Rain chance: ${current.rainProbability}%`);
  }

  if (forecast.length > 0) {
    const tomorrow = forecast[0];
    parts.push(
      `Tomorrow: ${tomorrow.tempMin.toFixed(0)}–${tomorrow.tempMax.toFixed(0)}°C, ${tomorrow.rainProbability}% rain chance`
    );
  }

  return parts.join(' · ');
}
