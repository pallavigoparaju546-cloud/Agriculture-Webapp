import { useRef, useState, useCallback } from 'react';
import { Camera, Upload, X, ImageIcon, ChevronRight, ChevronLeft } from 'lucide-react';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

interface ImageUploaderProps {
  imageFile: File | null;
  imagePreviewUrl: string | null;
  onImageChange: (file: File, previewUrl: string) => void;
  onClearImage: () => void;
  onNext: () => void;
  onBack: () => void;
  cropName: string;
}

export function ImageUploader({
  imageFile,
  imagePreviewUrl,
  onImageChange,
  onClearImage,
  onNext,
  onBack,
  cropName,
}: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndSetImage = useCallback((file: File): boolean => {
    setError(null);

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only JPG, PNG, and WebP images are accepted. Please choose a different file.');
      return false;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError(`Image is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum size is ${MAX_SIZE_MB} MB.`);
      return false;
    }

    const previewUrl = URL.createObjectURL(file);
    onImageChange(file, previewUrl);
    return true;
  }, [onImageChange]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSetImage(file);
    // Reset so same file can be re-selected
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndSetImage(file);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Camera className="w-8 h-8 text-green-600" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Take or upload a photo</h2>
        <p className="mt-2 text-gray-500">
          Show us the affected part of your <strong>{cropName}</strong> plant
        </p>
      </div>

      {/* Tips */}
      <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
        <p className="text-sm font-semibold text-amber-800 mb-2">📸 For the best diagnosis:</p>
        <ul className="text-sm text-amber-700 space-y-1 list-disc list-inside">
          <li>Photograph in good natural light</li>
          <li>Get close to the affected leaf or area</li>
          <li>Show both sides of affected leaves if possible</li>
          <li>Include healthy plant parts for comparison</li>
        </ul>
      </div>

      {imagePreviewUrl ? (
        /* Image Preview */
        <div className="mb-6">
          <div className="relative rounded-2xl overflow-hidden bg-gray-100 max-h-72">
            <img
              src={imagePreviewUrl}
              alt={`Uploaded photo of ${cropName} plant`}
              className="w-full h-full object-contain max-h-72"
            />
            <button
              type="button"
              onClick={onClearImage}
              className="absolute top-3 right-3 p-2 bg-black/60 text-white rounded-full hover:bg-black/80 transition-colors"
              aria-label="Remove image and choose another"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-500 text-center">
            {imageFile?.name} ({((imageFile?.size ?? 0) / 1024 / 1024).toFixed(2)} MB)
          </p>
          <button
            type="button"
            onClick={onClearImage}
            className="btn-ghost w-full mt-2 text-sm"
          >
            Retake / Replace image
          </button>
        </div>
      ) : (
        /* Upload Area */
        <div className="mb-6 space-y-3">
          {/* Drag & Drop Zone */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Drag and drop an image here or press Enter to browse files"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={handleKeyDown}
            className={`
              border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all
              ${isDragging
                ? 'border-green-500 bg-green-50 scale-[1.02]'
                : 'border-gray-300 bg-gray-50 hover:border-green-400 hover:bg-green-50'
              }
            `}
          >
            <ImageIcon className="w-12 h-12 mx-auto text-gray-400 mb-3" aria-hidden="true" />
            <p className="font-semibold text-gray-700">Drop your image here</p>
            <p className="text-sm text-gray-500 mt-1">or click to browse files</p>
            <p className="text-xs text-gray-400 mt-2">JPG, PNG, WebP — max {MAX_SIZE_MB}MB</p>
          </div>

          {/* Hidden file inputs */}
          <input
            ref={fileInputRef}
            type="file"
            accept={ALLOWED_TYPES.join(',')}
            onChange={handleFileInput}
            className="sr-only"
            aria-label="Upload image from device"
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileInput}
            className="sr-only"
            aria-label="Take photo with camera"
          />

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-white border-2 border-gray-200 rounded-xl font-medium text-gray-700 hover:border-green-400 hover:bg-green-50 transition-colors"
            >
              <Upload className="w-5 h-5" aria-hidden="true" />
              Upload Photo
            </button>
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors"
            >
              <Camera className="w-5 h-5" aria-hidden="true" />
              Use Camera
            </button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
          role="alert"
          aria-live="assertive"
        >
          {error}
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
          disabled={!imagePreviewUrl}
          className="btn-primary flex-1"
          aria-label={imagePreviewUrl ? 'Continue with uploaded image' : 'Please upload an image first'}
        >
          Continue
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Skip option */}
      <button
        type="button"
        onClick={onNext}
        className="btn-ghost w-full mt-3 text-sm text-gray-500"
      >
        Continue without photo (reduces accuracy)
      </button>
    </div>
  );
}
