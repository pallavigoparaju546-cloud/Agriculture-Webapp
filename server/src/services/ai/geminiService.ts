import { GoogleGenerativeAI, Part } from '@google/generative-ai';
import { config } from '../../config';
import {
  DiagnosisResult,
  FarmerObservations,
  ConfidenceLevel,
  SeverityLevel,
} from '../../types';
import { aiResponseSchema } from '../../validation/schemas';
import { getMockDiagnosis } from './mockAiService';

/**
 * Gemini AI Service — Real AI integration for crop disease diagnosis.
 *
 * Security notes:
 * - API key is ONLY accessed server-side via environment variables
 * - AI responses are validated against strict Zod schema before use
 * - Never exposes raw model output to client without normalization
 */

function getConfidenceLevel(confidence: number): ConfidenceLevel {
  if (confidence >= 80) return 'high';
  if (confidence >= 60) return 'medium';
  if (confidence >= 40) return 'low';
  return 'insufficient';
}

function buildPrompt(
  crop: string,
  observations?: FarmerObservations
): string {
  const observationText = observations
    ? `
Farmer Observations:
- Affected part: ${observations.affectedPart ?? 'not specified'}
- Spread extent: ${observations.spreadExtent ?? 'not specified'}
- First noticed: ${observations.firstNoticedDaysAgo != null ? `${observations.firstNoticedDaysAgo} days ago` : 'not specified'}
- Recent heavy rain: ${observations.recentHeavyRain == null ? 'not specified' : observations.recentHeavyRain ? 'Yes' : 'No'}
- Unusual heat: ${observations.unusualHeat == null ? 'not specified' : observations.unusualHeat ? 'Yes' : 'No'}
- Recent pesticide/fertilizer: ${observations.recentPesticideApplication == null ? 'not specified' : observations.recentPesticideApplication ? 'Yes' : 'No'}
- Additional notes: ${observations.additionalNotes ?? 'none'}
`
    : '';

  return `You are an expert agricultural plant pathologist AI. Analyze the provided crop image and farmer observations to diagnose any crop disease or stress condition.

Crop: ${crop}
${observationText}

IMPORTANT RULES:
1. Do NOT invent specific pesticide brand names or dosages
2. Do NOT claim certainty when uncertain
3. Do NOT recommend banned or restricted products
4. If you cannot identify a disease with reasonable confidence, say so clearly
5. Provide practical, safety-first guidance
6. Use general product categories (e.g., "copper-based fungicide") rather than specific brand names

Return ONLY a valid JSON object with exactly this structure (no markdown, no extra text):
{
  "probable_issue": "string (disease/condition name, or 'Unable to determine' if insufficient evidence)",
  "confidence": number (0-100, be honest about uncertainty),
  "severity": "low" | "moderate" | "high" | "critical",
  "symptoms": ["string array of observed symptoms"],
  "possible_causes": ["string array of likely causes"],
  "recommended_actions": ["string array of immediate actions the farmer should take"],
  "prevention": ["string array of prevention measures"],
  "treatment_guidance": "string (general treatment advice without specific brand names or dosages)",
  "follow_up": ["string array of monitoring and follow-up actions"],
  "uncertainty": "string (optional - explain any uncertainty in the diagnosis)"
}`;
}

export async function getAiDiagnosis(params: {
  crop: string;
  imageBase64: string;
  mimeType: string;
  observations?: FarmerObservations;
}): Promise<DiagnosisResult> {
  // Use mock service in demo mode or when API key is missing
  if (config.demoMode || !config.ai.geminiApiKey) {
    return getMockDiagnosis({ crop: params.crop, observations: params.observations });
  }

  const genAI = new GoogleGenerativeAI(config.ai.geminiApiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = buildPrompt(params.crop, params.observations);

  const imagePart: Part = {
    inlineData: {
      data: params.imageBase64,
      mimeType: params.mimeType as 'image/jpeg' | 'image/png' | 'image/webp',
    },
  };

  let rawText: string;
  try {
    const result = await model.generateContent([prompt, imagePart]);
    rawText = result.response.text();
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown AI error';
    console.error('[AI Service] Gemini API error:', errorMessage);
    throw new Error('AI analysis service temporarily unavailable. Please try again.');
  }

  // Clean and parse JSON response
  let parsedJson: unknown;
  try {
    // Strip potential markdown code blocks
    const cleaned = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    parsedJson = JSON.parse(cleaned);
  } catch {
    console.error('[AI Service] Failed to parse AI response:', rawText.substring(0, 200));
    throw new Error('AI returned an unexpected response format. Please try again.');
  }

  // Validate against schema — never trust raw AI output
  const validation = aiResponseSchema.safeParse(parsedJson);
  if (!validation.success) {
    console.error('[AI Service] AI response failed schema validation:', validation.error.flatten());
    throw new Error('AI response did not match expected format. Please try again.');
  }

  const validated = validation.data;

  return {
    crop: params.crop,
    probable_issue: validated.probable_issue,
    confidence: Math.round(validated.confidence),
    confidenceLevel: getConfidenceLevel(validated.confidence),
    severity: validated.severity as SeverityLevel,
    symptoms: validated.symptoms,
    possible_causes: validated.possible_causes,
    recommended_actions: validated.recommended_actions,
    prevention: validated.prevention,
    treatment_guidance: validated.treatment_guidance,
    follow_up: validated.follow_up,
    uncertainty: validated.uncertainty,
    isDemo: false,
  };
}
