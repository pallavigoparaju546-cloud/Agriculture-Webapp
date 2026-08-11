// ============================================================
// Shared types mirrored from server/src/types/index.ts
// These are duplicated to avoid cross-package imports in monorepo
// ============================================================

export const SUPPORTED_CROPS = [
  'Rice',
  'Tomato',
  'Cotton',
  'Chilli',
  'Maize',
  'Groundnut',
  'Potato',
  'Wheat',
  'Soybean',
  'Sugarcane',
  'Onion',
  'Cabbage',
  'Other',
] as const;

export type CropType = (typeof SUPPORTED_CROPS)[number];

export type AffectedPart = 'leaf' | 'stem' | 'fruit' | 'root' | 'whole_plant' | 'other';
export type SpreadExtent = 'few_plants' | 'several_plants' | 'large_part' | 'entire_field';

export interface FarmerObservations {
  affectedPart?: AffectedPart;
  spreadExtent?: SpreadExtent;
  firstNoticedDaysAgo?: number;
  recentHeavyRain?: boolean;
  unusualHeat?: boolean;
  recentPesticideApplication?: boolean;
  additionalNotes?: string;
}

export interface LocationData {
  latitude?: number;
  longitude?: number;
  city?: string;
  district?: string;
  state?: string;
  country?: string;
  displayName?: string;
}

export interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

export interface WeatherCurrent {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  condition: WeatherCondition;
  rainProbability: number;
  rainfall1h?: number;
  timestamp: number;
  locationName: string;
  isDemo: boolean;
}

export interface WeatherForecastDay {
  date: string;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  rainProbability: number;
  rainfall?: number;
  condition: WeatherCondition;
}

export interface WeatherData {
  current: WeatherCurrent;
  forecast: WeatherForecastDay[];
  fetchedAt: string;
  isDemo: boolean;
}

export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'insufficient';
export type SeverityLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface DiagnosisResult {
  crop: string;
  probable_issue: string;
  confidence: number;
  confidenceLevel: ConfidenceLevel;
  severity: SeverityLevel;
  symptoms: string[];
  possible_causes: string[];
  recommended_actions: string[];
  prevention: string[];
  treatment_guidance: string;
  follow_up: string[];
  uncertainty?: string;
  isDemo: boolean;
}

export type TreatmentSuitability = 'suitable' | 'wait' | 'caution' | 'unsafe';

export interface WeatherRisk {
  type: 'rain' | 'wind' | 'heat' | 'cold';
  level: 'low' | 'medium' | 'high';
  message: string;
}

export interface TreatmentWindow {
  startTime: string;
  endTime: string;
  dayDescription: string;
  conditions: string;
}

export interface WeatherAwareAdvisory {
  treatmentSuitability: TreatmentSuitability;
  suitabilityReason: string;
  risks: WeatherRisk[];
  nextSuitableWindow?: TreatmentWindow;
  doNotApplyReasons: string[];
  specialPrecautions: string[];
  weatherSummaryForFarmer: string;
}

export interface CompleteDiagnosisResponse {
  id: string;
  createdAt: string;
  crop: string;
  diagnosis: DiagnosisResult;
  weather?: WeatherData;
  advisory: WeatherAwareAdvisory;
  isDemo: boolean;
}

export interface HistoryRecord {
  id: string;
  createdAt: string;
  crop: string;
  probableIssue: string;
  confidence: number;
  severity: SeverityLevel;
  advisorySummary: string;
  isDemo: boolean;
  imageThumbnail?: string;
}

export interface HistoryListResponse {
  records: HistoryRecord[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiError {
  error: string;
  message: string;
  code?: string;
}

// ============================================================
// UI-specific types
// ============================================================

export type DiagnosisStep = 'crop' | 'image' | 'location' | 'observations' | 'analyzing' | 'result';

export interface DiagnosisFormState {
  step: DiagnosisStep;
  selectedCrop: string;
  imageFile: File | null;
  imagePreviewUrl: string | null;
  location: LocationData | null;
  observations: FarmerObservations;
  result: CompleteDiagnosisResponse | null;
  error: string | null;
  isLoading: boolean;
}
