'use client';

import { useState } from 'react';

interface TaxPaymentsData {
  tds_salary: number;
  tds_194j_professional: number;
  tds_194c_contractor: number;
  tds_194h_commission: number;
  tds_other: number;
  
  advance_tax_q1: number;
  advance_tax_q2: number;
  advance_tax_q3: number;
  advance_tax_q4: number;
  
  self_assessment_tax: number;
  
  tcs_total: number;
}

interface TaxPaymentsFormProps {
  onDataChange: (data: Partial<TaxPaymentsData>) => void;
  initialData?: Partial<TaxPaymentsData>;
}

export default function TaxPaymentsForm({
  onDataChange,
  initialData = {}
}: TaxPaymentsFormProps) {
  const [payments, setPayments] = useState<TaxPaymentsData>({
    tds_salary: initialData.tds_salary || 0,
    tds_194j_professional: initialData.tds_194j_professional || 0,
    tds_194c_contractor: initialData.tds_194c_contractor || 0,
    tds_194h_commission: initialData.tds_194h_commission || 0,
    tds_other: initialData.tds_other || 0,
    advance_tax_q1: initialData.advance_tax_q1 || 0,
    advance_tax_q2: initialData.advance_tax_q2 || 0,
    advance_tax_q3: initialData.advance_tax_q3 || 0,
    advance_tax_q4: initialData.advance_tax_q4 || 0,
    self_assessment_tax: initialData.self_assessment_tax || 0,
    tcs_total: initialData.tcs_total || 0,
  });

  const [validationMessages, setValidationMessages] = useState<string[]>([]);

  const handleChange = (field: keyof TaxPaymentsData, value: number) => {
    // Validate non-negative
    if (value < 0) {
      setValidationMessages([`${field.replace(/_/g, ' ')} cannot be negative`]);
      value = 0;
    } else {
      setValidationMessages([]);
    }
    
    const updated = { ...payments, [field]: value };
    setPayments(updated);
    onDataChange(updated);
  };

  const totalTDS = payments.tds_salary +
    payments.tds_194j_professional +
    payments.tds_194c_contractor +
    payments.tds_194h_commission +
    payments.tds_other;

  const totalAdvanceTax = payments.advance_tax_q1 +
    payments.advance_tax_q2 +
    payments.advance_tax_q3 +
    payments.advance_tax_q4;

  const totalTaxPaid = totalTDS + totalAdvanceTax + payments.self_assessment_tax + payments.tcs_total;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-green-900 mb-2">
          💰 Tax Payments Made During the Year
        </h3>
        <p className="text-green-800 text-sm">
          Enter all tax payments including TDS, advance tax, and self-assessment tax.
          This information is available in Form 26AS and your bank statements.
        </p>
      </div>

      {/* Validation Messages */}
      {validationMessages.length > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start">
            <svg className="h-5 w-5 text-red-500 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-red-800 mb-1">
                Validation Error
              </h4>
              <ul className="list-disc list-inside space-y-1">
                {validationMessages.map((msg, index) => (
                  <li key={index} className="text-sm text-red-700">{msg}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TDS Deducted */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-xl font-semibold text-gray-900">Tax Deducted at Source (TDS)</h4>
          <div className="text-right">
            <p className="text-sm text-gray-600">Total TDS</p>
            <p className="text-2xl font-bold text-blue-600">₹{totalTDS.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              TDS on Salary (Section 192)
            </label>
            <input
              type="number"
              value={payments.tds_salary}
              onChange={(e) => handleChange('tds_salary', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
            <p className="text-xs text-gray-500 mt-1">As per Form 16</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              TDS on Professional Fees (Section 194J)
            </label>
            <input
              type="number"
              value={payments.tds_194j_professional}
              onChange={(e) => handleChange('tds_194j_professional', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
            <p className="text-xs text-gray-500 mt-1">10% TDS on professional services</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              TDS on Contractor (Section 194C)
            </label>
            <input
              type="number"
              value={payments.tds_194c_contractor}
              onChange={(e) => handleChange('tds_194c_contractor', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
            <p className="text-xs text-gray-500 mt-1">1-2% TDS on contract payments</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              TDS on Commission (Section 194H)
            </label>
            <input
              type="number"
              value={payments.tds_194h_commission}
              onChange={(e) => handleChange('tds_194h_commission', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
            <p className="text-xs text-gray-500 mt-1">5% TDS on commission/brokerage</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Other TDS
            </label>
            <input
              type="number"
              value={payments.tds_other}
              onChange={(e) => handleChange('tds_other', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
            <p className="text-xs text-gray-500 mt-1">Any other TDS deducted</p>
          </div>
        </div>
      </div>

      {/* Advance Tax */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-xl font-semibold text-gray-900">Advance Tax Paid</h4>
          <div className="text-right">
            <p className="text-sm text-gray-600">Total Advance Tax</p>
            <p className="text-2xl font-bold text-green-600">₹{totalAdvanceTax.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          Advance tax is paid in four installments during the financial year.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Q1 - By June 15 (15% of tax)
            </label>
            <input
              type="number"
              value={payments.advance_tax_q1}
              onChange={(e) => handleChange('advance_tax_q1', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Q2 - By September 15 (45% of tax)
            </label>
            <input
              type="number"
              value={payments.advance_tax_q2}
              onChange={(e) => handleChange('advance_tax_q2', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Q3 - By December 15 (75% of tax)
            </label>
            <input
              type="number"
              value={payments.advance_tax_q3}
              onChange={(e) => handleChange('advance_tax_q3', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Q4 - By March 15 (100% of tax)
            </label>
            <input
              type="number"
              value={payments.advance_tax_q4}
              onChange={(e) => handleChange('advance_tax_q4', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>
        </div>
      </div>

      {/* Self Assessment Tax */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-xl font-semibold text-gray-900 mb-4">Self Assessment Tax</h4>

        <p className="text-sm text-gray-600 mb-4">
          Tax paid before filing the return to cover any shortfall in TDS/advance tax.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Self Assessment Tax Paid
            </label>
            <input
              type="number"
              value={payments.self_assessment_tax}
              onChange={(e) => handleChange('self_assessment_tax', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
            <p className="text-xs text-gray-500 mt-1">Challan 280 payments</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tax Collected at Source (TCS)
            </label>
            <input
              type="number"
              value={payments.tcs_total}
              onChange={(e) => handleChange('tcs_total', e.target.value === "" ? 0 : Number(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
            <p className="text-xs text-gray-500 mt-1">TCS on sale of goods/services</p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-gradient-to-r from-green-500 to-teal-600 text-white rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h5 className="text-sm font-medium opacity-90 mb-1">Total TDS</h5>
            <p className="text-3xl font-bold">₹{totalTDS.toLocaleString('en-IN')}</p>
          </div>
          <div>
            <h5 className="text-sm font-medium opacity-90 mb-1">Total Advance Tax</h5>
            <p className="text-3xl font-bold">₹{totalAdvanceTax.toLocaleString('en-IN')}</p>
          </div>
          <div className="md:col-span-2">
            <h5 className="text-lg font-semibold mb-1">Total Tax Paid</h5>
            <p className="text-4xl font-bold">₹{totalTaxPaid.toLocaleString('en-IN')}</p>
            <p className="text-sm opacity-90 mt-2">
              This will be adjusted against your final tax liability
            </p>
          </div>
        </div>
      </div>

      {/* Help Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h5 className="font-semibold text-blue-900 mb-2">💡 Where to find this information?</h5>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>Form 16:</strong> TDS on salary</li>
          <li>• <strong>Form 26AS:</strong> All TDS, TCS, and advance tax details</li>
          <li>• <strong>Bank Statements:</strong> Advance tax and self-assessment tax payments</li>
          <li>• <strong>Income Tax Portal:</strong> View tax credit in your account</li>
        </ul>
      </div>
    </div>
  );
}

