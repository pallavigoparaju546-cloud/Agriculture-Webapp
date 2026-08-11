import { Router, Request, Response, NextFunction } from 'express';
import { uploadToMemory } from '../middleware/upload';
import { diagnosisLimiter } from '../middleware/rateLimiter';
import { diagnosisRequestSchema } from '../validation/schemas';
import { getAiDiagnosis } from '../services/ai/geminiService';
import { getWeather } from '../services/weather/weatherService';
import { generateWeatherAwareAdvisory } from '../services/advisory/advisoryEngine';
import { insertDiagnosis } from '../db/database';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config';
import { CompleteDiagnosisResponse, LocationData, FarmerObservations } from '../types';

const router = Router();

/**
 * POST /api/diagnosis
 *
 * Accepts multipart form data:
 *   - image (file, optional)
 *   - crop (string, required)
 *   - location (JSON string, optional)
 *   - observations (JSON string, optional)
 *
 * Returns: CompleteDiagnosisResponse
 */
router.post(
  '/',
  diagnosisLimiter,
  uploadToMemory.single('image'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // ── Parse and validate form fields ──────────────────────────
      let location: LocationData | undefined;
      let observations: FarmerObservations | undefined;

      try {
        if (req.body.location) location = JSON.parse(req.body.location);
        if (req.body.observations) observations = JSON.parse(req.body.observations);
      } catch {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'Invalid JSON in location or observations field.',
        });
      }

      const validation = diagnosisRequestSchema.safeParse({
        crop: req.body.crop,
        location,
        observations,
      });

      if (!validation.success) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: validation.error.errors[0]?.message ?? 'Invalid request data.',
        });
      }

      const { crop } = validation.data;

      // ── Handle image (convert to base64) ────────────────────────
      let imageBase64 = '';
      let imageMimeType = 'image/jpeg';

      if (req.file) {
        // Limit size in memory: already enforced by multer (maxSizeBytes)
        imageBase64 = req.file.buffer.toString('base64');
        imageMimeType = req.file.mimetype;
      }

      // ── Fetch weather (non-blocking) ─────────────────────────────
      let weatherData = undefined;
      try {
        if (validation.data.location?.latitude && validation.data.location?.longitude) {
          weatherData = await getWeather({
            latitude: validation.data.location.latitude,
            longitude: validation.data.location.longitude,
          });
        } else if (validation.data.location?.city) {
          weatherData = await getWeather({ city: validation.data.location.city });
        } else if (config.demoMode) {
          weatherData = await getWeather({});
        }
      } catch (weatherErr) {
        console.warn(
          '[Diagnosis] Weather fetch failed:',
          weatherErr instanceof Error ? weatherErr.message : 'Unknown'
        );
      }

      // ── AI Analysis ──────────────────────────────────────────────
      const diagnosis = await getAiDiagnosis({
        crop,
        imageBase64,
        mimeType: imageMimeType,
        observations: validation.data.observations,
      });

      // ── Weather-aware Advisory ───────────────────────────────────
      const advisory = generateWeatherAwareAdvisory(diagnosis, weatherData);

      // ── Persist to history ───────────────────────────────────────
      const id = uuidv4();
      const now = new Date().toISOString();

      try {
        insertDiagnosis({
          id,
          created_at: now,
          crop,
          probable_issue: diagnosis.probable_issue,
          confidence: diagnosis.confidence,
          severity: diagnosis.severity,
          symptoms: JSON.stringify(diagnosis.symptoms),
          possible_causes: JSON.stringify(diagnosis.possible_causes),
          recommended_actions: JSON.stringify(diagnosis.recommended_actions),
          prevention: JSON.stringify(diagnosis.prevention),
          treatment_guidance: diagnosis.treatment_guidance,
          follow_up: JSON.stringify(diagnosis.follow_up),
          uncertainty: diagnosis.uncertainty ?? null,
          weather_location: weatherData?.current.locationName ?? null,
          weather_summary: weatherData?.current.condition.description ?? null,
          advisory_summary: advisory.suitabilityReason,
          is_demo: diagnosis.isDemo,
        });
      } catch (dbErr) {
        console.error(
          '[Diagnosis] Failed to save history:',
          dbErr instanceof Error ? dbErr.message : 'Unknown'
        );
      }

      // ── Build Response ───────────────────────────────────────────
      const response: CompleteDiagnosisResponse = {
        id,
        createdAt: now,
        crop,
        diagnosis,
        weather: weatherData,
        advisory,
        isDemo: diagnosis.isDemo,
      };

      return res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
