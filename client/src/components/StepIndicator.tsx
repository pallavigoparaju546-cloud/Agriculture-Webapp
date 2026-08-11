import type { DiagnosisStep } from '../types';

interface StepConfig {
  key: DiagnosisStep;
  label: string;
  shortLabel: string;
}

const STEPS: StepConfig[] = [
  { key: 'crop', label: 'Select Crop', shortLabel: 'Crop' },
  { key: 'image', label: 'Upload Photo', shortLabel: 'Photo' },
  { key: 'location', label: 'Your Location', shortLabel: 'Location' },
  { key: 'observations', label: 'Observations', shortLabel: 'Notes' },
];

interface StepIndicatorProps {
  currentStep: DiagnosisStep;
}

const STEP_ORDER: DiagnosisStep[] = ['crop', 'image', 'location', 'observations', 'analyzing', 'result'];

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentIndex = STEP_ORDER.indexOf(currentStep);

  if (currentStep === 'analyzing' || currentStep === 'result') {
    return null;
  }

  return (
    <nav aria-label="Diagnosis steps" className="mb-8">
      <ol className="flex items-center justify-center gap-2 sm:gap-4">
        {STEPS.map((step, index) => {
          const stepIndex = STEP_ORDER.indexOf(step.key);
          const isComplete = stepIndex < currentIndex;
          const isActive = step.key === currentStep;

          return (
            <li key={step.key} className="flex items-center gap-2 sm:gap-4">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`
                    w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all
                    ${isComplete ? 'bg-green-700 text-white' : ''}
                    ${isActive ? 'bg-green-600 text-white ring-4 ring-green-200' : ''}
                    ${!isComplete && !isActive ? 'bg-gray-200 text-gray-500' : ''}
                  `}
                  aria-current={isActive ? 'step' : undefined}
                >
                  {isComplete ? (
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={3}
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                <span
                  className={`text-xs font-medium hidden sm:block ${
                    isActive ? 'text-green-700' : isComplete ? 'text-green-600' : 'text-gray-400'
                  }`}
                >
                  {step.shortLabel}
                </span>
              </div>

              {/* Connector line */}
              {index < STEPS.length - 1 && (
                <div
                  className={`h-0.5 w-8 sm:w-12 rounded-full transition-colors ${
                    stepIndex < currentIndex ? 'bg-green-600' : 'bg-gray-200'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>

      {/* Screen reader only: current step announcement */}
      <p className="sr-only" aria-live="polite">
        Step {currentIndex + 1} of {STEPS.length}:{' '}
        {STEPS.find((s) => s.key === currentStep)?.label}
      </p>
    </nav>
  );
}
