'use client';

import { useState } from 'react';

interface FilingData {
  personal: any;
  business: any;
  income: any;
  deductions: any;
  tax_payments: any;
  bank: any;
  verification: any;
  tax_calculation: any;
}

interface ReviewScreenProps {
  filingData: FilingData;
  onEdit: (section: string) => void;
  onConfirm: () => void;
}

export default function ReviewScreen({
  filingData,
  onEdit,
  onConfirm
}: ReviewScreenProps) {
  const [isConfirmed, setIsConfirmed] = useState(false);

  const sections = [
    {
      id: 'personal',
      title: 'Personal Information',
      icon: '👤',
      data: filingData.personal,
      fields: [
        { label: 'Name', value: filingData.personal?.name },
        { label: 'PAN', value: filingData.personal?.pan },
        { label: 'Aadhaar', value: filingData.personal?.aadhaar ? `XXXX XXXX ${filingData.personal.aadhaar.slice(-4)}` : '' },
        { label: 'Date of Birth', value: filingData.personal?.dob },
        { label: 'Residential Status', value: filingData.personal?.residential_status },
      ]
    },
    {
      id: 'income',
      title: 'Income Details',
      icon: '💰',
      data: filingData.income,
      fields: [
        { label: 'Salary Income', value: `₹${filingData.income?.salary_gross?.toLocaleString('en-IN') || 0}` },
        { label: 'Business Income', value: `₹${filingData.income?.business_net_profit?.toLocaleString('en-IN') || 0}` },
        { label: 'Other Sources', value: `₹${filingData.income?.other_sources_interest_savings?.toLocaleString('en-IN') || 0}` },
        { label: 'Gross Total Income', value: `₹${filingData.income?.gross_total_income?.toLocaleString('en-IN') || 0}` },
      ]
    },
    {
      id: 'deductions',
      title: 'Deductions',
      icon: '📊',
      data: filingData.deductions,
      fields: [
        { label: 'Section 80C', value: `₹${(filingData.deductions?.sec_80c_total || 0).toLocaleString('en-IN')}` },
        { label: 'Section 80D', value: `₹${(filingData.deductions?.sec_80d_total || 0).toLocaleString('en-IN')}` },
        { label: 'Other Deductions', value: `₹${(filingData.deductions?.other_deductions || 0).toLocaleString('en-IN')}` },
        { label: 'Total Deductions', value: `₹${(filingData.deductions?.total || 0).toLocaleString('en-IN')}` },
      ]
    },
    {
      id: 'tax_payments',
      title: 'Tax Payments',
      icon: '💳',
      data: filingData.tax_payments,
      fields: [
        { label: 'TDS', value: `₹${(filingData.tax_payments?.total_tds || 0).toLocaleString('en-IN')}` },
        { label: 'Advance Tax', value: `₹${(filingData.tax_payments?.total_advance_tax || 0).toLocaleString('en-IN')}` },
        { label: 'Self Assessment Tax', value: `₹${(filingData.tax_payments?.self_assessment_tax || 0).toLocaleString('en-IN')}` },
        { label: 'Total Paid', value: `₹${(filingData.tax_payments?.total || 0).toLocaleString('en-IN')}` },
      ]
    },
    {
      id: 'bank',
      title: 'Bank Details',
      icon: '🏦',
      data: filingData.bank,
      fields: [
        { label: 'Account Holder', value: filingData.bank?.account_holder_name },
        { label: 'Account Number', value: filingData.bank?.account_number ? `XXXX${filingData.bank.account_number.slice(-4)}` : '' },
        { label: 'IFSC Code', value: filingData.bank?.ifsc_code },
        { label: 'Bank Name', value: filingData.bank?.bank_name },
      ]
    },
  ];

  const taxCalc = filingData.tax_calculation;
  const isRefund = taxCalc?.balance_payable_refundable < 0;
  const balance = Math.abs(taxCalc?.balance_payable_refundable || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg p-6">
        <h2 className="text-3xl font-bold mb-2">Review Your Return</h2>
        <p className="text-sm opacity-90">
          Please review all information carefully before submitting. You can edit any section if needed.
        </p>
      </div>

      {/* Tax Summary Card */}
      <div className={`rounded-lg p-6 ${
        isRefund ? 'bg-green-50 border-2 border-green-500' : 'bg-blue-50 border-2 border-blue-500'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Tax Summary</h3>
            <div className="space-y-1 text-sm">
              <p className="text-gray-700">
                <span className="font-medium">Gross Income:</span> ₹{(taxCalc?.gross_total_income || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-gray-700">
                <span className="font-medium">Tax Liability:</span> ₹{(taxCalc?.tax_liability || 0).toLocaleString('en-IN')}
              </p>
              <p className="text-gray-700">
                <span className="font-medium">Tax Paid:</span> ₹{(taxCalc?.tax_paid || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 mb-1">
              {isRefund ? 'Refund Amount' : 'Balance Payable'}
            </p>
            <p className={`text-5xl font-bold ${isRefund ? 'text-green-600' : 'text-blue-600'}`}>
              ₹{balance.toLocaleString('en-IN')}
            </p>
            <span className={`inline-block mt-2 text-sm px-3 py-1 rounded-full ${
              isRefund ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
            }`}>
              {isRefund ? '✓ Refund' : '⚠ Payment Required'}
            </span>
          </div>
        </div>
      </div>

      {/* Review Sections */}
      {sections.map((section) => (
        <div key={section.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-b border-gray-200">
            <div className="flex items-center">
              <span className="text-2xl mr-3">{section.icon}</span>
              <h3 className="text-lg font-semibold text-gray-900">{section.title}</h3>
            </div>
            <button
              onClick={() => onEdit(section.id)}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Edit
            </button>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {section.fields.map((field, index) => (
                <div key={index} className="flex flex-col">
                  <span className="text-xs text-gray-500 mb-1">{field.label}</span>
                  <span className="font-medium text-gray-900">{field.value || 'Not provided'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}

      {/* Verification Section */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-b border-gray-200">
          <div className="flex items-center">
            <span className="text-2xl mr-3">✍️</span>
            <h3 className="text-lg font-semibold text-gray-900">Verification</h3>
          </div>
          <button
            onClick={() => onEdit('verification')}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Edit
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col">
              <span className="text-xs text-gray-500 mb-1">Filing Capacity</span>
              <span className="font-medium text-gray-900">{filingData.verification?.capacity || 'Self'}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-gray-500 mb-1">Verification Method</span>
              <span className="font-medium text-gray-900">{filingData.verification?.verification_method || 'Not selected'}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-gray-500 mb-1">Place of Filing</span>
              <span className="font-medium text-gray-900">{filingData.verification?.place_of_filing || 'Not provided'}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs text-gray-500 mb-1">Date</span>
              <span className="font-medium text-gray-900">{filingData.verification?.date_of_filing || 'Not provided'}</span>
            </div>
          </div>

          <div className="mt-4 bg-blue-50 border border-blue-200 rounded p-4">
            <label className="flex items-start cursor-pointer">
              <input
                type="checkbox"
                checked={filingData.verification?.declaration_accepted}
                disabled
                className="mt-1 mr-3 h-5 w-5"
              />
              <span className="text-sm text-blue-900">
                Declaration accepted: All information provided is true and correct
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Final Confirmation */}
      <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-6">
        <div className="flex items-start">
          <svg className="w-6 h-6 text-yellow-600 mr-3 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <h4 className="font-semibold text-yellow-900 mb-2">⚠️ Before You Submit</h4>
            <ul className="text-sm text-yellow-800 space-y-1">
              <li>• Ensure all information is accurate and complete</li>
              <li>• Verify your PAN, Aadhaar, and bank details</li>
              <li>• Check tax calculations and deductions</li>
              <li>• Keep all supporting documents ready</li>
              <li>• You cannot edit after submission (without revision)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Confirmation Checkbox */}
      <div className="bg-white border-2 border-gray-300 rounded-lg p-6">
        <label className="flex items-start cursor-pointer">
          <input
            type="checkbox"
            checked={isConfirmed}
            onChange={(e) => setIsConfirmed(e.target.checked)}
            className="mt-1 mr-3 h-6 w-6"
          />
          <span className="text-sm text-gray-900 flex-1">
            <strong>I confirm that I have reviewed all the information</strong> and it is accurate to the best of my knowledge. I understand that this return will be filed with the Income Tax Department.
          </span>
        </label>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 justify-end">
        <button
          onClick={() => window.history.back()}
          className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
        >
          Go Back
        </button>
        <button
          onClick={onConfirm}
          disabled={!isConfirmed}
          className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed font-bold transition-all shadow-lg"
        >
          {isConfirmed ? '✓ Proceed to Submit' : 'Confirm to Proceed'}
        </button>
      </div>
    </div>
  );
}

