import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getMockDiagnosis } from '../../src/services/ai/mockAiService';

describe('Mock AI Service - Diagnosis', () => {
  describe('Tomato diagnosis', () => {
    it('should return high confidence early blight for tomato', async () => {
      const result = await getMockDiagnosis({ crop: 'Tomato' });

      expect(result.crop).toBe('Tomato');
      expect(result.probable_issue).toBe('Early Blight');
      expect(result.confidence).toBeGreaterThan(80);
      expect(result.confidenceLevel).toBe('high');
      expect(result.symptoms.length).toBeGreaterThan(0);
      expect(result.recommended_actions.length).toBeGreaterThan(0);
      expect(result.isDemo).toBe(true);
    });

    it('should include treatment guidance for tomato', async () => {
      const result = await getMockDiagnosis({ crop: 'Tomato' });

      expect(result.treatment_guidance).toBeTruthy();
      expect(result.treatment_guidance.length).toBeGreaterThan(10);
    });

    it('should include follow-up actions for tomato', async () => {
      const result = await getMockDiagnosis({ crop: 'Tomato' });

      expect(result.follow_up.length).toBeGreaterThan(0);
    });
  });

  describe('Rice diagnosis', () => {
    it('should return rice blast for rice', async () => {
      const result = await getMockDiagnosis({ crop: 'Rice' });

      expect(result.crop).toBe('Rice');
      expect(result.probable_issue).toBe('Rice Blast');
      expect(result.severity).toBe('high');
    });
  });

  describe('Potato diagnosis', () => {
    it('should return late blight for potato', async () => {
      const result = await getMockDiagnosis({ crop: 'Potato' });

      expect(result.crop).toBe('Potato');
      expect(result.probable_issue).toBe('Late Blight');
    });
  });

  describe('Generic diagnosis', () => {
    it('should return generic fungal diagnosis for unknown crops', async () => {
      const result = await getMockDiagnosis({ crop: 'Bitter Gourd' });

      expect(result.crop).toBe('Bitter Gourd');
      expect(result.confidenceLevel).toBe('medium');
      expect(result.isDemo).toBe(true);
    });
  });

  describe('Confidence level assignment', () => {
    it('should have valid confidence level for all diagnoses', async () => {
      const crops = ['Tomato', 'Rice', 'Potato', 'Cotton', 'Wheat'];
      for (const crop of crops) {
        const result = await getMockDiagnosis({ crop });
        expect(['high', 'medium', 'low', 'insufficient']).toContain(result.confidenceLevel);
        expect(result.confidence).toBeGreaterThanOrEqual(0);
        expect(result.confidence).toBeLessThanOrEqual(100);
      }
    });
  });

  describe('AI Safety - Content validation', () => {
    it('should not contain specific pesticide brand names in treatment guidance', async () => {
      // Test that treatment guidance is general, not brand-specific
      const result = await getMockDiagnosis({ crop: 'Tomato' });
      const guidance = result.treatment_guidance.toLowerCase();

      // Should NOT contain specific brand names
      const bannedBrands = ['roundup', 'bayer', 'syngenta', 'monsanto'];
      for (const brand of bannedBrands) {
        expect(guidance).not.toContain(brand);
      }
    });

    it('should include safety disclaimer concept in treatment guidance', async () => {
      const result = await getMockDiagnosis({ crop: 'Tomato' });

      // Should mention label/local authority
      const guidance = result.treatment_guidance.toLowerCase();
      expect(guidance.includes('label') || guidance.includes('approved') || guidance.includes('officer')).toBe(true);
    });
  });
});
