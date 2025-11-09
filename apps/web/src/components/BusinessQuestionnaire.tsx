"use client";

import React, { useState, useEffect } from 'react';

interface BusinessData {
  entity_type: 'Individual' | 'Sole Proprietorship' | 'Partnership' | 'LLP' | 'Private Limited' | 'HUF' | '';
  nature_of_business: string;
  nature_of_business_code: string;
  turnover: number;
  is_presumptive: boolean;
  presumptive_scheme: '44AD' | '44ADA' | '44AE' | 'None' | '';
  presumptive_rate: number;
  books_maintained: boolean;
}

interface BusinessQuestionnaireProps {
  onComplete: (data: BusinessData) => void;
  initialData?: Partial<BusinessData>;
}

const businessNatures = [
  { code: '01001', name: 'Manufacturing - Textiles' },
  { code: '01002', name: 'Manufacturing - Food Products' },
  { code: '01003', name: 'Manufacturing - Others' },
  { code: '02001', name: 'Trading - Wholesale' },
  { code: '02002', name: 'Trading - Retail' },
  { code: '03001', name: 'Professional Services - Consulting' },
  { code: '03002', name: 'Professional Services - IT Services' },
  { code: '03003', name: 'Professional Services - Accounting/Tax' },
  { code: '03004', name: 'Professional Services - Legal' },
  { code: '03005', name: 'Professional Services - Medical/Healthcare' },
  { code: '04001', name: 'Construction/Real Estate' },
  { code: '05001', name: 'Transport - Goods' },
  { code: '05002', name: 'Transport - Passengers' },
  { code: '06001', name: 'Hospitality - Restaurant' },
  { code: '06002', name: 'Hospitality - Hotel' },
  { code: '07001', name: 'Freelancing - Writing/Content' },
  { code: '07002', name: 'Freelancing - Design/Creative' },
  { code: '07003', name: 'Freelancing - Software Development' },
  { code: '99999', name: 'Other' },
];

export default function BusinessQuestionnaire({ onComplete, initialData = {} }: BusinessQuestionnaireProps) {
  const [data, setData] = useState<BusinessData>({
    entity_type: initialData.entity_type || '',
    nature_of_business: initialData.nature_of_business || '',
    nature_of_business_code: initialData.nature_of_business_code || '',
    turnover: initialData.turnover || 0,
    is_presumptive: initialData.is_presumptive || false,
    presumptive_scheme: initialData.presumptive_scheme || '',
    presumptive_rate: initialData.presumptive_rate || 0,
    books_maintained: initialData.books_maintained || false,
  });

  const [errors, setErrors] = useState<Partial<BusinessData>>({});
  const [showPresumptiveInfo, setShowPresumptiveInfo] = useState(false);

  // Auto-determine presumptive eligibility
  useEffect(() => {
    if (data.turnover > 0 && data.entity_type) {
      // Section 44AD: Businesses with turnover up to 2 crore
      if (data.entity_type !== 'LLP' && data.entity_type !== 'Private Limited' && data.turnover <= 20000000) {
        setData(prev => ({ ...prev, is_presumptive: true, presumptive_scheme: '44AD', presumptive_rate: 8 }));
      }
      // Section 44ADA: Professionals with gross receipts up to 50 lakh
      else if (data.turnover <= 5000000 && data.nature_of_business_code?.startsWith('03')) {
        setData(prev => ({ ...prev, is_presumptive: true, presumptive_scheme: '44ADA', presumptive_rate: 50 }));
      }
      else {
        setData(prev => ({ ...prev, is_presumptive: false, presumptive_scheme: 'None', presumptive_rate: 0 }));
      }
    }
  }, [data.turnover, data.entity_type, data.nature_of_business_code]);

  const validate = () => {
    const newErrors: Partial<BusinessData> = {};

    if (!data.entity_type) newErrors.entity_type = 'Entity type is required';
    if (!data.nature_of_business) newErrors.nature_of_business = 'Nature of business is required';
    if (data.turnover <= 0) newErrors.turnover = 'Turnover must be greater than 0';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onComplete(data);
    }
  };

  const handleChange = <K extends keyof BusinessData>(field: K, value: BusinessData[K]) => {
    setData({ ...data, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
  };

  const handleNatureOfBusinessChange = (code: string, name: string) => {
    setData({ ...data, nature_of_business_code: code, nature_of_business: name });
    if (errors.nature_of_business) {
      setErrors({ ...errors, nature_of_business: undefined });
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-lg shadow p-8">
      <h2 className="text-3xl font-bold mb-2">Business Profile</h2>
      <p className="text-gray-600 mb-8">Tell us about your business or profession</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Entity Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What type of entity are you? *
          </label>
          <div className="grid grid-cols-2 gap-3">
            {['Individual', 'Sole Proprietorship', 'Partnership', 'LLP', 'Private Limited', 'HUF'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => handleChange('entity_type', type as any)}
                className={`px-4 py-3 border rounded-lg font-medium transition-all text-left ${
                  data.entity_type === type
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
          {errors.entity_type && <p className="mt-1 text-sm text-red-600">{errors.entity_type}</p>}
        </div>

        {/* Nature of Business */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What is the nature of your business? *
          </label>
          <select
            value={data.nature_of_business_code}
            onChange={(e) => {
              const selected = businessNatures.find(b => b.code === e.target.value);
              if (selected) handleNatureOfBusinessChange(selected.code, selected.name);
            }}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.nature_of_business ? 'border-red-500' : 'border-gray-300'}`}
          >
            <option value="">Select nature of business</option>
            {businessNatures.map((business) => (
              <option key={business.code} value={business.code}>
                {business.name}
              </option>
            ))}
          </select>
          {errors.nature_of_business && <p className="mt-1 text-sm text-red-600">{errors.nature_of_business}</p>}
        </div>

        {/* Turnover */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What is your annual turnover/gross receipts? *
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
            <input
              type="number"
              value={data.turnover || ''}
              onChange={(e) => handleChange('turnover', parseInt(e.target.value) || 0)}
              placeholder="0"
              className={`w-full pl-8 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.turnover ? 'border-red-500' : 'border-gray-300'}`}
            />
          </div>
          {errors.turnover && <p className="mt-1 text-sm text-red-600">{errors.turnover}</p>}
          {data.turnover > 0 && (
            <p className="mt-1 text-sm text-gray-500">
              {(data.turnover / 100000).toFixed(2)} Lakhs
            </p>
          )}
        </div>

        {/* Presumptive Taxation Info */}
        {data.is_presumptive && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start">
              <svg className="w-6 h-6 text-green-600 mr-3 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <div className="flex-1">
                <h4 className="font-semibold text-green-900 mb-1">
                  ✅ You're eligible for Presumptive Taxation!
                </h4>
                <p className="text-sm text-green-800 mb-2">
                  <strong>Section {data.presumptive_scheme}</strong>: Your income will be calculated at <strong>{data.presumptive_rate}%</strong> of your turnover.
                </p>
                <button
                  type="button"
                  onClick={() => setShowPresumptiveInfo(!showPresumptiveInfo)}
                  className="text-sm text-green-700 underline hover:text-green-900"
                >
                  {showPresumptiveInfo ? 'Hide' : 'Learn more'}
                </button>
                {showPresumptiveInfo && (
                  <div className="mt-3 text-sm text-green-800 space-y-2">
                    <p><strong>Benefits:</strong></p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>No need to maintain detailed books of accounts</li>
                      <li>Simplified tax calculation</li>
                      <li>No tax audit requirement</li>
                      <li>Lower compliance burden</li>
                    </ul>
                    <p className="mt-2">
                      <strong>Presumptive Income:</strong> ₹{(data.turnover * data.presumptive_rate / 100).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Books of Accounts */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Do you maintain books of accounts?
          </label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleChange('books_maintained', true)}
              className={`px-4 py-3 border rounded-lg font-medium transition-all ${
                data.books_maintained
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
              }`}
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => handleChange('books_maintained', false)}
              className={`px-4 py-3 border rounded-lg font-medium transition-all ${
                !data.books_maintained
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
              }`}
            >
              No
            </button>
          </div>
          {data.is_presumptive && !data.books_maintained && (
            <p className="mt-2 text-sm text-gray-500">
              ℹ️ Under presumptive taxation, you are not required to maintain books of accounts.
            </p>
          )}
        </div>

        {/* Audit Applicability */}
        {data.turnover > 10000000 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start">
              <svg className="w-6 h-6 text-yellow-600 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <h4 className="font-semibold text-yellow-900 mb-1">Tax Audit may be applicable</h4>
                <p className="text-sm text-yellow-800">
                  With a turnover of ₹{(data.turnover / 100000).toFixed(2)} Lakhs, you may need to get your accounts audited under Section 44AB.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-6">
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Continue to Income Details →
          </button>
        </div>
      </form>
    </div>
  );
}

