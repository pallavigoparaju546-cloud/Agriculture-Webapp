import { Router, Request, Response, NextFunction } from 'express';
import { weatherLimiter } from '../middleware/rateLimiter';
import { weatherRequestSchema, weatherCityRequestSchema } from '../validation/schemas';
import { getWeather } from '../services/weather/weatherService';

const router = Router();

/**
 * GET /api/weather?lat=...&lon=...
 * GET /api/weather?city=...
 *
 * Fetches weather data for a location.
 * Returns WeatherData object.
 */
router.get(
  '/',
  weatherLimiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { lat, lon, city } = req.query;

      if (lat !== undefined && lon !== undefined) {
        // Coordinate-based lookup
        const validation = weatherRequestSchema.safeParse({
          latitude: parseFloat(lat as string),
          longitude: parseFloat(lon as string),
        });

        if (!validation.success) {
          return res.status(400).json({
            error: 'VALIDATION_ERROR',
            message: 'Invalid coordinates. Latitude must be -90 to 90, longitude -180 to 180.',
          });
        }

        const weather = await getWeather({
          latitude: validation.data.latitude,
          longitude: validation.data.longitude,
        });
        return res.json(weather);
      }

      if (city) {
        const validation = weatherCityRequestSchema.safeParse({ city: city as string });
        if (!validation.success) {
          return res.status(400).json({
            error: 'VALIDATION_ERROR',
            message: 'Invalid city name.',
          });
        }

        const weather = await getWeather({ city: validation.data.city });
        return res.json(weather);
      }

      // Demo mode — return mock weather
      const weather = await getWeather({});
      return res.json(weather);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
