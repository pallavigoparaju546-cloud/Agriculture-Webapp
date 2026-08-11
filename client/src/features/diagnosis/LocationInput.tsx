import { useState } from 'react';
import { MapPin, Loader2, ChevronRight, ChevronLeft, Info } from 'lucide-react';
import { getCurrentPosition } from '../../services/api';
import type { LocationData } from '../../types';

interface LocationInputProps {
  location: LocationData | null;
  onLocationChange: (location: LocationData) => void;
  onNext: () => void;
  onBack: () => void;
}

export function LocationInput({ location, onLocationChange, onNext, onBack }: LocationInputProps) {
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [manualCity, setManualCity] = useState(location?.city ?? '');
  const [manualDistrict, setManualDistrict] = useState(location?.district ?? '');
  const [manualState, setManualState] = useState(location?.state ?? '');

  const handleGetCurrentLocation = async () => {
    setIsGettingLocation(true);
    setGeoError(null);

    try {
      const position = await getCurrentPosition();
      onLocationChange({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        displayName: `${position.coords.latitude.toFixed(4)}°N, ${position.coords.longitude.toFixed(4)}°E`,
      });
    } catch (err) {
      setGeoError(err instanceof Error ? err.message : 'Unable to get location.');
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleManualSubmit = () => {
    const trimmedCity = manualCity.trim();
    if (trimmedCity) {
      onLocationChange({
        city: trimmedCity,
        district: manualDistrict.trim() || undefined,
        state: manualState.trim() || undefined,
        displayName: [trimmedCity, manualDistrict.trim(), manualState.trim()]
          .filter(Boolean)
          .join(', '),
      });
    }
  };

  const hasLocation = !!location;

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <MapPin className="w-8 h-8 text-green-600" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Where is your farm?</h2>
        <p className="mt-2 text-gray-500">This helps us provide local weather conditions</p>
      </div>

      {/* Why we need location */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl flex gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-blue-800">Why do we need your location?</p>
          <p className="text-sm text-blue-600 mt-0.5">
            Location helps us check local weather conditions for safer, more accurate treatment advice.
            Your precise GPS coordinates are not stored permanently.
          </p>
        </div>
      </div>

      {/* GPS Location button */}
      <div className="mb-6">
        <button
          type="button"
          onClick={handleGetCurrentLocation}
          disabled={isGettingLocation}
          className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl border-2 font-semibold transition-all ${
            location?.latitude
              ? 'border-green-500 bg-green-50 text-green-700'
              : 'border-gray-300 bg-white text-gray-700 hover:border-green-400 hover:bg-green-50'
          } disabled:opacity-60 disabled:cursor-not-allowed`}
          aria-label={isGettingLocation ? 'Getting your current location...' : 'Use my current GPS location'}
        >
          {isGettingLocation ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-green-600" aria-hidden="true" />
              <span>Getting your location...</span>
            </>
          ) : location?.latitude ? (
            <>
              <MapPin className="w-5 h-5 text-green-600" aria-hidden="true" />
              <span>📍 Location detected: {location.displayName}</span>
            </>
          ) : (
            <>
              <MapPin className="w-5 h-5" aria-hidden="true" />
              <span>Use My Current Location</span>
            </>
          )}
        </button>

        {geoError && (
          <p className="mt-2 text-sm text-red-600" role="alert">
            {geoError}
          </p>
        )}
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1 h-px bg-gray-200" aria-hidden="true" />
        <span className="text-sm text-gray-400 font-medium">or enter manually</span>
        <div className="flex-1 h-px bg-gray-200" aria-hidden="true" />
      </div>

      {/* Manual location */}
      <div className="space-y-4 mb-6">
        <div>
          <label htmlFor="city-input" className="form-label">
            Village / Town / City <span className="text-red-500">*</span>
          </label>
          <input
            id="city-input"
            type="text"
            className="form-input"
            placeholder="e.g. Nashik, Warangal, Coimbatore"
            value={manualCity}
            onChange={(e) => setManualCity(e.target.value)}
            maxLength={100}
            autoComplete="address-level2"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="district-input" className="form-label">
              District <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              id="district-input"
              type="text"
              className="form-input"
              placeholder="e.g. Nashik District"
              value={manualDistrict}
              onChange={(e) => setManualDistrict(e.target.value)}
              maxLength={100}
              autoComplete="address-level1"
            />
          </div>

          <div>
            <label htmlFor="state-input" className="form-label">
              State <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <input
              id="state-input"
              type="text"
              className="form-input"
              placeholder="e.g. Maharashtra"
              value={manualState}
              onChange={(e) => setManualState(e.target.value)}
              maxLength={100}
              autoComplete="address-level1"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleManualSubmit}
          disabled={!manualCity.trim()}
          className="btn-secondary w-full"
        >
          Save Location
        </button>
      </div>

      {/* Location confirmed */}
      {hasLocation && (
        <div
          className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm font-medium flex items-center gap-2"
          role="status"
          aria-live="polite"
        >
          <MapPin className="w-4 h-4" aria-hidden="true" />
          Location set: <strong>{location?.displayName}</strong>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-3">
        <button type="button" onClick={onBack} className="btn-secondary flex-1">
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="btn-primary flex-1"
        >
          Continue
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={onNext}
        className="btn-ghost w-full mt-3 text-sm text-gray-500"
      >
        Skip (no location-specific weather)
      </button>
    </div>
  );
}
