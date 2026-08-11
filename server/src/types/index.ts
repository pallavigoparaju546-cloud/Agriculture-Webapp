// ============================================================
// Crop Types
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

// ============================================================
// Observation Types
// ============================================================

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

// ============================================================
// Location Types
// ============================================================

export interface LocationData {
  latitude?: number;
  longitude?: number;
  city?: string;
  district?: string;
  state?: string;
  country?: string;
  displayName?: string;
}

// ============================================================
// Weather Types
// ============================================================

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

// ============================================================
// AI Analysis Types
// ============================================================

export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'insufficient';
export type SeverityLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface DiagnosisResult {
  crop: string;
  probable_issue: string;
  confidence: number; // 0-100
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

// ============================================================
// Advisory / Weather Decision Types
// ============================================================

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

// ============================================================
// Diagnosis Request / Response Types
// ============================================================

export interface DiagnosisRequest {
  crop: string;
  location?: LocationData;
  observations?: FarmerObservations;
  imageData?: string; // base64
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

// ============================================================
// History Types
// ============================================================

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

// ============================================================
// API Error Types
// ============================================================

export interface ApiError {
  error: string;
  message: string;
  code?: string;
}
