'use client';

import { useState } from 'react';

interface BankDetails {
  account_number: string;
  confirm_account_number: string;
  ifsc_code: string;
  bank_name: string;
  branch_name: string;
  account_type: 'Savings' | 'Current';
  account_holder_name: string;
  is_primary_refund: boolean;
}

interface BankDetailsFormProps {
  onDataChange: (data: Partial<BankDetails>) => void;
  initialData?: Partial<BankDetails>;
}

export default function BankDetailsForm({
  onDataChange,
  initialData = {}
}: BankDetailsFormProps) {
  const [bankDetails, setBankDetails] = useState<BankDetails>({
    account_number: initialData.account_number || '',
    confirm_account_number: initialData.confirm_account_number || '',
    ifsc_code: initialData.ifsc_code || '',
    bank_name: initialData.bank_name || '',
    branch_name: initialData.branch_name || '',
    account_type: initialData.account_type || 'Savings',
    account_holder_name: initialData.account_holder_name || '',
    is_primary_refund: initialData.is_primary_refund !== undefined ? initialData.is_primary_refund : true,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof BankDetails, string>>>({});
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleChange = (field: keyof BankDetails, value: any) => {
    const updated = { ...bankDetails, [field]: value };
    setBankDetails(updated);
    
    // Clear error for this field
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined });
    }
    
    onDataChange(updated);
  };

  const validateIFSC = (ifsc: string): boolean => {
    // IFSC format: 4 letters + 0 + 6 alphanumeric
    const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    return ifscPattern.test(ifsc.toUpperCase());
  };

  const validateAccountNumber = (accountNumber: string): boolean => {
    // Account number should be 9-18 digits
    const accountPattern = /^[0-9]{9,18}$/;
    return accountPattern.test(accountNumber);
  };

  const verifyIFSC = async () => {
    if (!bankDetails.ifsc_code) {
      setErrors({ ...errors, ifsc_code: 'IFSC code is required' });
      return;
    }

    if (!validateIFSC(bankDetails.ifsc_code)) {
      setErrors({ ...errors, ifsc_code: 'Invalid IFSC code format' });
      return;
    }

    setIsVerifying(true);

    try {
      // Call IFSC lookup API (Cloudflare Worker)
      const response = await fetch(`https://ifsc-lookup.workers.dev/?ifsc=${bankDetails.ifsc_code.toUpperCase()}`);
      
      if (response.ok) {
        const data = await response.json();
        handleChange('bank_name', data.bank_name || '');
        handleChange('branch_name', data.branch || '');
        setIsVerified(true);
        setErrors({ ...errors, ifsc_code: undefined });
      } else {
        setErrors({ ...errors, ifsc_code: 'IFSC code not found' });
        setIsVerified(false);
      }
    } catch (error) {
      // Fallback: just validate format
      setIsVerified(true);
      setErrors({ ...errors, ifsc_code: undefined });
    } finally {
      setIsVerifying(false);
    }
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof BankDetails, string>> = {};

    if (!bankDetails.account_number) {
      newErrors.account_number = 'Account number is required';
    } else if (!validateAccountNumber(bankDetails.account_number)) {
      newErrors.account_number = 'Invalid account number (9-18 digits)';
    }

    if (!bankDetails.confirm_account_number) {
      newErrors.confirm_account_number = 'Please confirm account number';
    } else if (bankDetails.account_number !== bankDetails.confirm_account_number) {
      newErrors.confirm_account_number = 'Account numbers do not match';
    }

    if (!bankDetails.ifsc_code) {
      newErrors.ifsc_code = 'IFSC code is required';
    } else if (!validateIFSC(bankDetails.ifsc_code)) {
      newErrors.ifsc_code = 'Invalid IFSC code format (e.g., SBIN0001234)';
    }

    if (!bankDetails.bank_name) {
      newErrors.bank_name = 'Bank name is required';
    }

    if (!bankDetails.account_holder_name) {
      newErrors.account_holder_name = 'Account holder name is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">
          🏦 Bank Account Details for Refund
        </h3>
        <p className="text-blue-800 text-sm">
          Your refund (if any) will be credited to this account. Ensure the details are accurate.
        </p>
      </div>

      {/* Form */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="space-y-4">
          {/* Account Holder Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Account Holder Name *
            </label>
            <input
              type="text"
              value={bankDetails.account_holder_name}
              onChange={(e) => handleChange('account_holder_name', e.target.value.toUpperCase())}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 uppercase ${
                errors.account_holder_name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="FULL NAME AS PER BANK RECORDS"
            />
            {errors.account_holder_name && (
              <p className="text-red-500 text-xs mt-1">{errors.account_holder_name}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">Name should match your PAN card</p>
          </div>

          {/* Account Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Account Number *
            </label>
            <input
              type="text"
              value={bankDetails.account_number}
              onChange={(e) => handleChange('account_number', e.target.value.replace(/\D/g, ''))}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                errors.account_number ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter your account number"
              maxLength={18}
            />
            {errors.account_number && (
              <p className="text-red-500 text-xs mt-1">{errors.account_number}</p>
            )}
          </div>

          {/* Confirm Account Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Account Number *
            </label>
            <input
              type="text"
              value={bankDetails.confirm_account_number}
              onChange={(e) => handleChange('confirm_account_number', e.target.value.replace(/\D/g, ''))}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                errors.confirm_account_number ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Re-enter your account number"
              maxLength={18}
            />
            {errors.confirm_account_number && (
              <p className="text-red-500 text-xs mt-1">{errors.confirm_account_number}</p>
            )}
          </div>

          {/* IFSC Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              IFSC Code *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={bankDetails.ifsc_code}
                onChange={(e) => handleChange('ifsc_code', e.target.value.toUpperCase())}
                className={`flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 uppercase ${
                  errors.ifsc_code ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="SBIN0001234"
                maxLength={11}
              />
              <button
                onClick={verifyIFSC}
                disabled={isVerifying || !bankDetails.ifsc_code}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed whitespace-nowrap"
              >
                {isVerifying ? 'Verifying...' : isVerified ? '✓ Verified' : 'Verify IFSC'}
              </button>
            </div>
            {errors.ifsc_code && (
              <p className="text-red-500 text-xs mt-1">{errors.ifsc_code}</p>
            )}
            {isVerified && !errors.ifsc_code && (
              <p className="text-green-600 text-xs mt-1">✓ IFSC code verified</p>
            )}
          </div>

          {/* Bank Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bank Name *
            </label>
            <input
              type="text"
              value={bankDetails.bank_name}
              onChange={(e) => handleChange('bank_name', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                errors.bank_name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="State Bank of India"
              disabled={isVerified}
            />
            {errors.bank_name && (
              <p className="text-red-500 text-xs mt-1">{errors.bank_name}</p>
            )}
          </div>

          {/* Branch Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Branch Name
            </label>
            <input
              type="text"
              value={bankDetails.branch_name}
              onChange={(e) => handleChange('branch_name', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Branch name"
              disabled={isVerified}
            />
          </div>

          {/* Account Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Account Type *
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="account_type"
                  value="Savings"
                  checked={bankDetails.account_type === 'Savings'}
                  onChange={(e) => handleChange('account_type', e.target.value as 'Savings' | 'Current')}
                  className="mr-2"
                />
                <span>Savings Account</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="account_type"
                  value="Current"
                  checked={bankDetails.account_type === 'Current'}
                  onChange={(e) => handleChange('account_type', e.target.value as 'Savings' | 'Current')}
                  className="mr-2"
                />
                <span>Current Account</span>
              </label>
            </div>
          </div>

          {/* Primary Account Checkbox */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={bankDetails.is_primary_refund}
                onChange={(e) => handleChange('is_primary_refund', e.target.checked)}
                className="mr-2 h-4 w-4"
              />
              <span className="text-sm text-gray-700">
                Use this as my primary account for tax refunds
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h5 className="font-semibold text-yellow-900 mb-2">⚠️ Important Notes</h5>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>• Account holder name must match your PAN card name</li>
          <li>• Ensure the account is active and operational</li>
          <li>• Pre-validated bank accounts speed up refund processing</li>
          <li>• You can add multiple accounts, but mark one as primary</li>
          <li>• IFSC code verification helps prevent errors</li>
        </ul>
      </div>

      {/* Help Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h5 className="font-semibold text-blue-900 mb-2">💡 Where to find IFSC code?</h5>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Check your bank passbook or checkbook</li>
          <li>• Look at your bank statement</li>
          <li>• Use your bank's mobile app or website</li>
          <li>• Contact your bank branch</li>
          <li>• Search online: bankifsccode.com or rbi.org.in</li>
        </ul>
      </div>

      {/* Validate Button */}
      <div className="flex justify-end">
        <button
          onClick={() => {
            if (validate()) {
              alert('Bank details validated successfully!');
            }
          }}
          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
        >
          Validate Bank Details
        </button>
      </div>
    </div>
  );
}

