import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  Eye,
  ShieldAlert,
  Thermometer,
  Wind,
  CloudRain,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Phone,
} from 'lucide-react';
import { useState } from 'react';
import type {
  CompleteDiagnosisResponse,
  TreatmentSuitability,
  ConfidenceLevel,
  SeverityLevel,
} from '../../types';

interface AnalysisResultProps {
  result: CompleteDiagnosisResponse;
  onStartOver: () => void;
}

// ── Helper display functions ──────────────────────────────────────

function confidenceColor(level: ConfidenceLevel): string {
  if (level === 'high') return 'text-green-700 bg-green-100';
  if (level === 'medium') return 'text-amber-700 bg-amber-100';
  return 'text-red-700 bg-red-100';
}

function confidenceLabel(level: ConfidenceLevel): string {
  if (level === 'high') return 'High';
  if (level === 'medium') return 'Moderate';
  if (level === 'low') return 'Low';
  return 'Very Low';
}

function severityColor(level: SeverityLevel): string {
  if (level === 'low') return 'text-green-700 bg-green-100';
  if (level === 'moderate') return 'text-amber-700 bg-amber-100';
  if (level === 'high') return 'text-orange-700 bg-orange-100';
  return 'text-red-700 bg-red-100';
}

function severityLabel(level: SeverityLevel): string {
  if (level === 'low') return 'Low';
  if (level === 'moderate') return 'Moderate';
  if (level === 'high') return 'High';
  return 'Critical';
}

function treatmentSuitabilityConfig(suitability: TreatmentSuitability): {
  label: string;
  icon: React.ReactNode;
  containerClass: string;
  textClass: string;
} {
  switch (suitability) {
    case 'suitable':
      return {
        label: '✅ GOOD TIME TO ACT',
        icon: <CheckCircle className="w-5 h-5" />,
        containerClass: 'bg-green-50 border-green-300',
        textClass: 'text-green-800',
      };
    case 'wait':
      return {
        label: '⏳ WAIT — NOT NOW',
        icon: <Clock className="w-5 h-5" />,
        containerClass: 'bg-amber-50 border-amber-300',
        textClass: 'text-amber-800',
      };
    case 'caution':
      return {
        label: '⚠️ PROCEED WITH CARE',
        icon: <AlertTriangle className="w-5 h-5" />,
        containerClass: 'bg-yellow-50 border-yellow-300',
        textClass: 'text-yellow-800',
      };
    case 'unsafe':
      return {
        label: '🚫 DO NOT APPLY NOW',
        icon: <XCircle className="w-5 h-5" />,
        containerClass: 'bg-red-50 border-red-300',
        textClass: 'text-red-800',
      };
  }
}

function WeatherIcon({ condition }: { condition: string }) {
  const c = condition.toLowerCase();
  if (c.includes('rain') || c.includes('drizzle')) return <CloudRain className="w-5 h-5 text-blue-500" aria-hidden="true" />;
  if (c.includes('wind')) return <Wind className="w-5 h-5 text-gray-500" aria-hidden="true" />;
  if (c.includes('heat') || c.includes('hot')) return <Thermometer className="w-5 h-5 text-orange-500" aria-hidden="true" />;
  return <CloudRain className="w-5 h-5 text-gray-400" aria-hidden="true" />;
}

// ── Main Component ────────────────────────────────────────────────

export function AnalysisResult({ result, onStartOver }: AnalysisResultProps) {
  const [showDetails, setShowDetails] = useState(false);
  const { diagnosis, weather, advisory } = result;
  const suitConfig = treatmentSuitabilityConfig(advisory.treatmentSuitability);
  const isLowConfidence = diagnosis.confidenceLevel === 'low' || diagnosis.confidenceLevel === 'insufficient';
  const needsExpert = isLowConfidence || diagnosis.severity === 'critical' || diagnosis.severity === 'high';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Demo banner */}
      {result.isDemo && (
        <div className="demo-banner" role="status">
          <span aria-hidden="true">🧪</span>
          <span>
            <strong>Demo Data</strong> — This is a demonstration using sample data. 
            Connect real API keys to use live AI analysis.
          </span>
        </div>
      )}

      {/* ── Diagnosis Header ── */}
      <div className="card">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-sm font-medium text-gray-500">🌱 {diagnosis.crop}</p>
            <h2 className="text-2xl font-bold text-gray-900 mt-1">
              {diagnosis.probable_issue}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <span
              className={`badge-high text-sm px-3 py-1.5 rounded-full font-semibold ${confidenceColor(diagnosis.confidenceLevel)}`}
              aria-label={`Confidence: ${confidenceLabel(diagnosis.confidenceLevel)} (${diagnosis.confidence}%)`}
            >
              Confidence: {confidenceLabel(diagnosis.confidenceLevel)} — {diagnosis.confidence}%
            </span>
            <span
              className={`text-sm px-3 py-1.5 rounded-full font-semibold ${severityColor(diagnosis.severity)}`}
              aria-label={`Severity: ${severityLabel(diagnosis.severity)}`}
            >
              Severity: {severityLabel(diagnosis.severity)}
            </span>
          </div>
        </div>

        {/* Low confidence warning */}
        {isLowConfidence && (
          <div
            className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl"
            role="alert"
            aria-live="polite"
          >
            <p className="font-semibold text-amber-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              Low confidence — limited evidence
            </p>
            <p className="text-sm text-amber-700 mt-1">
              The image does not provide enough evidence for a reliable diagnosis. 
              Consider taking a clearer photo of both sides of affected leaves, or 
              photographing multiple affected plants.
            </p>
          </div>
        )}

        {/* Uncertainty note */}
        {diagnosis.uncertainty && (
          <details className="mt-3">
            <summary className="text-sm text-gray-500 cursor-pointer hover:text-gray-700">
              Why is confidence limited?
            </summary>
            <p className="mt-2 text-sm text-gray-600 pl-4 border-l-2 border-gray-200">
              {diagnosis.uncertainty}
            </p>
          </details>
        )}
      </div>

      {/* ── What To Do Now ── */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-600" aria-hidden="true" />
          What To Do Now
        </h2>
        <ul className="space-y-2" role="list">
          {diagnosis.recommended_actions.map((action, i) => (
            <li key={i} className="flex items-start gap-3 text-gray-700">
              <span className="w-5 h-5 rounded-full bg-green-100 text-green-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5" aria-hidden="true">
                {i + 1}
              </span>
              {action}
            </li>
          ))}
        </ul>
      </div>

      {/* ── Weather Check & Treatment Timing ── */}
      <div className={`card border-2 ${suitConfig.containerClass}`} role="region" aria-label="Weather-aware treatment timing">
        <h2 className={`text-lg font-bold mb-2 flex items-center gap-2 ${suitConfig.textClass}`}>
          {suitConfig.icon}
          {suitConfig.label}
        </h2>
        <p className={`text-sm font-medium ${suitConfig.textClass}`}>
          {advisory.suitabilityReason}
        </p>

        {/* Weather risks */}
        {advisory.risks.length > 0 && (
          <div className="mt-4 space-y-2">
            {advisory.risks.map((risk, i) => (
              <div
                key={i}
                className={`flex items-start gap-2 p-2.5 rounded-lg text-sm ${
                  risk.level === 'high'
                    ? 'bg-red-100 text-red-800'
                    : risk.level === 'medium'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-gray-100 text-gray-700'
                }`}
                role="alert"
              >
                <WeatherIcon condition={risk.type} />
                <span>{risk.message}</span>
              </div>
            ))}
          </div>
        )}

        {/* Next suitable window */}
        {advisory.nextSuitableWindow && (
          <div className="mt-4 p-3 bg-white border border-green-200 rounded-xl">
            <p className="text-sm font-semibold text-green-800 flex items-center gap-1.5">
              <Clock className="w-4 h-4" aria-hidden="true" />
              Next Suitable Window
            </p>
            <p className="text-green-700 font-bold mt-1">
              {advisory.nextSuitableWindow.dayDescription}: {advisory.nextSuitableWindow.startTime}–{advisory.nextSuitableWindow.endTime}
            </p>
            <p className="text-green-600 text-xs mt-0.5">
              {advisory.nextSuitableWindow.conditions}
            </p>
          </div>
        )}

        {/* Weather summary */}
        {advisory.weatherSummaryForFarmer && (
          <p className="mt-3 text-xs text-gray-500">
            Weather: {advisory.weatherSummaryForFarmer}
          </p>
        )}
      </div>

      {/* ── Special Precautions ── */}
      {advisory.specialPrecautions.length > 0 && (
        <div className="card border border-amber-200 bg-amber-50">
          <h2 className="text-base font-bold text-amber-800 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            Take Note
          </h2>
          <ul className="space-y-1.5" role="list">
            {advisory.specialPrecautions.map((precaution, i) => (
              <li key={i} className="text-sm text-amber-700 flex items-start gap-2">
                <span aria-hidden="true">•</span>
                {precaution}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── Treatment Guidance ── */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-blue-600" aria-hidden="true" />
          Treatment Guidance
        </h2>
        <p className="text-gray-700 text-sm leading-relaxed">
          {diagnosis.treatment_guidance}
        </p>
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-700">
          <strong>Important:</strong> Use only products approved for your crop and region. 
          Always follow product label instructions. Consult your local agricultural officer 
          for product recommendations specific to your area.
        </div>
      </div>

      {/* ── Monitor Section ── */}
      <div className="card">
        <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
          <Eye className="w-5 h-5 text-purple-600" aria-hidden="true" />
          What to Monitor
        </h2>
        <ul className="space-y-2" role="list">
          {diagnosis.follow_up.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
              <span className="text-purple-500 mt-0.5" aria-hidden="true">→</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* ── Expert Help ── */}
      {needsExpert && (
        <div className="card border-2 border-red-200 bg-red-50">
          <h2 className="text-base font-bold text-red-800 mb-2 flex items-center gap-2">
            <Phone className="w-4 h-4" aria-hidden="true" />
            Consider Seeking Expert Help
          </h2>
          <p className="text-sm text-red-700">
            {isLowConfidence
              ? 'AI confidence is limited — this diagnosis may not be accurate.'
              : 'The severity of this issue may require professional assessment.'}
            {' '}Contact your local agricultural extension officer or agronomist.
          </p>
          <div className="mt-3 p-3 bg-white border border-red-200 rounded-lg text-sm text-gray-700">
            <p className="font-semibold text-gray-800 mb-1">How to get expert help:</p>
            <ul className="space-y-1 text-sm text-gray-600">
              <li>• Contact your district agricultural officer</li>
              <li>• Visit your nearest Krishi Vigyan Kendra (India)</li>
              <li>• Reach your local agricultural extension service</li>
            </ul>
          </div>
        </div>
      )}

      {/* ── Details Toggle ── */}
      <div className="card">
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-between text-sm font-semibold text-gray-700 hover:text-green-700 transition-colors"
          aria-expanded={showDetails}
        >
          <span>Symptoms & Causes (Why this diagnosis?)</span>
          {showDetails ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        {showDetails && (
          <div className="mt-4 space-y-4 animate-fade-in">
            {diagnosis.symptoms.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-gray-800 mb-2">Observed Symptoms</h3>
                <ul className="space-y-1" role="list">
                  {diagnosis.symptoms.map((symptom, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span aria-hidden="true">•</span>{symptom}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {diagnosis.possible_causes.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-gray-800 mb-2">Likely Causes</h3>
                <ul className="space-y-1" role="list">
                  {diagnosis.possible_causes.map((cause, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span aria-hidden="true">•</span>{cause}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {diagnosis.prevention.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-gray-800 mb-2">Prevention for Next Season</h3>
                <ul className="space-y-1" role="list">
                  {diagnosis.prevention.map((item, i) => (
                    <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                      <span aria-hidden="true">✓</span>{item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Forecast ── */}
      {weather?.forecast && weather.forecast.length > 0 && (
        <div className="card">
          <h2 className="text-base font-bold text-gray-900 mb-3">
            5-Day Weather Forecast
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {weather.forecast.slice(0, 4).map((day, i) => (
              <div key={i} className="text-center p-3 bg-gray-50 rounded-xl">
                <p className="text-xs text-gray-500 font-medium">
                  {i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                </p>
                <p className="text-sm font-bold text-gray-800 mt-1">
                  {day.tempMin.toFixed(0)}–{day.tempMax.toFixed(0)}°C
                </p>
                <p className="text-xs text-blue-600 mt-0.5">
                  🌧 {day.rainProbability}%
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Action buttons ── */}
      <div className="flex gap-3 pb-8">
        <button
          type="button"
          onClick={onStartOver}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          Check Another Crop
        </button>
      </div>
    </div>
  );
}
