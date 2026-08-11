import { describe, it, expect } from 'vitest';
import {
  diagnosisRequestSchema,
  weatherRequestSchema,
  aiResponseSchema,
  historyQuerySchema,
} from '../../src/validation/schemas';

describe('Input Validation Schemas', () => {
  // ============================================================
  // Diagnosis Request Schema
  // ============================================================

  describe('diagnosisRequestSchema', () => {
    it('should accept valid crop name', () => {
      const result = diagnosisRequestSchema.safeParse({ crop: 'Tomato' });
      expect(result.success).toBe(true);
    });

    it('should accept custom crop name with valid characters', () => {
      const result = diagnosisRequestSchema.safeParse({ crop: 'Bitter Gourd' });
      expect(result.success).toBe(true);
    });

    it('should reject empty crop name', () => {
      const result = diagnosisRequestSchema.safeParse({ crop: '' });
      expect(result.success).toBe(false);
    });

    it('should reject crop name with special characters', () => {
      const result = diagnosisRequestSchema.safeParse({ crop: '<script>alert(1)</script>' });
      expect(result.success).toBe(false);
    });

    it('should reject crop name that is too long', () => {
      const result = diagnosisRequestSchema.safeParse({ crop: 'a'.repeat(101) });
      expect(result.success).toBe(false);
    });

    it('should accept valid location', () => {
      const result = diagnosisRequestSchema.safeParse({
        crop: 'Rice',
        location: {
          latitude: 18.52,
          longitude: 73.86,
          city: 'Pune',
        },
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid latitude', () => {
      const result = diagnosisRequestSchema.safeParse({
        crop: 'Rice',
        location: { latitude: 95, longitude: 73 },
      });
      expect(result.success).toBe(false);
    });

    it('should reject invalid longitude', () => {
      const result = diagnosisRequestSchema.safeParse({
        crop: 'Rice',
        location: { latitude: 18, longitude: 200 },
      });
      expect(result.success).toBe(false);
    });

    it('should accept valid observations', () => {
      const result = diagnosisRequestSchema.safeParse({
        crop: 'Cotton',
        observations: {
          affectedPart: 'leaf',
          spreadExtent: 'few_plants',
          firstNoticedDaysAgo: 3,
          recentHeavyRain: true,
        },
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid affectedPart enum value', () => {
      const result = diagnosisRequestSchema.safeParse({
        crop: 'Cotton',
        observations: { affectedPart: 'invalid_part' },
      });
      expect(result.success).toBe(false);
    });

    it('should reject observations notes that are too long', () => {
      const result = diagnosisRequestSchema.safeParse({
        crop: 'Cotton',
        observations: { additionalNotes: 'a'.repeat(1001) },
      });
      expect(result.success).toBe(false);
    });

    it('should trim whitespace from additional notes', () => {
      const result = diagnosisRequestSchema.safeParse({
        crop: 'Rice',
        observations: { additionalNotes: '  some notes  ' },
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.observations?.additionalNotes).toBe('some notes');
      }
    });
  });

  // ============================================================
  // Weather Request Schema
  // ============================================================

  describe('weatherRequestSchema', () => {
    it('should accept valid coordinates', () => {
      const result = weatherRequestSchema.safeParse({ latitude: 18.5, longitude: 73.9 });
      expect(result.success).toBe(true);
    });

    it('should reject out-of-range latitude', () => {
      const result = weatherRequestSchema.safeParse({ latitude: -91, longitude: 0 });
      expect(result.success).toBe(false);
    });

    it('should reject out-of-range longitude', () => {
      const result = weatherRequestSchema.safeParse({ latitude: 0, longitude: 181 });
      expect(result.success).toBe(false);
    });

    it('should accept boundary values', () => {
      expect(weatherRequestSchema.safeParse({ latitude: 90, longitude: 180 }).success).toBe(true);
      expect(weatherRequestSchema.safeParse({ latitude: -90, longitude: -180 }).success).toBe(true);
    });
  });

  // ============================================================
  // AI Response Schema
  // ============================================================

  describe('aiResponseSchema', () => {
    it('should validate a proper AI response', () => {
      const response = {
        probable_issue: 'Early Blight',
        confidence: 85,
        severity: 'moderate',
        symptoms: ['brown spots', 'yellow borders'],
        possible_causes: ['fungal infection'],
        recommended_actions: ['remove leaves'],
        prevention: ['crop rotation'],
        treatment_guidance: 'Apply approved fungicide.',
        follow_up: ['monitor daily'],
      };
      expect(aiResponseSchema.safeParse(response).success).toBe(true);
    });

    it('should reject confidence outside 0-100', () => {
      const response = {
        probable_issue: 'Test',
        confidence: 150,
        severity: 'moderate',
        symptoms: [],
        possible_causes: [],
        recommended_actions: [],
        prevention: [],
        treatment_guidance: 'Test',
        follow_up: [],
      };
      expect(aiResponseSchema.safeParse(response).success).toBe(false);
    });

    it('should reject invalid severity value', () => {
      const response = {
        probable_issue: 'Test',
        confidence: 50,
        severity: 'catastrophic', // Not in enum
        symptoms: [],
        possible_causes: [],
        recommended_actions: [],
        prevention: [],
        treatment_guidance: 'Test',
        follow_up: [],
      };
      expect(aiResponseSchema.safeParse(response).success).toBe(false);
    });

    it('should reject missing required fields', () => {
      const response = {
        confidence: 50,
        severity: 'moderate',
      };
      expect(aiResponseSchema.safeParse(response).success).toBe(false);
    });

    it('should accept optional uncertainty field', () => {
      const response = {
        probable_issue: 'Test',
        confidence: 50,
        severity: 'low',
        symptoms: [],
        possible_causes: [],
        recommended_actions: [],
        prevention: [],
        treatment_guidance: 'Test',
        follow_up: [],
        uncertainty: 'Limited image quality.',
      };
      expect(aiResponseSchema.safeParse(response).success).toBe(true);
    });
  });

  // ============================================================
  // History Query Schema
  // ============================================================

  describe('historyQuerySchema', () => {
    it('should use defaults when no query params given', () => {
      const result = historyQuerySchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.pageSize).toBe(10);
      }
    });

    it('should coerce string to number', () => {
      const result = historyQuerySchema.safeParse({ page: '2', pageSize: '5' });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(2);
        expect(result.data.pageSize).toBe(5);
      }
    });

    it('should reject page size over 50', () => {
      const result = historyQuerySchema.safeParse({ pageSize: '100' });
      expect(result.success).toBe(false);
    });

    it('should reject negative page number', () => {
      const result = historyQuerySchema.safeParse({ page: '0' });
      expect(result.success).toBe(false);
    });
  });
});
