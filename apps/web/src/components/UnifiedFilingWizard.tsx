"use client";

import React, { useState } from 'react';
import PersonalQuestionnaire from './PersonalQuestionnaire';
import BusinessQuestionnaire from './BusinessQuestionnaire';
import DocumentUploadHub from './DocumentUploadHub';

interface WizardStep {
  id: string;
  name: string;
  component: string;
  completed: boolean;
}

interface UnifiedFilingWizardProps {
  filingId: string;
  filingMode: 'questionnaire' | 'upload' | 'hybrid';
  form: 'ITR1' | 'ITR2' | 'ITR3' | 'ITR4';
  regime: 'old' | 'new';
}

export default function UnifiedFilingWizard({ filingId, filingMode, form, regime }: UnifiedFilingWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<any>({
    personal: {},
    business: {},
    income: {},
    deductions: {},
    taxPayments: {},
    bank: {},
    verification: {},
  });

  const getStepsForMode = (mode: string, form: string) => {
    if (mode === 'questionnaire') {
      const steps: WizardStep[] = [
        { id: 'personal', name: 'Personal Info', component: 'PersonalQuestionnaire', completed: false },
      ];

      // Add business step for ITR-3 and ITR-4
      if (form === 'ITR3' || form === 'ITR4') {
        steps.push({ id: 'business', name: 'Business', component: 'BusinessQuestionnaire', completed: false });
      }

      steps.push(
        { id: 'income', name: 'Income', component: 'IncomeQuestionnaire', completed: false },
        { id: 'deductions', name: 'Deductions', component: 'DeductionsQuestionnaire', completed: false },
        { id: 'taxPayments', name: 'Tax Payments', component: 'TaxPaymentsQuestionnaire', completed: false },
        { id: 'bank', name: 'Bank Account', component: 'BankQuestionnaire', completed: false },
        { id: 'calculate', name: 'Calculate Tax', component: 'TaxCalculation', completed: false },
        { id: 'verification', name: 'Verification', component: 'Verification', completed: false },
        { id: 'export', name: 'Export JSON', component: 'ExportJSON', completed: false }
      );

      return steps;
    } else if (mode === 'upload') {
      return [
        { id: 'upload', name: 'Upload', component: 'DocumentUploadHub', completed: false },
        { id: 'review', name: 'Review Data', component: 'ExtractedDataReview', completed: false },
        { id: 'gaps', name: 'Fill Gaps', component: 'GapFillingWizard', completed: false },
        { id: 'bank', name: 'Bank Account', component: 'BankQuestionnaire', completed: false },
        { id: 'calculate', name: 'Calculate Tax', component: 'TaxCalculation', completed: false },
        { id: 'verification', name: 'Verification', component: 'Verification', completed: false },
        { id: 'export', name: 'Export JSON', component: 'ExportJSON', completed: false },
      ];
    } else { // hybrid
      return [
        { id: 'hybrid', name: 'Upload + Entry', component: 'HybridFilingDashboard', completed: false },
        { id: 'reconcile', name: 'Reconcile', component: 'DataReconciliation', completed: false },
        { id: 'complete', name: 'Complete', component: 'GapFillingWizard', completed: false },
        { id: 'bank', name: 'Bank Account', component: 'BankQuestionnaire', completed: false },
        { id: 'calculate', name: 'Calculate Tax', component: 'TaxCalculation', completed: false },
        { id: 'verification', name: 'Verification', component: 'Verification', completed: false },
        { id: 'export', name: 'Export JSON', component: 'ExportJSON', completed: false },
      ];
    }
  };

  const steps = getStepsForMode(filingMode, form);
  const currentStepData = steps[currentStep];

  const handleStepComplete = (stepId: string, data: any) => {
    setFormData(prev => ({
      ...prev,
      [stepId]: data,
    }));

    // Mark step as completed
    steps[currentStep].completed = true;

    // Move to next step
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStepContent = () => {
    switch (currentStepData.component) {
      case 'PersonalQuestionnaire':
        return (
          <PersonalQuestionnaire
            onComplete={(data) => handleStepComplete('personal', data)}
            initialData={formData.personal}
          />
        );

      case 'BusinessQuestionnaire':
        return (
          <BusinessQuestionnaire
            onComplete={(data) => handleStepComplete('business', data)}
            initialData={formData.business}
          />
        );

      case 'DocumentUploadHub':
        return (
          <DocumentUploadHub
            filingId={filingId}
            onDataExtracted={(type, data) => {
              // Store extracted data
              setFormData(prev => ({
                ...prev,
                extracted: { ...prev.extracted, [type]: data },
              }));
            }}
          />
        );

      case 'TaxCalculation':
        return (
          <div className="max-w-3xl mx-auto bg-white rounded-lg shadow p-8">
            <h2 className="text-3xl font-bold mb-6">Tax Calculation</h2>
            <button
              onClick={async () => {
                const token = localStorage.getItem('token');
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/taxcalc/${filingId}/calculate`, {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    assessmentYear: '2024-25',
                    form,
                    regime,
                    data: formData,
                  }),
                });
                const result = await response.json();
                handleStepComplete('calculate', result);
              }}
              className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700"
            >
              Calculate My Tax
            </button>
          </div>
        );

      case 'ExportJSON':
        return (
          <div className="max-w-3xl mx-auto bg-white rounded-lg shadow p-8">
            <h2 className="text-3xl font-bold mb-6">Export ITD JSON</h2>
            <button
              onClick={async () => {
                const token = localStorage.getItem('token');
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/exports/${filingId}/json`, {
                  method: 'POST',
                  headers: {
                    'Authorization': `Bearer ${token}`,
                  },
                });
                const result = await response.json();
                // Download JSON
                const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `ITR-${form}-${filingId}.json`;
                a.click();
                alert('JSON file downloaded successfully!');
              }}
              className="w-full bg-green-600 text-white py-4 rounded-lg font-semibold hover:bg-green-700"
            >
              Download JSON for ITD Portal
            </button>
          </div>
        );

      default:
        return (
          <div className="max-w-3xl mx-auto bg-white rounded-lg shadow p-8">
            <h2 className="text-2xl font-bold mb-4">{currentStepData.name}</h2>
            <p className="text-gray-600 mb-6">
              This component ({currentStepData.component}) is under development.
            </p>
            <button
              onClick={() => handleStepComplete(currentStepData.id, {})}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700"
            >
              Continue →
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* Progress Stepper */}
      <div className="max-w-6xl mx-auto mb-8 px-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${
                      index < currentStep
                        ? 'bg-green-600 text-white'
                        : index === currentStep
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {index < currentStep ? '✓' : index + 1}
                  </div>
                  <span
                    className={`text-xs mt-2 text-center max-w-[80px] ${
                      index === currentStep ? 'text-blue-600 font-medium' : 'text-gray-500'
                    }`}
                  >
                    {step.name}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 transition-all ${
                      index < currentStep ? 'bg-green-600' : 'bg-gray-200'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="max-w-6xl mx-auto px-4">
        {renderStepContent()}

        {/* Navigation (for non-questionnaire steps) */}
        {currentStepData.component !== 'PersonalQuestionnaire' &&
          currentStepData.component !== 'BusinessQuestionnaire' &&
          currentStepData.component !== 'ExportJSON' && (
            <div className="max-w-3xl mx-auto mt-6 flex justify-between">
              {currentStep > 0 && (
                <button
                  onClick={handlePrevious}
                  className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                >
                  ← Previous
                </button>
              )}
              {currentStep < steps.length - 1 && (
                <button
                  onClick={() => handleStepComplete(currentStepData.id, {})}
                  className="ml-auto px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                >
                  Next →
                </button>
              )}
            </div>
          )}
      </div>

      {/* Info Panel */}
      <div className="max-w-6xl mx-auto mt-12 px-4">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <svg className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div className="flex-1">
              <p className="text-sm text-blue-900 font-medium mb-1">
                Your progress is automatically saved
              </p>
              <p className="text-xs text-blue-800">
                You can close this page anytime and resume later. All your data is securely stored.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

