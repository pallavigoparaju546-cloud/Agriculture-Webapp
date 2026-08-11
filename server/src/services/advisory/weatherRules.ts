/**
 * Agronomic Weather Thresholds — Configurable Advisory Rules
 *
 * These thresholds determine when foliar treatments, spraying, and
 * other agricultural activities are safe to perform based on
 * current and forecast weather conditions.
 *
 * IMPORTANT: These are advisory guidelines, not universal guarantees.
 * Always follow product label instructions and local authority guidance.
 */

export const WEATHER_RULES = {
  /**
   * Rain thresholds for treatment safety
   */
  rain: {
    // Rain probability (0-100%) above which treatment should be delayed
    probabilityHighRisk: 70,

    // Rain probability that warrants a caution (proceed carefully)
    probabilityCautionRisk: 40,

    // Minimum hours after rain before applying foliar treatment
    hoursToWaitAfterRain: 2,

    // Minimum hours of dry window required for foliar spray
    minDryWindowHours: 4,

    // Recent rainfall (mm) in past 1 hour that indicates wet conditions
    recentRainfallMmHigh: 2,

    // Rainfall (mm) that warrants caution
    recentRainfallMmLow: 0.5,
  },

  /**
   * Wind thresholds for spraying safety
   * (reduces spray drift risk and improves coverage)
   */
  wind: {
    // Wind speed (m/s) above which spraying is unsafe
    unsafeWindSpeedMs: 5.5, // ~20 km/h

    // Wind speed that warrants caution
    cautionWindSpeedMs: 3.5, // ~12 km/h

    // Ideal wind speed for spraying
    idealMaxWindSpeedMs: 2.0,
  },

  /**
   * Temperature thresholds
   */
  temperature: {
    // Extreme heat: application may stress plants, reduce efficacy
    extremeHeatCelsius: 38,

    // High heat: caution for oil-based or emulsion formulations
    highHeatCelsius: 32,

    // Cold: may affect product efficacy and plant absorption
    coldThresholdCelsius: 10,

    // Best temperature range for foliar application
    idealMinCelsius: 15,
    idealMaxCelsius: 28,
  },

  /**
   * Humidity thresholds
   */
  humidity: {
    // Very high humidity encourages fungal spread — apply preventively
    fungalRiskHighPercent: 85,

    // Low humidity causes rapid evaporation of sprays
    tooLowForSprayPercent: 20,

    // Ideal humidity for spray application
    idealMinPercent: 40,
    idealMaxPercent: 70,
  },

  /**
   * Time of day preferences for application
   */
  timing: {
    // Best morning window (24h format)
    morningWindowStart: 6,
    morningWindowEnd: 10,

    // Acceptable afternoon window
    afternoonWindowStart: 16,
    afternoonWindowEnd: 18,
  },
} as const;

export type WeatherRules = typeof WEATHER_RULES;
