'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(userData));
    setIsLoading(false);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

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
              <span className="text-gray-700">Welcome, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-red-600 hover:text-red-700 font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Link
            href="/filings/new"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg p-6 hover:shadow-lg transition-shadow"
          >
            <div className="text-4xl mb-3">➕</div>
            <h3 className="text-xl font-bold mb-2">New Filing</h3>
            <p className="text-blue-100">Start a new tax return</p>
          </Link>

          <div className="bg-white rounded-lg p-6 shadow-md border border-gray-200">
            <div className="text-4xl mb-3">📋</div>
            <h3 className="text-xl font-bold mb-2 text-gray-900">My Filings</h3>
            <p className="text-gray-600">View all your returns</p>
            <p className="text-2xl font-bold text-blue-600 mt-4">0</p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-md border border-gray-200">
            <div className="text-4xl mb-3">✅</div>
            <h3 className="text-xl font-bold mb-2 text-gray-900">Completed</h3>
            <p className="text-gray-600">Successfully filed</p>
            <p className="text-2xl font-bold text-green-600 mt-4">0</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Activity</h2>
          
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📄</div>
            <p className="text-gray-600 mb-6">No filings yet</p>
            <Link
              href="/filings/new"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              Create Your First Filing
            </Link>
          </div>
        </div>

        {/* Features Overview */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
            <h3 className="text-lg font-bold text-blue-900 mb-3">✨ Features</h3>
            <ul className="space-y-2 text-blue-800 text-sm">
              <li>✓ Support for ITR-1, ITR-2, ITR-3, ITR-4</li>
              <li>✓ Questionnaire-driven filing</li>
              <li>✓ Document upload (Form 16, 26AS, AIS)</li>
              <li>✓ Tax calculation (Old vs New regime)</li>
              <li>✓ ITD-compliant JSON export</li>
              <li>✓ Data reconciliation</li>
            </ul>
          </div>

          <div className="bg-green-50 rounded-lg p-6 border border-green-200">
            <h3 className="text-lg font-bold text-green-900 mb-3">💡 Quick Tips</h3>
            <ul className="space-y-2 text-green-800 text-sm">
              <li>• Keep your Form 16 and Form 26AS ready</li>
              <li>• Maintain records of all tax-saving investments</li>
              <li>• Update your bank account details for refunds</li>
              <li>• File before the due date to avoid penalties</li>
              <li>• Verify your return within 120 days</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
