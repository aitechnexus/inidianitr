'use client';

import { useState } from 'react';

interface DeductionsData {
  // Section 80C (up to ₹1,50,000)
  sec_80c_lic: number;
  sec_80c_ppf: number;
  sec_80c_epf: number;
  sec_80c_elss: number;
  sec_80c_nsc: number;
  sec_80c_home_loan_principal: number;
  sec_80c_sukanya_samriddhi: number;
  sec_80c_tuition_fees: number;
  sec_80c_fd: number;
  
  // Section 80D (Health Insurance)
  sec_80d_self: number;
  sec_80d_parents: number;
  sec_80d_preventive_checkup: number;
  
  // Section 80E (Education Loan Interest)
  sec_80e_education_loan_interest: number;
  
  // Section 80G (Donations)
  sec_80g_donations_100: number;
  sec_80g_donations_50: number;
  
  // Section 80TTA/80TTB (Interest on Savings)
  sec_80tta_interest_savings: number;
  
  // Section 80EEA (Home Loan Interest - Affordable Housing)
  sec_80eea_home_loan_interest: number;
  
  // Section 80CCD(1B) (NPS - Additional)
  sec_80ccd_1b_nps: number;
  
  // Other deductions
  sec_80u_disability: number;
  sec_80dd_disability_dependent: number;
  sec_80ddb_medical_treatment: number;
}

interface DeductionsQuestionnaireProps {
  onDataChange: (data: Partial<DeductionsData>) => void;
  initialData?: Partial<DeductionsData>;
  regime: 'new' | 'old';
}

export default function DeductionsQuestionnaire({
  onDataChange,
  initialData = {},
  regime
}: DeductionsQuestionnaireProps) {
  const [deductions, setDeductions] = useState<DeductionsData>({
    sec_80c_lic: initialData.sec_80c_lic || 0,
    sec_80c_ppf: initialData.sec_80c_ppf || 0,
    sec_80c_epf: initialData.sec_80c_epf || 0,
    sec_80c_elss: initialData.sec_80c_elss || 0,
    sec_80c_nsc: initialData.sec_80c_nsc || 0,
    sec_80c_home_loan_principal: initialData.sec_80c_home_loan_principal || 0,
    sec_80c_sukanya_samriddhi: initialData.sec_80c_sukanya_samriddhi || 0,
    sec_80c_tuition_fees: initialData.sec_80c_tuition_fees || 0,
    sec_80c_fd: initialData.sec_80c_fd || 0,
    sec_80d_self: initialData.sec_80d_self || 0,
    sec_80d_parents: initialData.sec_80d_parents || 0,
    sec_80d_preventive_checkup: initialData.sec_80d_preventive_checkup || 0,
    sec_80e_education_loan_interest: initialData.sec_80e_education_loan_interest || 0,
    sec_80g_donations_100: initialData.sec_80g_donations_100 || 0,
    sec_80g_donations_50: initialData.sec_80g_donations_50 || 0,
    sec_80tta_interest_savings: initialData.sec_80tta_interest_savings || 0,
    sec_80eea_home_loan_interest: initialData.sec_80eea_home_loan_interest || 0,
    sec_80ccd_1b_nps: initialData.sec_80ccd_1b_nps || 0,
    sec_80u_disability: initialData.sec_80u_disability || 0,
    sec_80dd_disability_dependent: initialData.sec_80dd_disability_dependent || 0,
    sec_80ddb_medical_treatment: initialData.sec_80ddb_medical_treatment || 0,
  });

  const [warnings, setWarnings] = useState<string[]>([]);

  const handleChange = (field: keyof DeductionsData, value: number) => {
    // Validate non-negative
    if (value < 0) value = 0;
    
    const updated = { ...deductions, [field]: value };
    setDeductions(updated);
    onDataChange(updated);
    
    // Clear warnings on change
    setWarnings([]);
  };

  // Calculate Section 80C total (max ₹1,50,000)
  const section80CTotal = Math.min(
    150000,
    deductions.sec_80c_lic +
    deductions.sec_80c_ppf +
    deductions.sec_80c_epf +
    deductions.sec_80c_elss +
    deductions.sec_80c_nsc +
    deductions.sec_80c_home_loan_principal +
    deductions.sec_80c_sukanya_samriddhi +
    deductions.sec_80c_tuition_fees +
    deductions.sec_80c_fd
  );

  // Calculate Section 80D total (max ₹25,000 self + ₹25,000/₹50,000 parents)
  const section80DTotal = Math.min(
    75000,
    deductions.sec_80d_self +
    deductions.sec_80d_parents +
    deductions.sec_80d_preventive_checkup
  );

  const totalDeductions = section80CTotal + section80DTotal + 
    deductions.sec_80e_education_loan_interest +
    deductions.sec_80g_donations_100 +
    deductions.sec_80g_donations_50 +
    deductions.sec_80tta_interest_savings +
    deductions.sec_80eea_home_loan_interest +
    deductions.sec_80ccd_1b_nps +
    deductions.sec_80u_disability +
    deductions.sec_80dd_disability_dependent +
    deductions.sec_80ddb_medical_treatment;

  // Reusable input field component
  const InputField = ({ 
    label, 
    field, 
    maxValue,
    helpText 
  }: { 
    label: string; 
    field: keyof DeductionsData; 
    maxValue?: number;
    helpText?: string;
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        type="number"
        value={deductions[field] === 0 ? '' : deductions[field]}
        onChange={(e) => {
          let value = e.target.value === '' ? 0 : Number(e.target.value);
          if (maxValue && value > maxValue) value = maxValue;
          handleChange(field, value);
        }}
        placeholder="0"
        min="0"
        step="1"
        max={maxValue}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
      />
      {helpText && <p className="text-xs text-gray-500 mt-1">{helpText}</p>}
      {maxValue && (
        <p className="text-xs text-gray-500 mt-1">Maximum: ₹{maxValue.toLocaleString('en-IN')}</p>
      )}
    </div>
  );

  if (regime === 'new') {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-start">
          <svg className="w-6 h-6 text-yellow-600 mr-3 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h3 className="text-lg font-semibold text-yellow-900 mb-2">
              New Tax Regime Selected
            </h3>
            <p className="text-yellow-800">
              The new tax regime does not allow most deductions under Chapter VI-A (80C, 80D, etc.). 
              Only a few deductions like Section 80CCD(2) (employer NPS contribution) and Section 80JJA are allowed.
            </p>
            <p className="text-yellow-800 mt-2">
              Consider switching to the old tax regime if you have significant deductions to claim.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate 80C raw total for validation
  const section80CRawTotal = deductions.sec_80c_lic +
    deductions.sec_80c_ppf +
    deductions.sec_80c_epf +
    deductions.sec_80c_elss +
    deductions.sec_80c_nsc +
    deductions.sec_80c_home_loan_principal +
    deductions.sec_80c_sukanya_samriddhi +
    deductions.sec_80c_tuition_fees +
    deductions.sec_80c_fd;

  // Generate validation warnings
  const validationWarnings = [];
  if (section80CRawTotal > 150000) {
    validationWarnings.push(`Section 80C total (₹${section80CRawTotal.toLocaleString('en-IN')}) exceeds maximum limit of ₹1,50,000. Only ₹1,50,000 will be deducted.`);
  }
  if (deductions.sec_80d_self > 25000) {
    validationWarnings.push(`Section 80D (Self) of ₹${deductions.sec_80d_self.toLocaleString('en-IN')} exceeds ₹25,000 limit`);
  }
  if (deductions.sec_80d_parents > 50000) {
    validationWarnings.push(`Section 80D (Parents) of ₹${deductions.sec_80d_parents.toLocaleString('en-IN')} exceeds ₹50,000 limit`);
  }
  if (deductions.sec_80ccd_1b_nps > 50000) {
    validationWarnings.push(`Section 80CCD(1B) NPS of ₹${deductions.sec_80ccd_1b_nps.toLocaleString('en-IN')} exceeds ₹50,000 limit`);
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">
          📊 Old Tax Regime - Deductions Available
        </h3>
        <p className="text-blue-800 text-sm">
          Claim your eligible deductions under Chapter VI-A to reduce your taxable income.
        </p>
      </div>

      {/* Validation Warnings */}
      {validationWarnings.length > 0 && (
        <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-start">
            <svg className="h-5 w-5 text-orange-500 mt-0.5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-orange-800 mb-2">
                ⚠️ Deduction Limits Exceeded
              </h4>
              <ul className="list-disc list-inside space-y-1">
                {validationWarnings.map((warning, index) => (
                  <li key={index} className="text-sm text-orange-700">{warning}</li>
                ))}
              </ul>
              <p className="text-xs text-orange-600 mt-2">
                Don't worry - the system will automatically cap deductions at the maximum allowed limits.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Section 80C */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-xl font-semibold text-gray-900">Section 80C</h4>
          <div className="text-right">
            <p className="text-sm text-gray-600">Total Claimed</p>
            <p className="text-2xl font-bold text-blue-600">₹{section80CTotal.toLocaleString('en-IN')}</p>
            <p className="text-xs text-gray-500">Maximum: ₹1,50,000</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="Life Insurance Premium (LIC)" field="sec_80c_lic" />
          <InputField label="Public Provident Fund (PPF)" field="sec_80c_ppf" />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Employee Provident Fund (EPF)
            </label>
            <input
              type="number"
              value={deductions.sec_80c_epf}
              onChange={(e) => handleChange('sec_80c_epf', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ELSS Mutual Funds
            </label>
            <input
              type="number"
              value={deductions.sec_80c_elss}
              onChange={(e) => handleChange('sec_80c_elss', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              National Savings Certificate (NSC)
            </label>
            <input
              type="number"
              value={deductions.sec_80c_nsc}
              onChange={(e) => handleChange('sec_80c_nsc', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Home Loan Principal Repayment
            </label>
            <input
              type="number"
              value={deductions.sec_80c_home_loan_principal}
              onChange={(e) => handleChange('sec_80c_home_loan_principal', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sukanya Samriddhi Yojana
            </label>
            <input
              type="number"
              value={deductions.sec_80c_sukanya_samriddhi}
              onChange={(e) => handleChange('sec_80c_sukanya_samriddhi', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tuition Fees (2 Children Max)
            </label>
            <input
              type="number"
              value={deductions.sec_80c_tuition_fees}
              onChange={(e) => handleChange('sec_80c_tuition_fees', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              5-Year Fixed Deposit
            </label>
            <input
              type="number"
              value={deductions.sec_80c_fd}
              onChange={(e) => handleChange('sec_80c_fd', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>
        </div>
      </div>

      {/* Section 80D - Health Insurance */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-xl font-semibold text-gray-900">Section 80D - Health Insurance</h4>
          <div className="text-right">
            <p className="text-sm text-gray-600">Total Claimed</p>
            <p className="text-2xl font-bold text-green-600">₹{section80DTotal.toLocaleString('en-IN')}</p>
            <p className="text-xs text-gray-500">Maximum: ₹75,000</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Self & Family (Max ₹25,000)
            </label>
            <input
              type="number"
              value={deductions.sec_80d_self}
              onChange={(e) => { const val = e.target.value === "" ? 0 : Number(e.target.value); handleChange('sec_80d_self', Math.min(25000, val)); }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
              max={25000}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Parents (Max ₹50,000 if senior citizen)
            </label>
            <input
              type="number"
              value={deductions.sec_80d_parents}
              onChange={(e) => { const val = e.target.value === "" ? 0 : Number(e.target.value); handleChange('sec_80d_parents', Math.min(50000, val)); }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
              max={50000}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Preventive Health Check-up (Max ₹5,000)
            </label>
            <input
              type="number"
              value={deductions.sec_80d_preventive_checkup}
              onChange={(e) => { const val = e.target.value === "" ? 0 : Number(e.target.value); handleChange('sec_80d_preventive_checkup', Math.min(5000, val)); }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
              max={5000}
            />
          </div>
        </div>
      </div>

      {/* Other Deductions */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-xl font-semibold text-gray-900 mb-4">Other Deductions</h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Section 80E - Education Loan Interest
            </label>
            <input
              type="number"
              value={deductions.sec_80e_education_loan_interest}
              onChange={(e) => handleChange('sec_80e_education_loan_interest', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
            <p className="text-xs text-gray-500 mt-1">No upper limit</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Section 80G - Donations (100% eligible)
            </label>
            <input
              type="number"
              value={deductions.sec_80g_donations_100}
              onChange={(e) => handleChange('sec_80g_donations_100', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Section 80G - Donations (50% eligible)
            </label>
            <input
              type="number"
              value={deductions.sec_80g_donations_50}
              onChange={(e) => handleChange('sec_80g_donations_50', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Section 80TTA - Interest on Savings (Max ₹10,000)
            </label>
            <input
              type="number"
              value={deductions.sec_80tta_interest_savings}
              onChange={(e) => { const val = e.target.value === "" ? 0 : Number(e.target.value); handleChange('sec_80tta_interest_savings', Math.min(10000, val)); }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
              max={10000}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Section 80EEA - Home Loan Interest (Max ₹1,50,000)
            </label>
            <input
              type="number"
              value={deductions.sec_80eea_home_loan_interest}
              onChange={(e) => { const val = e.target.value === "" ? 0 : Number(e.target.value); handleChange('sec_80eea_home_loan_interest', Math.min(150000, val)); }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
              max={150000}
            />
            <p className="text-xs text-gray-500 mt-1">Affordable housing only</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Section 80CCD(1B) - NPS Additional (Max ₹50,000)
            </label>
            <input
              type="number"
              value={deductions.sec_80ccd_1b_nps}
              onChange={(e) => { const val = e.target.value === "" ? 0 : Number(e.target.value); handleChange('sec_80ccd_1b_nps', Math.min(50000, val)); }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
              max={50000}
            />
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg p-6">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-lg font-semibold mb-1">Total Deductions Claimed</h4>
            <p className="text-sm opacity-90">This will be deducted from your gross total income</p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold">₹{totalDeductions.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

