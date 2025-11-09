'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewFilingPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }
    setIsLoading(false);
  }, [router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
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
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold text-blue-600">
                IndiaIT Filing
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium"
              >
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link
            href="/dashboard"
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Filing</h1>

        {/* Filing Options */}
        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Select Filing Mode</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Questionnaire Mode */}
            <div className="border-2 border-gray-200 rounded-lg p-6 hover:border-blue-500 hover:shadow-lg transition cursor-pointer">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-lg font-bold mb-2">Questionnaire</h3>
              <p className="text-gray-600 text-sm mb-4">
                Answer simple questions and we'll prepare your return
              </p>
              <button 
                onClick={() => router.push('/filings/wizard')}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Start Questionnaire
              </button>
            </div>

            {/* Upload Mode */}
            <div className="border-2 border-gray-200 rounded-lg p-6 hover:border-green-500 hover:shadow-lg transition cursor-pointer">
              <div className="text-4xl mb-4">📤</div>
              <h3 className="text-lg font-bold mb-2">Upload Documents</h3>
              <p className="text-gray-600 text-sm mb-4">
                Upload Form 16, 26AS, AIS for automatic data extraction
              </p>
              <button 
                onClick={() => router.push('/filings/wizard?mode=upload')}
                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
              >
                Upload Documents
              </button>
            </div>

            {/* Hybrid Mode */}
            <div className="border-2 border-gray-200 rounded-lg p-6 hover:border-purple-500 hover:shadow-lg transition cursor-pointer">
              <div className="text-4xl mb-4">🔄</div>
              <h3 className="text-lg font-bold mb-2">Hybrid</h3>
              <p className="text-gray-600 text-sm mb-4">
                Combine document upload with manual entry for best accuracy
              </p>
              <button 
                onClick={() => router.push('/filings/wizard?mode=hybrid')}
                className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium"
              >
                Start Hybrid Mode
              </button>
            </div>
          </div>
        </div>

        {/* Assessment Year Selection */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Assessment Year</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border-2 border-blue-500 bg-blue-50 rounded-lg p-4 cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-blue-900">AY 2025-26</h3>
                  <p className="text-sm text-blue-700">FY 2024-25 (Current Year)</p>
                </div>
                <div className="text-2xl">✓</div>
              </div>
            </div>

            <div className="border-2 border-gray-200 rounded-lg p-4 cursor-pointer hover:border-gray-400">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900">AY 2024-25</h3>
                  <p className="text-sm text-gray-600">FY 2023-24 (Previous Year)</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-bold text-blue-900 mb-2">ℹ️ What You'll Need</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• PAN Card and Aadhaar Card</li>
            <li>• Form 16 (for salaried individuals)</li>
            <li>• Form 26AS and AIS (Tax Credit Statement)</li>
            <li>• Bank account details for refund</li>
            <li>• Investment proofs (for claiming deductions)</li>
            <li>• Books of Accounts (for business income)</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
