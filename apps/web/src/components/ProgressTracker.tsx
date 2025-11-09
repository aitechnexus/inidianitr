'use client';

interface Step {
  id: string;
  title: string;
  description: string;
  icon: string;
}

interface ProgressTrackerProps {
  currentStep: number;
  steps: Step[];
  completedSteps: number[];
  onStepClick?: (stepIndex: number) => void;
}

export default function ProgressTracker({
  currentStep,
  steps,
  completedSteps,
  onStepClick
}: ProgressTrackerProps) {
  const getStepStatus = (stepIndex: number): 'completed' | 'current' | 'upcoming' => {
    if (completedSteps.includes(stepIndex)) return 'completed';
    if (stepIndex === currentStep) return 'current';
    return 'upcoming';
  };

  const getStepColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500 border-green-500';
      case 'current':
        return 'bg-blue-500 border-blue-500';
      default:
        return 'bg-gray-200 border-gray-300';
    }
  };

  const getLineColor = (stepIndex: number) => {
    if (completedSteps.includes(stepIndex) || completedSteps.includes(stepIndex + 1)) {
      return 'bg-green-500';
    }
    if (stepIndex < currentStep) {
      return 'bg-blue-500';
    }
    return 'bg-gray-300';
  };

  const progressPercentage = Math.round((completedSteps.length / steps.length) * 100);

  return (
    <div className="w-full">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm font-bold text-blue-600">{progressPercentage}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>Started</span>
          <span>{completedSteps.length} of {steps.length} steps</span>
          <span>Complete</span>
        </div>
      </div>

      {/* Desktop: Horizontal Steps */}
      <div className="hidden md:block">
        <div className="relative">
          {/* Steps */}
          <div className="flex justify-between items-start">
            {steps.map((step, index) => {
              const status = getStepStatus(index);
              const isClickable = onStepClick && (status === 'completed' || status === 'current');

              return (
                <div
                  key={step.id}
                  className="flex flex-col items-center flex-1 relative"
                  style={{ zIndex: steps.length - index }}
                >
                  {/* Connector Line */}
                  {index < steps.length - 1 && (
                    <div
                      className={`absolute top-8 left-1/2 w-full h-1 ${getLineColor(index)} transition-all duration-300`}
                      style={{ transform: 'translateY(-50%)' }}
                    />
                  )}

                  {/* Step Circle */}
                  <button
                    onClick={() => isClickable && onStepClick?.(index)}
                    disabled={!isClickable}
                    className={`
                      relative z-10 flex items-center justify-center w-16 h-16 rounded-full border-4
                      ${getStepColor(status)}
                      ${isClickable ? 'cursor-pointer hover:scale-110' : 'cursor-not-allowed'}
                      transition-all duration-300 shadow-lg
                    `}
                  >
                    {status === 'completed' ? (
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <span className={`text-2xl ${status === 'current' ? 'text-white' : 'text-gray-500'}`}>
                        {step.icon}
                      </span>
                    )}
                  </button>

                  {/* Step Info */}
                  <div className="mt-4 text-center max-w-[150px]">
                    <p className={`text-sm font-semibold ${
                      status === 'completed' ? 'text-green-700' :
                      status === 'current' ? 'text-blue-700' :
                      'text-gray-500'
                    }`}>
                      Step {index + 1}
                    </p>
                    <p className={`text-xs font-medium mt-1 ${
                      status === 'completed' || status === 'current' ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {step.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile: Vertical Steps */}
      <div className="md:hidden space-y-4">
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          const isClickable = onStepClick && (status === 'completed' || status === 'current');

          return (
            <div key={step.id} className="relative">
              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div
                  className={`absolute left-8 top-16 w-1 h-full ${getLineColor(index)} transition-all duration-300`}
                  style={{ height: 'calc(100% + 1rem)' }}
                />
              )}

              {/* Step Row */}
              <button
                onClick={() => isClickable && onStepClick?.(index)}
                disabled={!isClickable}
                className={`
                  w-full flex items-start p-4 rounded-lg border-2
                  ${status === 'completed' ? 'border-green-500 bg-green-50' :
                    status === 'current' ? 'border-blue-500 bg-blue-50' :
                    'border-gray-300 bg-gray-50'}
                  ${isClickable ? 'hover:shadow-md cursor-pointer' : 'cursor-not-allowed'}
                  transition-all duration-200
                `}
              >
                {/* Step Circle */}
                <div className={`
                  relative z-10 flex items-center justify-center w-16 h-16 rounded-full border-4 flex-shrink-0
                  ${getStepColor(status)}
                  transition-all duration-300
                `}>
                  {status === 'completed' ? (
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span className={`text-2xl ${status === 'current' ? 'text-white' : 'text-gray-500'}`}>
                      {step.icon}
                    </span>
                  )}
                </div>

                {/* Step Info */}
                <div className="ml-4 flex-1 text-left">
                  <p className={`text-sm font-semibold ${
                    status === 'completed' ? 'text-green-700' :
                    status === 'current' ? 'text-blue-700' :
                    'text-gray-500'
                  }`}>
                    Step {index + 1}
                  </p>
                  <p className={`font-medium mt-1 ${
                    status === 'completed' || status === 'current' ? 'text-gray-900' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                  {status === 'completed' && (
                    <span className="inline-block mt-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      ✓ Completed
                    </span>
                  )}
                  {status === 'current' && (
                    <span className="inline-block mt-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      → In Progress
                    </span>
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-8 flex flex-wrap gap-4 justify-center text-sm">
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-green-500 mr-2"></div>
          <span className="text-gray-600">Completed</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-blue-500 mr-2"></div>
          <span className="text-gray-600">Current Step</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-gray-300 mr-2"></div>
          <span className="text-gray-600">Upcoming</span>
        </div>
      </div>
    </div>
  );
}

// Example usage with default steps
export const defaultFilingSteps: Step[] = [
  {
    id: 'mode',
    title: 'Filing Mode',
    description: 'Choose your filing method',
    icon: '🎯'
  },
  {
    id: 'personal',
    title: 'Personal Details',
    description: 'PAN, Aadhaar, basic info',
    icon: '👤'
  },
  {
    id: 'business',
    title: 'Business Profile',
    description: 'Business details & turnover',
    icon: '🏢'
  },
  {
    id: 'income',
    title: 'Income Details',
    description: 'All sources of income',
    icon: '💰'
  },
  {
    id: 'deductions',
    title: 'Deductions',
    description: 'Tax-saving investments',
    icon: '📊'
  },
  {
    id: 'tax-payments',
    title: 'Tax Payments',
    description: 'TDS & advance tax',
    icon: '💳'
  },
  {
    id: 'bank',
    title: 'Bank Details',
    description: 'Account for refund',
    icon: '🏦'
  },
  {
    id: 'review',
    title: 'Review',
    description: 'Verify all information',
    icon: '🔍'
  },
  {
    id: 'verification',
    title: 'Verification',
    description: 'Declaration & e-verify',
    icon: '✍️'
  },
  {
    id: 'submit',
    title: 'Submit',
    description: 'File your return',
    icon: '✅'
  }
];

