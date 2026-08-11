import { ChevronRight, ChevronLeft, ClipboardList } from 'lucide-react';
import type { FarmerObservations, AffectedPart, SpreadExtent } from '../../types';

interface ObservationsFormProps {
  observations: FarmerObservations;
  onChange: (observations: FarmerObservations) => void;
  onSubmit: () => void;
  onBack: () => void;
  cropName: string;
}

export function ObservationsForm({
  observations,
  onChange,
  onSubmit,
  onBack,
  cropName,
}: ObservationsFormProps) {
  const update = (field: keyof FarmerObservations, value: any) => {
    onChange({ ...observations, [field]: value });
  };

  const affectedPartOptions: Array<{ value: AffectedPart; label: string; emoji: string }> = [
    { value: 'leaf', label: 'Leaf', emoji: '🍃' },
    { value: 'stem', label: 'Stem', emoji: '🌿' },
    { value: 'fruit', label: 'Fruit / Grain', emoji: '🫙' },
    { value: 'root', label: 'Root', emoji: '🌱' },
    { value: 'whole_plant', label: 'Whole Plant', emoji: '🌾' },
    { value: 'other', label: 'Other', emoji: '❓' },
  ];

  const spreadOptions: Array<{ value: SpreadExtent; label: string; description: string }> = [
    { value: 'few_plants', label: '1–2 plants', description: 'Just one or a few plants' },
    { value: 'several_plants', label: 'Several plants', description: 'A noticeable number of plants' },
    { value: 'large_part', label: 'Large part of field', description: 'Many plants across a section' },
    { value: 'entire_field', label: 'Entire field', description: 'Most or all plants affected' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ClipboardList className="w-8 h-8 text-green-600" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">What have you noticed?</h2>
        <p className="mt-2 text-gray-500">
          Tell us about the problem with your <strong>{cropName}</strong> — all fields are optional
        </p>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); onSubmit(); }}
        aria-label="Crop observation form"
        className="space-y-8"
      >
        {/* Affected Part */}
        <fieldset>
          <legend className="text-sm font-semibold text-gray-700 mb-3">
            Which part of the plant is affected?
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {affectedPartOptions.map(({ value, label, emoji }) => (
              <button
                key={value}
                type="button"
                onClick={() =>
                  update('affectedPart', observations.affectedPart === value ? undefined : value)
                }
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                  observations.affectedPart === value
                    ? 'border-green-500 bg-green-50 text-green-800'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:bg-green-50'
                }`}
                aria-pressed={observations.affectedPart === value}
              >
                <span className="text-xl" aria-hidden="true">{emoji}</span>
                <span>{label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        {/* Spread Extent */}
        <fieldset>
          <legend className="text-sm font-semibold text-gray-700 mb-3">
            How widespread is the problem?
          </legend>
          <div className="space-y-2">
            {spreadOptions.map(({ value, label, description }) => (
              <label
                key={value}
                className={`flex items-start gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                  observations.spreadExtent === value
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 bg-white hover:border-green-300'
                }`}
              >
                <input
                  type="radio"
                  name="spreadExtent"
                  value={value}
                  checked={observations.spreadExtent === value}
                  onChange={() => update('spreadExtent', value)}
                  className="mt-1 accent-green-600"
                />
                <div>
                  <p className="font-medium text-gray-800">{label}</p>
                  <p className="text-sm text-gray-500">{description}</p>
                </div>
              </label>
            ))}
          </div>
        </fieldset>

        {/* First Noticed */}
        <div>
          <label htmlFor="days-noticed" className="form-label">
            When did you first notice the problem?
          </label>
          <select
            id="days-noticed"
            className="form-input"
            value={observations.firstNoticedDaysAgo ?? ''}
            onChange={(e) =>
              update('firstNoticedDaysAgo', e.target.value ? parseInt(e.target.value) : undefined)
            }
          >
            <option value="">Select (optional)</option>
            <option value="0">Today</option>
            <option value="1">Yesterday (1 day ago)</option>
            <option value="3">2–3 days ago</option>
            <option value="7">About a week ago</option>
            <option value="14">1–2 weeks ago</option>
            <option value="30">More than 2 weeks ago</option>
          </select>
        </div>

        {/* Recent conditions */}
        <fieldset>
          <legend className="text-sm font-semibold text-gray-700 mb-3">
            Recent field conditions:
          </legend>
          <div className="space-y-3">
            {[
              { field: 'recentHeavyRain' as keyof FarmerObservations, label: 'Heavy rain in the past few days', emoji: '🌧️' },
              { field: 'unusualHeat' as keyof FarmerObservations, label: 'Unusually hot weather recently', emoji: '☀️' },
              { field: 'recentPesticideApplication' as keyof FarmerObservations, label: 'Recent pesticide or fertilizer application', emoji: '🧴' },
            ].map(({ field, label, emoji }) => (
              <label
                key={field}
                className="flex items-center gap-3 p-3.5 rounded-xl border-2 border-gray-200 hover:border-green-300 cursor-pointer transition-all"
              >
                <input
                  type="checkbox"
                  checked={observations[field] as boolean || false}
                  onChange={(e) => update(field, e.target.checked || undefined)}
                  className="w-5 h-5 rounded accent-green-600"
                />
                <span className="text-lg" aria-hidden="true">{emoji}</span>
                <span className="text-sm font-medium text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Additional Notes */}
        <div>
          <label htmlFor="additional-notes" className="form-label">
            Anything else we should know?{' '}
            <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <textarea
            id="additional-notes"
            className="form-input min-h-[80px] resize-y"
            placeholder="E.g. I noticed this after a very rainy week. The issue appeared suddenly..."
            value={observations.additionalNotes ?? ''}
            onChange={(e) => update('additionalNotes', e.target.value || undefined)}
            maxLength={1000}
            rows={3}
          />
          <p className="text-xs text-gray-400 mt-1 text-right">
            {(observations.additionalNotes ?? '').length}/1000
          </p>
        </div>

        {/* Navigation */}
        <div className="flex gap-3">
          <button type="button" onClick={onBack} className="btn-secondary flex-1">
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            Back
          </button>
          <button type="submit" className="btn-primary flex-1 text-lg py-4">
            🔍 Analyse My Crop
          </button>
        </div>
      </form>
    </div>
  );
}
