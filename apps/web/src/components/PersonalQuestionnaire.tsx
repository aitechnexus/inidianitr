"use client";

import React, { useState } from 'react';
import { validatePAN, validateAadhaar, validateMobile, validateEmail, validatePincode, formatPAN, formatAadhaar } from '@/lib/validators';

interface PersonalData {
  pan: string;
  aadhaar: string;
  name: string;
  dob: string;
  gender: 'Male' | 'Female' | 'Other' | '';
  mobile: string;
  email: string;
  residential_status: 'Resident' | 'Non-Resident' | 'RNOR' | '';
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
}

interface PersonalQuestionnaireProps {
  onComplete: (data: PersonalData) => void;
  initialData?: Partial<PersonalData>;
}

export default function PersonalQuestionnaire({ onComplete, initialData = {} }: PersonalQuestionnaireProps) {
  const [data, setData] = useState<PersonalData>({
    pan: initialData.pan || '',
    aadhaar: initialData.aadhaar || '',
    name: initialData.name || '',
    dob: initialData.dob || '',
    gender: initialData.gender || '',
    mobile: initialData.mobile || '',
    email: initialData.email || '',
    residential_status: initialData.residential_status || '',
    address_line1: initialData.address_line1 || '',
    address_line2: initialData.address_line2 || '',
    city: initialData.city || '',
    state: initialData.state || '',
    pincode: initialData.pincode || '',
  });

  const [errors, setErrors] = useState<Partial<PersonalData>>({});

  const validate = () => {
    const newErrors: Partial<PersonalData> = {};

    // PAN validation with enhanced checks
    const panValidation = validatePAN(data.pan);
    if (!panValidation.valid) {
      newErrors.pan = panValidation.message;
    }

    // Aadhaar validation with Verhoeff checksum
    const aadhaarValidation = validateAadhaar(data.aadhaar);
    if (!aadhaarValidation.valid) {
      newErrors.aadhaar = aadhaarValidation.message;
    }

    // Name validation
    if (!data.name || data.name.trim().length < 2) {
      newErrors.name = 'Name is required (minimum 2 characters)';
    }

    // DOB validation
    if (!data.dob) {
      newErrors.dob = 'Date of birth is required';
    } else {
      const birthDate = new Date(data.dob);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 18) {
        newErrors.dob = 'You must be at least 18 years old';
      } else if (age > 100) {
        newErrors.dob = 'Please enter a valid date of birth';
      }
    }

    // Gender validation
    if (!data.gender) {
      newErrors.gender = 'Gender is required';
    }

    // Mobile validation with proper checks
    const mobileValidation = validateMobile(data.mobile);
    if (!mobileValidation.valid) {
      newErrors.mobile = mobileValidation.message;
    }

    // Email validation
    const emailValidation = validateEmail(data.email);
    if (!emailValidation.valid) {
      newErrors.email = emailValidation.message;
    }

    // Residential status
    if (!data.residential_status) {
      newErrors.residential_status = 'Residential status is required';
    }

    // Address validation
    if (!data.address_line1 || data.address_line1.trim().length < 5) {
      newErrors.address_line1 = 'Address is required (minimum 5 characters)';
    }
    if (!data.city || data.city.trim().length < 2) {
      newErrors.city = 'City is required';
    }
    if (!data.state || data.state.trim().length < 2) {
      newErrors.state = 'State is required';
    }
    
    // Pincode validation
    const pincodeValidation = validatePincode(data.pincode);
    if (!pincodeValidation.valid) {
      newErrors.pincode = pincodeValidation.message;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onComplete(data);
    }
  };

  const handleChange = (field: keyof PersonalData, value: string) => {
    // Apply formatting for specific fields
    let formattedValue = value;
    
    if (field === 'pan') {
      formattedValue = formatPAN(value);
    } else if (field === 'aadhaar') {
      // Remove formatting for storage, but we'll format for display
      formattedValue = value.replace(/[\s-]/g, '');
    }
    
    setData({ ...data, [field]: formattedValue });
    
    // Real-time validation for specific fields
    if (field === 'pan' && formattedValue) {
      const validation = validatePAN(formattedValue);
      if (!validation.valid) {
        setErrors({ ...errors, [field]: validation.message });
      } else {
        setErrors({ ...errors, [field]: undefined });
      }
    } else if (field === 'aadhaar' && formattedValue) {
      const validation = validateAadhaar(formattedValue);
      if (!validation.valid) {
        setErrors({ ...errors, [field]: validation.message });
      } else {
        setErrors({ ...errors, [field]: undefined });
      }
    } else if (field === 'mobile' && formattedValue) {
      const validation = validateMobile(formattedValue);
      if (!validation.valid) {
        setErrors({ ...errors, [field]: validation.message });
      } else {
        setErrors({ ...errors, [field]: undefined });
      }
    } else if (field === 'email' && formattedValue) {
      const validation = validateEmail(formattedValue);
      if (!validation.valid) {
        setErrors({ ...errors, [field]: validation.message });
      } else {
        setErrors({ ...errors, [field]: undefined });
      }
    } else if (errors[field]) {
      // Clear error for other fields
      setErrors({ ...errors, [field]: undefined });
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-lg shadow p-8">
      <h2 className="text-3xl font-bold mb-2">Personal Information</h2>
      <p className="text-gray-600 mb-8">Please provide your personal details as per your PAN card</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* PAN */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What is your PAN? *
          </label>
          <div className="relative">
            <input
              type="text"
              value={data.pan}
              onChange={(e) => handleChange('pan', e.target.value.toUpperCase())}
              placeholder="ABCDE1234F"
              maxLength={10}
              className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-blue-500 uppercase ${
                errors.pan 
                  ? 'border-red-500 focus:ring-red-500' 
                  : data.pan && validatePAN(data.pan).valid 
                    ? 'border-green-500 focus:ring-green-500' 
                    : 'border-gray-300'
              }`}
            />
            {data.pan && !errors.pan && validatePAN(data.pan).valid && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg className="h-6 w-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            )}
            {errors.pan && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg className="h-6 w-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            )}
          </div>
          {errors.pan && <p className="mt-1 text-sm text-red-600">{errors.pan}</p>}
          {!errors.pan && data.pan && validatePAN(data.pan).valid && (
            <p className="mt-1 text-sm text-green-600">✓ Valid PAN</p>
          )}
          <p className="mt-1 text-xs text-gray-500">Format: 5 letters + 4 digits + 1 letter (e.g., ABCDE1234F)</p>
        </div>

        {/* Aadhaar */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What is your Aadhaar number? *
          </label>
          <div className="relative">
            <input
              type="text"
              value={formatAadhaar(data.aadhaar)}
              onChange={(e) => handleChange('aadhaar', e.target.value)}
              placeholder="1234-5678-9012"
              maxLength={14}
              className={`w-full px-4 py-3 pr-12 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                errors.aadhaar 
                  ? 'border-red-500 focus:ring-red-500' 
                  : data.aadhaar && validateAadhaar(data.aadhaar).valid 
                    ? 'border-green-500 focus:ring-green-500' 
                    : 'border-gray-300'
              }`}
            />
            {data.aadhaar && !errors.aadhaar && validateAadhaar(data.aadhaar).valid && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg className="h-6 w-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            )}
            {errors.aadhaar && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <svg className="h-6 w-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            )}
          </div>
          {errors.aadhaar && <p className="mt-1 text-sm text-red-600">{errors.aadhaar}</p>}
          {!errors.aadhaar && data.aadhaar && validateAadhaar(data.aadhaar).valid && (
            <p className="mt-1 text-sm text-green-600">✓ Valid Aadhaar (with Verhoeff checksum)</p>
          )}
          <p className="mt-1 text-xs text-gray-500">12-digit unique identity number (auto-formatted with hyphens)</p>
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What is your full name? *
          </label>
          <input
            type="text"
            value={data.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="As per PAN card"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
        </div>

        {/* DOB */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What is your date of birth? *
          </label>
          <input
            type="date"
            value={data.dob}
            onChange={(e) => handleChange('dob', e.target.value)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.dob ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.dob && <p className="mt-1 text-sm text-red-600">{errors.dob}</p>}
        </div>

        {/* Gender */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What is your gender? *
          </label>
          <div className="grid grid-cols-3 gap-4">
            {['Male', 'Female', 'Other'].map((gender) => (
              <button
                key={gender}
                type="button"
                onClick={() => handleChange('gender', gender as 'Male' | 'Female' | 'Other')}
                className={`px-4 py-3 border rounded-lg font-medium transition-all ${
                  data.gender === gender
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-blue-500'
                }`}
              >
                {gender}
              </button>
            ))}
          </div>
          {errors.gender && <p className="mt-1 text-sm text-red-600">{errors.gender}</p>}
        </div>

        {/* Mobile */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What is your mobile number? *
          </label>
          <input
            type="tel"
            value={data.mobile}
            onChange={(e) => handleChange('mobile', e.target.value)}
            placeholder="9876543210"
            maxLength={10}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.mobile ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.mobile && <p className="mt-1 text-sm text-red-600">{errors.mobile}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What is your email address? *
          </label>
          <input
            type="email"
            value={data.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="you@example.com"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
        </div>

        {/* Residential Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            What is your residential status? *
          </label>
          <select
            value={data.residential_status}
            onChange={(e) => handleChange('residential_status', e.target.value)}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.residential_status ? 'border-red-500' : 'border-gray-300'}`}
          >
            <option value="">Select residential status</option>
            <option value="Resident">Resident</option>
            <option value="Non-Resident">Non-Resident</option>
            <option value="RNOR">Resident but Not Ordinarily Resident (RNOR)</option>
          </select>
          {errors.residential_status && <p className="mt-1 text-sm text-red-600">{errors.residential_status}</p>}
        </div>

        {/* Address */}
        <div className="space-y-4">
          <label className="block text-sm font-medium text-gray-700">
            What is your address? *
          </label>
          
          <input
            type="text"
            value={data.address_line1}
            onChange={(e) => handleChange('address_line1', e.target.value)}
            placeholder="Address Line 1"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.address_line1 ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.address_line1 && <p className="mt-1 text-sm text-red-600">{errors.address_line1}</p>}

          <input
            type="text"
            value={data.address_line2}
            onChange={(e) => handleChange('address_line2', e.target.value)}
            placeholder="Address Line 2 (optional)"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <input
                type="text"
                value={data.city}
                onChange={(e) => handleChange('city', e.target.value)}
                placeholder="City"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.city ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.city && <p className="mt-1 text-sm text-red-600">{errors.city}</p>}
            </div>

            <div>
              <input
                type="text"
                value={data.state}
                onChange={(e) => handleChange('state', e.target.value)}
                placeholder="State"
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.state ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.state && <p className="mt-1 text-sm text-red-600">{errors.state}</p>}
            </div>
          </div>

          <input
            type="text"
            value={data.pincode}
            onChange={(e) => handleChange('pincode', e.target.value)}
            placeholder="Pincode"
            maxLength={6}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 ${errors.pincode ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.pincode && <p className="mt-1 text-sm text-red-600">{errors.pincode}</p>}
        </div>

        {/* Submit Button */}
        <div className="pt-6">
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Continue to Business Details →
          </button>
        </div>
      </form>
    </div>
  );
}

