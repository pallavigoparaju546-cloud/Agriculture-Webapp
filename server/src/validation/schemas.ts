import { z } from 'zod';
import { SUPPORTED_CROPS } from '../types';

// ============================================================
// Location Schema
// ============================================================

export const locationSchema = z.object({
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  city: z.string().max(100).optional(),
  district: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  country: z.string().max(100).optional(),
  displayName: z.string().max(300).optional(),
});

// ============================================================
// Observations Schema
// ============================================================

export const observationsSchema = z.object({
  affectedPart: z.enum(['leaf', 'stem', 'fruit', 'root', 'whole_plant', 'other']).optional(),
  spreadExtent: z
    .enum(['few_plants', 'several_plants', 'large_part', 'entire_field'])
    .optional(),
  firstNoticedDaysAgo: z.number().int().min(0).max(365).optional(),
  recentHeavyRain: z.boolean().optional(),
  unusualHeat: z.boolean().optional(),
  recentPesticideApplication: z.boolean().optional(),
  additionalNotes: z
    .string()
    .max(1000)
    .optional()
    .transform((val) => (val ? val.trim() : val)),
});

// ============================================================
// Diagnosis Request Schema
// ============================================================

export const diagnosisRequestSchema = z.object({
  crop: z
    .string()
    .min(1, 'Crop is required')
    .max(100)
    .refine(
      (crop) => {
        const normalized = crop.trim();
        return (
          (SUPPORTED_CROPS as readonly string[]).includes(normalized) ||
          /^[a-zA-Z\s-]+$/.test(normalized)
        );
      },
      { message: 'Invalid crop name' }
    ),
  location: locationSchema.optional(),
  observations: observationsSchema.optional(),
});

// ============================================================
// Weather Request Schema
// ============================================================

export const weatherRequestSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const weatherCityRequestSchema = z.object({
  city: z.string().min(1).max(100),
});

// ============================================================
// History Query Schema
// ============================================================

export const historyQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});

// ============================================================
// AI Response Validation Schema
// ============================================================

export const aiResponseSchema = z.object({
  probable_issue: z.string().min(1).max(200),
  confidence: z.number().min(0).max(100),
  severity: z.enum(['low', 'moderate', 'high', 'critical']),
  symptoms: z.array(z.string().max(300)).min(0).max(20),
  possible_causes: z.array(z.string().max(300)).min(0).max(10),
  recommended_actions: z.array(z.string().max(500)).min(0).max(15),
  prevention: z.array(z.string().max(300)).min(0).max(10),
  treatment_guidance: z.string().max(2000),
  follow_up: z.array(z.string().max(300)).min(0).max(10),
  uncertainty: z.string().max(500).optional(),
});

export type DiagnosisRequestInput = z.infer<typeof diagnosisRequestSchema>;
export type WeatherRequestInput = z.infer<typeof weatherRequestSchema>;
export type HistoryQueryInput = z.infer<typeof historyQuerySchema>;
export type AiResponseInput = z.infer<typeof aiResponseSchema>;
