'use client';

import { useState } from 'react';

interface VerificationData {
  declaration_accepted: boolean;
  capacity: 'Self' | 'Representative';
  representative_name?: string;
  representative_pan?: string;
  place_of_filing: string;
  date_of_filing: string;
  verification_method: 'EVC' | 'DSC' | 'Aadhaar OTP' | 'Net Banking';
}

interface VerificationFormProps {
  onDataChange: (data: Partial<VerificationData>) => void;
  initialData?: Partial<VerificationData>;
  userName?: string;
}

export default function VerificationForm({
  onDataChange,
  initialData = {},
  userName = 'User'
}: VerificationFormProps) {
  const [verification, setVerification] = useState<VerificationData>({
    declaration_accepted: initialData.declaration_accepted || false,
    capacity: initialData.capacity || 'Self',
    representative_name: initialData.representative_name || '',
    representative_pan: initialData.representative_pan || '',
    place_of_filing: initialData.place_of_filing || '',
    date_of_filing: initialData.date_of_filing || new Date().toISOString().split('T')[0],
    verification_method: initialData.verification_method || 'Aadhaar OTP',
  });

  const [errors, setErrors] = useState<string[]>([]);

  const handleChange = (field: keyof VerificationData, value: any) => {
    const updated = { ...verification, [field]: value };
    setVerification(updated);
    onDataChange(updated);
    
    // Clear errors on change
    setErrors([]);
  };

  const validateForm = (): boolean => {
    const newErrors: string[] = [];

    if (!verification.declaration_accepted) {
      newErrors.push('You must accept the declaration to proceed');
    }

    if (!verification.place_of_filing || verification.place_of_filing.trim().length < 2) {
      newErrors.push('Place of filing is required (minimum 2 characters)');
    }

    if (!verification.date_of_filing) {
      newErrors.push('Date of filing is required');
    } else {
      const filingDate = new Date(verification.date_of_filing);
      const today = new Date();
      if (filingDate > today) {
        newErrors.push('Filing date cannot be in the future');
      }
    }

    if (verification.capacity === 'Representative') {
      if (!verification.representative_name || verification.representative_name.trim().length < 2) {
        newErrors.push('Representative name is required (minimum 2 characters)');
      }
      if (!verification.representative_pan || verification.representative_pan.length !== 10) {
        newErrors.push('Representative PAN must be exactly 10 characters');
      }
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const isValid = verification.declaration_accepted &&
    verification.place_of_filing &&
    (verification.capacity === 'Self' || 
      (verification.representative_name && verification.representative_pan));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-purple-900 mb-2">
          ✍️ Verification & Declaration
        </h3>
        <p className="text-purple-800 text-sm">
          Complete the declaration and choose your verification method to submit your ITR.
        </p>
      </div>

      {/* Validation Errors */}
      {errors.length > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start">
            <svg className="h-5 w-5 text-red-500 mt-0.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-red-800 mb-2">
                Please fix the following errors:
              </h4>
              <ul className="list-disc list-inside space-y-1">
                {errors.map((error, index) => (
                  <li key={index} className="text-sm text-red-700">{error}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Declaration */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-xl font-semibold text-gray-900 mb-4">Declaration</h4>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4 max-h-60 overflow-y-auto">
          <p className="text-sm text-gray-700 leading-relaxed">
            I, <strong>{userName}</strong>, hereby declare that:
          </p>
          <ul className="text-sm text-gray-700 space-y-2 mt-3 list-disc list-inside">
            <li>The information provided in this return is true, correct, and complete to the best of my knowledge and belief.</li>
            <li>I have disclosed all my income from all sources during the financial year.</li>
            <li>I have claimed only those deductions and exemptions to which I am legally entitled.</li>
            <li>I am responsible for the accuracy of all information provided.</li>
            <li>I understand that providing false information may lead to prosecution under the Income Tax Act, 1961.</li>
            <li>I have not concealed any income or particulars thereof.</li>
            <li>All statements made in this return are true and I am not liable to pay any penalty under section 271(1)(c) of the Income Tax Act.</li>
          </ul>
        </div>

        <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4">
          <label className="flex items-start cursor-pointer">
            <input
              type="checkbox"
              checked={verification.declaration_accepted}
              onChange={(e) => handleChange('declaration_accepted', e.target.checked)}
              className="mt-1 mr-3 h-5 w-5"
              required
            />
            <span className="text-sm text-gray-900">
              <strong className="text-green-700">I accept the above declaration</strong> and verify that all information provided is true and accurate. I understand the legal implications of providing false information.
            </span>
          </label>
        </div>
      </div>

      {/* Filing Capacity */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-xl font-semibold text-gray-900 mb-4">Filing Capacity</h4>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              You are filing this return as: *
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="capacity"
                  value="Self"
                  checked={verification.capacity === 'Self'}
                  onChange={(e) => handleChange('capacity', e.target.value as 'Self' | 'Representative')}
                  className="mr-2"
                />
                <span>Self (Individual)</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="capacity"
                  value="Representative"
                  checked={verification.capacity === 'Representative'}
                  onChange={(e) => handleChange('capacity', e.target.value as 'Self' | 'Representative')}
                  className="mr-2"
                />
                <span>Representative (CA/Tax Professional)</span>
              </label>
            </div>
          </div>

          {verification.capacity === 'Representative' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 space-y-4">
              <p className="text-sm text-yellow-800 mb-2">
                Please provide representative details:
              </p>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Representative Name *
                </label>
                <input
                  type="text"
                  value={verification.representative_name}
                  onChange={(e) => handleChange('representative_name', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Full name of representative"
                  required={verification.capacity === 'Representative'}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Representative PAN *
                </label>
                <input
                  type="text"
                  value={verification.representative_pan}
                  onChange={(e) => handleChange('representative_pan', e.target.value.toUpperCase())}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 uppercase"
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  required={verification.capacity === 'Representative'}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Place and Date */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-xl font-semibold text-gray-900 mb-4">Place and Date of Filing</h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Place of Filing *
            </label>
            <input
              type="text"
              value={verification.place_of_filing}
              onChange={(e) => handleChange('place_of_filing', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="City name (e.g., Mumbai)"
              required
            />
            <p className="text-xs text-gray-500 mt-1">Enter the city from where you are filing</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date of Filing *
            </label>
            <input
              type="date"
              value={verification.date_of_filing}
              onChange={(e) => handleChange('date_of_filing', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              max={new Date().toISOString().split('T')[0]}
              required
            />
            <p className="text-xs text-gray-500 mt-1">Today's date will be used by default</p>
          </div>
        </div>
      </div>

      {/* Verification Method */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-xl font-semibold text-gray-900 mb-4">Verification Method</h4>

        <p className="text-sm text-gray-600 mb-4">
          Choose how you want to verify your return on the Income Tax e-Filing portal:
        </p>

        <div className="space-y-3">
          <label className="flex items-start p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition">
            <input
              type="radio"
              name="verification_method"
              value="Aadhaar OTP"
              checked={verification.verification_method === 'Aadhaar OTP'}
              onChange={(e) => handleChange('verification_method', e.target.value as any)}
              className="mt-1 mr-3"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-900">Aadhaar OTP (Recommended)</p>
              <p className="text-sm text-gray-600">Verify using OTP sent to your Aadhaar-linked mobile number</p>
              <span className="inline-block mt-1 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Instant & Free</span>
            </div>
          </label>

          <label className="flex items-start p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition">
            <input
              type="radio"
              name="verification_method"
              value="EVC"
              checked={verification.verification_method === 'EVC'}
              onChange={(e) => handleChange('verification_method', e.target.value as any)}
              className="mt-1 mr-3"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-900">EVC (Electronic Verification Code)</p>
              <p className="text-sm text-gray-600">Generate EVC through bank account, demat, or bank ATM</p>
              <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Secure</span>
            </div>
          </label>

          <label className="flex items-start p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition">
            <input
              type="radio"
              name="verification_method"
              value="Net Banking"
              checked={verification.verification_method === 'Net Banking'}
              onChange={(e) => handleChange('verification_method', e.target.value as any)}
              className="mt-1 mr-3"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-900">Net Banking</p>
              <p className="text-sm text-gray-600">Verify through your pre-validated bank account</p>
              <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Convenient</span>
            </div>
          </label>

          <label className="flex items-start p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 transition">
            <input
              type="radio"
              name="verification_method"
              value="DSC"
              checked={verification.verification_method === 'DSC'}
              onChange={(e) => handleChange('verification_method', e.target.value as any)}
              className="mt-1 mr-3"
            />
            <div className="flex-1">
              <p className="font-medium text-gray-900">DSC (Digital Signature Certificate)</p>
              <p className="text-sm text-gray-600">Sign digitally using your DSC (for professionals)</p>
              <span className="inline-block mt-1 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">Professional</span>
            </div>
          </label>
        </div>
      </div>

      {/* Validation Status */}
      {isValid ? (
        <div className="bg-green-50 border-2 border-green-500 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-6 h-6 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-semibold text-green-900">Ready to Submit</p>
              <p className="text-sm text-green-700">
                All verification details are complete. You can now proceed to submit your return.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4">
          <div className="flex items-center">
            <svg className="w-6 h-6 text-yellow-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="font-semibold text-yellow-900">Incomplete</p>
              <p className="text-sm text-yellow-700">
                Please complete all required fields before submitting.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Info Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h5 className="font-semibold text-blue-900 mb-2">💡 Important Information</h5>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• The return will be filed on the Income Tax e-Filing portal after this step</li>
          <li>• You will receive an acknowledgement number after successful filing</li>
          <li>• Complete the verification within 120 days of filing</li>
          <li>• Keep your Aadhaar/bank details ready for verification</li>
          <li>• Your return is not complete until it is verified</li>
        </ul>
      </div>
    </div>
  );
}

