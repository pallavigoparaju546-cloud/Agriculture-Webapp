import { useState } from 'react';
import { Search, Sprout, ChevronRight } from 'lucide-react';
import { SUPPORTED_CROPS } from '../../types';

const CROP_ICONS: Record<string, string> = {
  Rice: '🌾',
  Tomato: '🍅',
  Cotton: '🌿',
  Chilli: '🌶️',
  Maize: '🌽',
  Groundnut: '🥜',
  Potato: '🥔',
  Wheat: '🌾',
  Soybean: '🫘',
  Sugarcane: '🌿',
  Onion: '🧅',
  Cabbage: '🥬',
  Other: '🌱',
};

interface CropSelectorProps {
  selectedCrop: string;
  onSelect: (crop: string) => void;
  onNext: () => void;
}

export function CropSelector({ selectedCrop, onSelect, onNext }: CropSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [customCrop, setCustomCrop] = useState('');

  const filteredCrops = SUPPORTED_CROPS.filter((crop) =>
    crop.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (crop: string) => {
    onSelect(crop);
  };

  const handleCustomCropSubmit = () => {
    const trimmed = customCrop.trim();
    if (trimmed && /^[a-zA-Z\s-]+$/.test(trimmed)) {
      onSelect(trimmed);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Sprout className="w-8 h-8 text-green-600" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">What crop are you growing?</h2>
        <p className="mt-2 text-gray-500">Select the crop you'd like us to check</p>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <label htmlFor="crop-search" className="sr-only">Search crops</label>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" aria-hidden="true" />
        <input
          id="crop-search"
          type="search"
          className="form-input pl-10"
          placeholder="Search crops..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          autoComplete="off"
        />
      </div>

      {/* Crop grid */}
      <fieldset>
        <legend className="sr-only">Select your crop</legend>
        <div
          className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6"
          role="group"
          aria-label="Common crops"
        >
          {filteredCrops
            .filter((c) => c !== 'Other')
            .map((crop) => (
              <button
                key={crop}
                type="button"
                onClick={() => handleSelect(crop)}
                className={`
                  flex items-center gap-3 px-4 py-3.5 rounded-xl border-2 text-left font-medium transition-all
                  ${
                    selectedCrop === crop
                      ? 'border-green-600 bg-green-50 text-green-800 shadow-sm'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-green-300 hover:bg-green-50'
                  }
                `}
                aria-pressed={selectedCrop === crop}
                aria-label={`Select ${crop}`}
              >
                <span className="text-2xl" aria-hidden="true">{CROP_ICONS[crop] ?? '🌱'}</span>
                <span className="text-sm sm:text-base">{crop}</span>
              </button>
            ))}
        </div>
      </fieldset>

      {/* Custom crop input */}
      <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
        <p className="text-sm font-semibold text-gray-700 mb-2">My crop isn't listed:</p>
        <div className="flex gap-2">
          <label htmlFor="custom-crop" className="sr-only">Enter your crop name</label>
          <input
            id="custom-crop"
            type="text"
            className="form-input flex-1"
            placeholder="Enter crop name (e.g. Bitter Gourd)"
            value={customCrop}
            onChange={(e) => setCustomCrop(e.target.value)}
            maxLength={50}
            pattern="[a-zA-Z\s-]+"
          />
          <button
            type="button"
            onClick={handleCustomCropSubmit}
            className="btn-secondary whitespace-nowrap"
            disabled={!customCrop.trim() || !/^[a-zA-Z\s-]+$/.test(customCrop.trim())}
          >
            Add
          </button>
        </div>
        {customCrop && !/^[a-zA-Z\s-]+$/.test(customCrop) && (
          <p className="mt-1 text-xs text-red-600" role="alert">
            Please enter only letters, spaces, and hyphens.
          </p>
        )}
      </div>

      {/* Selected feedback */}
      {selectedCrop && (
        <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm font-medium flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">{CROP_ICONS[selectedCrop] ?? '🌱'}</span>
          <span>Selected: <strong>{selectedCrop}</strong></span>
        </div>
      )}

      {/* Next button */}
      <button
        type="button"
        onClick={onNext}
        disabled={!selectedCrop}
        className="btn-primary w-full text-lg py-4"
        aria-label={selectedCrop ? `Continue with ${selectedCrop}` : 'Please select a crop first'}
      >
        Continue
        <ChevronRight className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
  );
}
