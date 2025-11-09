'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// Import all 20 components
import FilingModeSelector from '@/components/FilingModeSelector';
import EligibilityWizard from '@/components/EligibilityWizard';
import PersonalQuestionnaire from '@/components/PersonalQuestionnaire';
import BusinessQuestionnaire from '@/components/BusinessQuestionnaire';
import IncomeQuestionnaire from '@/components/IncomeQuestionnaire';
import DeductionsQuestionnaire from '@/components/DeductionsQuestionnaire';
import TaxPaymentsForm from '@/components/TaxPaymentsForm';
import BankDetailsForm from '@/components/BankDetailsForm';
import VerificationForm from '@/components/VerificationForm';
import TaxSummaryCard from '@/components/TaxSummaryCard';
import ComparisonCard from '@/components/ComparisonCard';
import ReviewScreen from '@/components/ReviewScreen';
import ProgressTracker from '@/components/ProgressTracker';
import ExportOptions from '@/components/ExportOptions';
import DocumentUploadHub from '@/components/DocumentUploadHub';

export default function FilingWizardPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [filingMode, setFilingMode] = useState<'questionnaire' | 'upload' | 'hybrid'>('questionnaire');
  const [filingId, setFilingId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string>('');
  
  // Filing data state
  const [filingData, setFilingData] = useState({
    assessmentYear: '2025-26',
    itrType: '',
    regime: 'new',
    personalDetails: {},
    businessDetails: {},
    incomeDetails: {},
    deductions: {},
    taxPayments: {},
    bankDetails: {},
    verification: {},
    taxCalculation: null,
  });

  // Steps configuration for ProgressTracker
  const progressSteps = [
    { id: 'mode', title: 'Filing Mode', description: 'Choose your filing method', icon: '🎯' },
    { id: 'eligibility', title: 'Eligibility', description: 'Determine ITR type', icon: '✓' },
    { id: 'personal', title: 'Personal Details', description: 'PAN, Aadhaar, basic info', icon: '👤' },
    { id: 'business', title: 'Business Profile', description: 'Business details', icon: '🏢' },
    { id: 'income', title: 'Income', description: 'All sources of income', icon: '💰' },
    { id: 'deductions', title: 'Deductions', description: 'Tax-saving investments', icon: '📊' },
    { id: 'taxPayments', title: 'Tax Payments', description: 'TDS & advance tax', icon: '💳' },
    { id: 'bank', title: 'Bank Details', description: 'Account for refund', icon: '🏦' },
    { id: 'review', title: 'Review', description: 'Verify all information', icon: '🔍' },
    { id: 'calculation', title: 'Tax Calculation', description: 'Calculate liability', icon: '🧮' },
    { id: 'verification', title: 'Verification', description: 'Declaration & e-verify', icon: '✍️' },
    { id: 'export', title: 'Export', description: 'Download & submit', icon: '✅' },
  ];

  // Completed steps tracking (0-based indices)
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  useEffect(() => {
    // Check authentication
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    // Create a new filing
    createFiling();
  }, []);

  const createFiling = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/filings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          assessment_year: '2025-26',
          itr_type: 'ITR-1',
          regime: 'new',
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setFilingId(data.id);
        setIsLoading(false);
      } else {
        // If API fails, continue with local state
        setFilingId('local-' + Date.now());
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Failed to create filing:', error);
      setFilingId('local-' + Date.now());
      setIsLoading(false);
    }
  };

  const handleNext = async (stepData?: any) => {
    // Save step data to state
    let updatedData = filingData;
    if (stepData) {
      updatedData = {
        ...filingData,
        ...stepData,
      };
      setFilingData(updatedData);
    }

    // Save to backend
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/filings/${filingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ay: updatedData.assessmentYear,
          form: updatedData.itrType || 'ITR1',
          regime: updatedData.regime,
          status: 'draft',
          payload_json: updatedData, // Store full data as JSON
        }),
      });

      if (response.ok) {
        setSaveMessage('✓ Saved');
        setTimeout(() => setSaveMessage(''), 2000);
      } else {
        console.error('Failed to save:', await response.text());
        setSaveMessage('⚠ Save failed (continuing anyway)');
        setTimeout(() => setSaveMessage(''), 3000);
      }
    } catch (error) {
      console.error('Failed to save:', error);
      setSaveMessage('⚠ Save failed (continuing anyway)');
      setTimeout(() => setSaveMessage(''), 3000);
    } finally {
      setIsSaving(false);
    }

    // Mark current step as completed
    if (!completedSteps.includes(currentStep - 1)) {
      setCompletedSteps(prev => [...prev, currentStep - 1]);
    }

    // Move to next step
    if (currentStep < progressSteps.length) {
      setCurrentStep(currentStep + 1);
      window.scrollTo(0, 0);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo(0, 0);
    }
  };

  const handleSave = async () => {
    // Manual save to backend
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:8000/filings/${filingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ay: filingData.assessmentYear,
          form: filingData.itrType || 'ITR1',
          regime: filingData.regime,
          status: 'draft',
          payload_json: filingData,
        }),
      });

      if (response.ok) {
        setSaveMessage('✓ Progress saved successfully!');
        setTimeout(() => setSaveMessage(''), 3000);
      } else {
        setSaveMessage('✗ Failed to save progress');
        setTimeout(() => setSaveMessage(''), 3000);
      }
    } catch (error) {
      console.error('Failed to save:', error);
      setSaveMessage('✗ Failed to save progress');
      setTimeout(() => setSaveMessage(''), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  const renderStep = () => {
    const step = progressSteps[currentStep - 1];

    switch (step.id) {
      case 'mode':
        return (
          <FilingModeSelector
            selectedMode={filingMode}
            onSelect={(mode) => {
              setFilingMode(mode);
              handleNext({ filingMode: mode });
            }}
          />
        );

      case 'eligibility':
        return (
          <EligibilityWizard
            onComplete={(itrType) => {
              handleNext({ itrType });
            }}
          />
        );

      case 'personal':
        return (
          <div>
            <PersonalQuestionnaire
              onComplete={(data) => handleNext({ personalDetails: data })}
              initialData={filingData.personalDetails}
            />
            <button
              onClick={handleBack}
              className="mt-4 px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Back
            </button>
          </div>
        );

      case 'business':
        return (
          <div>
            <BusinessQuestionnaire
              onComplete={(data) => handleNext({ businessDetails: data })}
              initialData={filingData.businessDetails}
            />
            <div className="flex justify-between mt-4">
              <button
                onClick={handleBack}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Back
              </button>
              <button
                onClick={() => handleNext()}
                className="px-6 py-2 text-blue-600 hover:text-blue-700"
              >
                Skip (Not applicable)
              </button>
            </div>
          </div>
        );

      case 'income':
        return (
          <div>
            <IncomeQuestionnaire
              onComplete={(data) => handleNext({ incomeDetails: data })}
              initialData={filingData.incomeDetails}
              showBusiness={true}
            />
            <button
              onClick={handleBack}
              className="mt-4 px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Back
            </button>
          </div>
        );

      case 'deductions':
        return (
          <div>
            <DeductionsQuestionnaire
              onDataChange={(data) => {
                setFilingData(prev => ({ ...prev, deductions: { ...prev.deductions, ...data } }));
              }}
              initialData={filingData.deductions}
              regime={filingData.regime as 'new' | 'old'}
            />
            <div className="flex justify-between mt-4">
              <button
                onClick={handleBack}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Back
              </button>
              <button
                onClick={() => handleNext()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Continue
              </button>
            </div>
          </div>
        );

      case 'taxPayments':
        return (
          <div>
            <TaxPaymentsForm
              onDataChange={(data) => {
                setFilingData(prev => ({ ...prev, taxPayments: { ...prev.taxPayments, ...data } }));
              }}
              initialData={filingData.taxPayments}
            />
            <div className="flex justify-between mt-4">
              <button
                onClick={handleBack}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Back
              </button>
              <button
                onClick={() => handleNext()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Continue
              </button>
            </div>
          </div>
        );

      case 'bank':
        return (
          <div>
            <BankDetailsForm
              onDataChange={(data) => {
                setFilingData(prev => ({ ...prev, bankDetails: { ...prev.bankDetails, ...data } }));
              }}
              initialData={filingData.bankDetails}
            />
            <div className="flex justify-between mt-4">
              <button
                onClick={handleBack}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Back
              </button>
              <button
                onClick={() => handleNext()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Continue
              </button>
            </div>
          </div>
        );

      case 'review':
        return (
          <div>
            <ReviewScreen
              filingData={filingData}
              onEdit={(section) => {
                // Map section names to step numbers
                const sectionToStep: Record<string, number> = {
                  'personal': 3,
                  'business': 4,
                  'income': 5,
                  'deductions': 6,
                  'taxPayments': 7,
                  'bank': 8,
                };
                const stepNum = sectionToStep[section] || 1;
                setCurrentStep(stepNum);
              }}
              onConfirm={handleNext}
            />
            <button
              onClick={handleBack}
              className="mt-4 px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Back
            </button>
          </div>
        );

      case 'calculation':
        return (
          <div className="space-y-6">
            {filingData.taxCalculation ? (
              <>
                <TaxSummaryCard
                  calculation={filingData.taxCalculation}
                  regime={filingData.regime as 'new' | 'old'}
                  assessmentYear={filingData.assessmentYear}
                />
                
                <ComparisonCard
                  oldRegime={filingData.taxCalculation?.oldRegime}
                  newRegime={filingData.taxCalculation?.newRegime}
                  onRegimeSelect={(regime) => {
                    setFilingData(prev => ({ ...prev, regime }));
                  }}
                />
              </>
            ) : (
              <div className="text-center py-8">
                <button
                  onClick={async () => {
                    // Call tax calculation API
                    try {
                      const token = localStorage.getItem('token');
                      
                      // Prepare clean data for API (avoid circular references)
                      const income = filingData.incomeDetails || {};
                      const deductions = filingData.deductions || {};
                      
                      // Calculate salary income
                      const salaryIncome = (
                        (income.salary_gross || 0) -
                        (income.salary_hra || 0)
                      );
                      
                      // Calculate business income
                      const businessIncome = income.business_presumptive_income || 
                        Math.max(0, (income.business_gross_receipts || 0) - (income.business_expenses || 0));
                      
                      // Calculate capital gains
                      const capitalGains = (
                        (income.capital_gains_stcg_equity || 0) +
                        (income.capital_gains_ltcg_equity || 0) +
                        (income.capital_gains_stcg_other || 0) +
                        (income.capital_gains_ltcg_other || 0)
                      );
                      
                      // Calculate other income
                      const otherIncome = (
                        (income.other_sources_interest_savings || 0) +
                        (income.other_sources_interest_deposits || 0) +
                        (income.other_sources_dividend || 0) +
                        (income.other_sources_other || 0)
                      );
                      
                      // Calculate Section 80C deductions
                      const deductions80c = (
                        (deductions.sec_80c_lic || 0) +
                        (deductions.sec_80c_ppf || 0) +
                        (deductions.sec_80c_epf || 0) +
                        (deductions.sec_80c_elss || 0) +
                        (deductions.sec_80c_nsc || 0) +
                        (deductions.sec_80c_home_loan_principal || 0) +
                        (deductions.sec_80c_sukanya_samriddhi || 0) +
                        (deductions.sec_80c_tuition_fees || 0) +
                        (deductions.sec_80c_fd || 0)
                      );
                      
                      // Calculate Section 80D deductions
                      const deductions80d = (
                        (deductions.sec_80d_self || 0) +
                        (deductions.sec_80d_parents || 0) +
                        (deductions.sec_80d_preventive_checkup || 0)
                      );
                      
                      // Calculate Section 80G deductions
                      const deductions80g = (
                        (deductions.sec_80g_donations_100 || 0) +
                        (deductions.sec_80g_donations_50 || 0)
                      );
                      
                      // Calculate other deductions
                      const otherDeductions = (
                        (deductions.sec_80e_education_loan_interest || 0) +
                        (deductions.sec_80tta_interest_savings || 0) +
                        (deductions.sec_80eea_home_loan_interest || 0) +
                        (deductions.sec_80ccd_1b_nps || 0) +
                        (deductions.sec_80u_disability || 0) +
                        (deductions.sec_80dd_disability_dependent || 0) +
                        (deductions.sec_80ddb_medical_treatment || 0)
                      );
                      
                      const requestData = {
                        // Income from various sources
                        salary_income: salaryIncome,
                        business_income: businessIncome,
                        capital_gains: capitalGains,
                        other_income: otherIncome,
                        
                        // Deductions
                        deductions_80c: deductions80c,
                        deductions_80d: deductions80d,
                        deductions_80g: deductions80g,
                        other_deductions: otherDeductions,
                        
                        // Tax regime and entity
                        regime: filingData.regime || 'new',
                        entity_type: filingData.businessDetails?.entity_type || 'individual',
                        age: filingData.personalDetails?.age ? parseInt(filingData.personalDetails.age) : null,
                        
                        // Assessment year
                        assessment_year: filingData.assessmentYear || '2025-26'
                      };
                      
                      console.log('Sending tax calculation request:', requestData);
                      
                      const response = await fetch(`http://localhost:8000/taxcalc/${filingId}/calculate`, {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${token}`,
                        },
                        body: JSON.stringify(requestData),
                      });
                      
                      if (response.ok) {
                        const calculation = await response.json();
                        console.log('Tax calculation result:', calculation);
                        setFilingData(prev => ({
                          ...prev,
                          taxCalculation: calculation,
                        }));
                      } else {
                        const error = await response.json();
                        console.error('API error:', error);
                        alert(`Failed to calculate tax: ${error.detail || 'Unknown error'}`);
                      }
                    } catch (error) {
                      console.error('Calculation failed:', error);
                      alert(`Failed to calculate tax: ${error.message}`);
                    }
                  }}
                  className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-lg font-semibold"
                >
                  🧮 Calculate Tax
                </button>
                
                {/* Debug info */}
                <div className="mt-4 text-sm text-gray-600 bg-gray-50 p-4 rounded">
                  <p className="font-semibold mb-2">Data Summary:</p>
                  <p>Salary: ₹{(filingData.incomeDetails?.salary_gross || 0).toLocaleString()}</p>
                  <p>Business: ₹{(filingData.incomeDetails?.business_gross_receipts || 0).toLocaleString()}</p>
                  <p>80C Deductions: ₹{(
                    (filingData.deductions?.sec_80c_lic || 0) +
                    (filingData.deductions?.sec_80c_ppf || 0) +
                    (filingData.deductions?.sec_80c_epf || 0)
                  ).toLocaleString()}</p>
                  <p className="text-xs mt-2 text-gray-500">Click "Calculate Tax" to see complete breakdown</p>
                </div>
              </div>
            )}

            <div className="flex justify-between">
              <button
                onClick={handleBack}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Back
              </button>
              <button
                onClick={handleNext}
                disabled={!filingData.taxCalculation}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            </div>
          </div>
        );

      case 'verification':
        return (
          <div>
            <VerificationForm
              onDataChange={(data) => {
                setFilingData(prev => ({ ...prev, verification: { ...prev.verification, ...data } }));
              }}
              initialData={filingData.verification}
              userName={filingData.personalDetails?.name || 'User'}
            />
            <div className="flex justify-between mt-4">
              <button
                onClick={handleBack}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Back
              </button>
              <button
                onClick={() => handleNext()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Continue to Export
              </button>
            </div>
          </div>
        );

      case 'export':
        return (
          <div>
            <ExportOptions
              filingId={filingId}
              filingData={filingData}
              onExport={async (format) => {
                try {
                  const token = localStorage.getItem('token');
                  const response = await fetch(`http://localhost:8000/exports/${filingId}/${format}`, {
                    method: 'POST',
                    headers: {
                      'Authorization': `Bearer ${token}`,
                    },
                  });
                  
                  if (response.ok) {
                    const blob = await response.blob();
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `ITR_${filingData.assessmentYear}_${format}.${format}`;
                    document.body.appendChild(a);
                    a.click();
                    window.URL.revokeObjectURL(url);
                    document.body.removeChild(a);
                  }
                } catch (error) {
                  console.error('Export failed:', error);
                  alert('Failed to export. Please try again.');
                }
              }}
            />
            <div className="flex justify-between mt-8">
              <button
                onClick={handleBack}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Back
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                ✅ Complete & Return to Dashboard
              </button>
            </div>
          </div>
        );

      default:
        return <div>Step not found</div>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Creating your filing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-2xl font-bold text-blue-600">
              IndiaIT Filing
            </Link>
            <div className="flex items-center gap-4">
              {/* Save Status Indicator */}
              {isSaving && (
                <span className="text-sm text-blue-600 flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              )}
              {saveMessage && !isSaving && (
                <span className={`text-sm ${saveMessage.includes('✓') ? 'text-green-600' : 'text-orange-600'}`}>
                  {saveMessage}
                </span>
              )}
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                💾 Save Progress
              </button>
              <Link
                href="/dashboard"
                className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium"
              >
                Exit
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Tracker */}
      <div className="bg-white border-b border-gray-200 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ProgressTracker
            steps={progressSteps}
            currentStep={currentStep - 1}
            completedSteps={completedSteps}
            onStepClick={(stepIndex) => {
              // Only allow going back to completed steps
              if (completedSteps.includes(stepIndex)) {
                setCurrentStep(stepIndex + 1);
              }
            }}
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Step {currentStep}: {progressSteps[currentStep - 1].title}
          </h2>

          {renderStep()}
        </div>

        {/* Help Section */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            💡 <strong>Need help?</strong> All fields marked with * are mandatory. 
            You can save your progress and come back anytime.
          </p>
        </div>
      </main>
    </div>
  );
}

