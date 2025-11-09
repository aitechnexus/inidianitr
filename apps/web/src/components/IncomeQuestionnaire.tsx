"use client";

import React, { useState } from 'react';

interface IncomeData {
  // Salary
  salary_gross: number;
  salary_hra: number;
  salary_allowances: number;
  salary_perquisites: number;
  
  // House Property
  house_property_rental: number;
  house_property_loan_interest: number;
  house_property_municipal_taxes: number;
  
  // Business/Professional
  business_gross_receipts: number;
  business_expenses: number;
  business_presumptive_income: number;
  
  // Capital Gains
  capital_gains_stcg_equity: number;
  capital_gains_ltcg_equity: number;
  capital_gains_stcg_other: number;
  capital_gains_ltcg_other: number;
  
  // Other Sources
  other_sources_interest_savings: number;
  other_sources_interest_deposits: number;
  other_sources_dividend: number;
  other_sources_other: number;
  
  // GST
  gst_output: number;
  gst_input: number;
}

interface IncomeQuestionnaireProps {
  onComplete: (data: IncomeData) => void;
  initialData?: Partial<IncomeData>;
  showBusiness?: boolean;
}

export default function IncomeQuestionnaire({ 
  onComplete, 
  initialData = {}, 
  showBusiness = true 
}: IncomeQuestionnaireProps) {
  const [data, setData] = useState<IncomeData>({
    salary_gross: initialData.salary_gross || 0,
    salary_hra: initialData.salary_hra || 0,
    salary_allowances: initialData.salary_allowances || 0,
    salary_perquisites: initialData.salary_perquisites || 0,
    house_property_rental: initialData.house_property_rental || 0,
    house_property_loan_interest: initialData.house_property_loan_interest || 0,
    house_property_municipal_taxes: initialData.house_property_municipal_taxes || 0,
    business_gross_receipts: initialData.business_gross_receipts || 0,
    business_expenses: initialData.business_expenses || 0,
    business_presumptive_income: initialData.business_presumptive_income || 0,
    capital_gains_stcg_equity: initialData.capital_gains_stcg_equity || 0,
    capital_gains_ltcg_equity: initialData.capital_gains_ltcg_equity || 0,
    capital_gains_stcg_other: initialData.capital_gains_stcg_other || 0,
    capital_gains_ltcg_other: initialData.capital_gains_ltcg_other || 0,
    other_sources_interest_savings: initialData.other_sources_interest_savings || 0,
    other_sources_interest_deposits: initialData.other_sources_interest_deposits || 0,
    other_sources_dividend: initialData.other_sources_dividend || 0,
    other_sources_other: initialData.other_sources_other || 0,
    gst_output: initialData.gst_output || 0,
    gst_input: initialData.gst_input || 0,
  });

  const [activeSection, setActiveSection] = useState<'salary' | 'house' | 'business' | 'capital' | 'other' | 'gst'>('salary');
  const [errors, setErrors] = useState<string[]>([]);

  const handleChange = (field: keyof IncomeData, value: number) => {
    setData({ ...data, [field]: value });
    // Clear errors when user makes changes
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const calculateGrossTotalIncome = () => {
    const salary = data.salary_gross - (data.salary_hra || 0);
    const houseProperty = data.house_property_rental - data.house_property_loan_interest - data.house_property_municipal_taxes;
    const business = data.business_presumptive_income || (data.business_gross_receipts - data.business_expenses);
    const capitalGains = data.capital_gains_stcg_equity + data.capital_gains_ltcg_equity + data.capital_gains_stcg_other + data.capital_gains_ltcg_other;
    const otherSources = data.other_sources_interest_savings + data.other_sources_interest_deposits + data.other_sources_dividend + data.other_sources_other;
    
    return salary + Math.max(0, houseProperty) + business + capitalGains + otherSources;
  };

  const validate = (): boolean => {
    const newErrors: string[] = [];

    const grossTotalIncome = calculateGrossTotalIncome();
    
    // Check if at least one income source is provided
    if (grossTotalIncome <= 0) {
      newErrors.push('At least one source of income with value greater than 0 is required');
    }

    // Validate salary section
    if (data.salary_gross < 0) {
      newErrors.push('Salary cannot be negative');
    }
    if (data.salary_hra > data.salary_gross) {
      newErrors.push('HRA cannot exceed gross salary');
    }

    // Validate house property
    if (data.house_property_rental < 0) {
      newErrors.push('House property rental income cannot be negative');
    }
    if (data.house_property_loan_interest < 0 || data.house_property_municipal_taxes < 0) {
      newErrors.push('House property deductions cannot be negative');
    }

    // Validate business
    if (data.business_gross_receipts < 0 || data.business_expenses < 0) {
      newErrors.push('Business amounts cannot be negative');
    }
    if (data.business_expenses > data.business_gross_receipts) {
      newErrors.push('Business expenses cannot exceed gross receipts');
    }

    // Validate capital gains (can be negative for losses, but check for reasonableness)
    // No validation needed for capital gains as losses are allowed

    // Validate other sources
    if (data.other_sources_interest_savings < 0 || data.other_sources_interest_deposits < 0 || 
        data.other_sources_dividend < 0 || data.other_sources_other < 0) {
      newErrors.push('Income from other sources cannot be negative');
    }

    // Validate GST
    if (data.gst_output < 0 || data.gst_input < 0) {
      newErrors.push('GST amounts cannot be negative');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onComplete(data);
    } else {
      // Scroll to top to show errors
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const InputField = ({ 
    label, 
    field, 
    helpText 
  }: { 
    label: string; 
    field: keyof IncomeData; 
    helpText?: string;
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
        <input
          type="number"
          value={data[field] === 0 ? '' : data[field]}
          onChange={(e) => {
            const value = e.target.value === '' ? 0 : Number(e.target.value);
            handleChange(field, value);
          }}
          placeholder="0"
          min="0"
          step="1"
          className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />
      </div>
      {helpText && <p className="mt-1 text-xs text-gray-500">{helpText}</p>}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-8">
      <h2 className="text-3xl font-bold mb-2">Income Details</h2>
      <p className="text-gray-600 mb-4">Tell us about your income from all sources</p>

      {/* Validation Errors */}
      {errors.length > 0 && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start">
            <svg className="h-5 w-5 text-red-500 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-red-800 mb-2">
                Please fix the following errors:
              </h3>
              <ul className="list-disc list-inside space-y-1">
                {errors.map((error, index) => (
                  <li key={index} className="text-sm text-red-700">{error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Section Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <div className="flex flex-wrap gap-4">
          {[
            { id: 'salary', label: 'Salary', icon: '💼' },
            { id: 'house', label: 'House Property', icon: '🏠' },
            showBusiness && { id: 'business', label: 'Business', icon: '💼' },
            { id: 'capital', label: 'Capital Gains', icon: '📈' },
            { id: 'other', label: 'Other Sources', icon: '💰' },
            { id: 'gst', label: 'GST', icon: '📊' },
          ].filter(Boolean).map((section: any) => (
            <button
              key={section.id}
              type="button"
              onClick={() => setActiveSection(section.id)}
              className={`pb-3 px-4 font-medium border-b-2 transition-colors ${
                activeSection === section.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {section.icon} {section.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Salary Section */}
        {activeSection === 'salary' && (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900">
                💡 Enter your salary details as per Form 16. If you have multiple employers, add the totals.
              </p>
            </div>

            <InputField 
              label="What is your gross salary?" 
              field="salary_gross"
              helpText="Total salary before any deductions"
            />

            <InputField 
              label="What is your HRA (House Rent Allowance)?" 
              field="salary_hra"
              helpText="Exempt portion will be calculated automatically"
            />

            <InputField 
              label="What are your other allowances?" 
              field="salary_allowances"
              helpText="Transport, uniform, etc."
            />

            <InputField 
              label="What are your perquisites?" 
              field="salary_perquisites"
              helpText="Company car, phone, etc."
            />
          </div>
        )}

        {/* House Property Section */}
        {activeSection === 'house' && (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900">
                💡 Enter details if you own house property and receive rental income.
              </p>
            </div>

            <InputField 
              label="Do you receive rental income?" 
              field="house_property_rental"
              helpText="Annual rental value (ARV)"
            />

            <InputField 
              label="Did you pay interest on home loan?" 
              field="house_property_loan_interest"
              helpText="Deductible from rental income"
            />

            <InputField 
              label="Did you pay municipal taxes?" 
              field="house_property_municipal_taxes"
              helpText="Property tax paid to municipality"
            />

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm font-medium mb-1">Net House Property Income:</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹{Math.max(0, data.house_property_rental - data.house_property_loan_interest - data.house_property_municipal_taxes).toLocaleString()}
              </p>
            </div>
          </div>
        )}

        {/* Business Section */}
        {activeSection === 'business' && showBusiness && (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900">
                💡 Enter your business/professional income. If under presumptive taxation, only gross receipts are needed.
              </p>
            </div>

            <InputField 
              label="What are your gross receipts/turnover?" 
              field="business_gross_receipts"
              helpText="Total revenue from business"
            />

            <InputField 
              label="What are your business expenses?" 
              field="business_expenses"
              helpText="Total allowable expenses"
            />

            <InputField 
              label="Presumptive income (if applicable)" 
              field="business_presumptive_income"
              helpText="Leave 0 if not under 44AD/44ADA"
            />

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm font-medium mb-1">Net Business Income:</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹{(data.business_presumptive_income || (data.business_gross_receipts - data.business_expenses)).toLocaleString()}
              </p>
            </div>
          </div>
        )}

        {/* Capital Gains Section */}
        {activeSection === 'capital' && (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900">
                💡 Enter capital gains from sale of stocks, property, or other assets.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <InputField 
                label="STCG - Equity (held < 1 year)" 
                field="capital_gains_stcg_equity"
                helpText="15% tax rate"
              />

              <InputField 
                label="LTCG - Equity (held > 1 year)" 
                field="capital_gains_ltcg_equity"
                helpText="10% above ₹1L"
              />

              <InputField 
                label="STCG - Other assets" 
                field="capital_gains_stcg_other"
                helpText="As per slab"
              />

              <InputField 
                label="LTCG - Other assets" 
                field="capital_gains_ltcg_other"
                helpText="20% with indexation"
              />
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm font-medium mb-1">Total Capital Gains:</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹{(data.capital_gains_stcg_equity + data.capital_gains_ltcg_equity + data.capital_gains_stcg_other + data.capital_gains_ltcg_other).toLocaleString()}
              </p>
            </div>
          </div>
        )}

        {/* Other Sources Section */}
        {activeSection === 'other' && (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-900">
                💡 Enter income from interest, dividends, and other sources.
              </p>
            </div>

            <InputField 
              label="Interest from savings account" 
              field="other_sources_interest_savings"
              helpText="Eligible for 80TTA deduction"
            />

            <InputField 
              label="Interest from fixed deposits" 
              field="other_sources_interest_deposits"
              helpText="TDS may have been deducted"
            />

            <InputField 
              label="Dividend income" 
              field="other_sources_dividend"
              helpText="From stocks, mutual funds"
            />

            <InputField 
              label="Other income" 
              field="other_sources_other"
              helpText="Gifts, lottery, etc."
            />

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm font-medium mb-1">Total Other Sources Income:</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹{(data.other_sources_interest_savings + data.other_sources_interest_deposits + data.other_sources_dividend + data.other_sources_other).toLocaleString()}
              </p>
            </div>
          </div>
        )}

        {/* GST Section */}
        {activeSection === 'gst' && (
          <div className="space-y-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-yellow-900">
                ⚠️ GST is separate from income tax. This section is for informational purposes only.
              </p>
            </div>

            <InputField 
              label="GST Output (collected from customers)" 
              field="gst_output"
              helpText="Total GST collected"
            />

            <InputField 
              label="GST Input (paid on purchases)" 
              field="gst_input"
              helpText="Total GST paid"
            />

            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm font-medium mb-1">GST Payable:</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹{Math.max(0, data.gst_output - data.gst_input).toLocaleString()}
              </p>
            </div>
          </div>
        )}

        {/* Gross Total Income Summary */}
        <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6 mt-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-900 mb-1">Gross Total Income</p>
              <p className="text-4xl font-bold text-green-900">
                ₹{calculateGrossTotalIncome().toLocaleString()}
              </p>
              <p className="text-xs text-green-800 mt-1">
                Before deductions
              </p>
            </div>
            <svg className="w-16 h-16 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-6">
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Continue to Deductions →
          </button>
        </div>
      </form>
    </div>
  );
}

