import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">IndiaIT Filing</h1>
              <span className="ml-3 text-sm text-gray-500">by Technoflare</span>
            </div>
            <div className="flex gap-4">
              <Link
                href="/login"
                className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h2 className="text-5xl font-bold text-gray-900 mb-6">
            File Your Income Tax Returns
            <br />
            <span className="text-blue-600">Without an Auditor</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Complete ITR filing platform for Indian small businesses and individuals.
            Support for ITR-1, ITR-2, ITR-3, and ITR-4 (AY 2025-26).
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/register"
              className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold text-lg shadow-lg"
            >
              Start Filing Now
            </Link>
            <Link
              href="#features"
              className="px-8 py-4 bg-white text-blue-600 rounded-lg hover:bg-gray-50 font-bold text-lg shadow-lg border-2 border-blue-600"
            >
              Learn More
            </Link>
          </div>
        </div>

        {/* Features */}
        <div id="features" className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-lg p-6 shadow-lg">
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-xl font-bold mb-2">Easy Questionnaire</h3>
            <p className="text-gray-600">
              Simple step-by-step questionnaire guides you through the entire filing process.
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-lg">
            <div className="text-4xl mb-4">📤</div>
            <h3 className="text-xl font-bold mb-2">Document Upload</h3>
            <p className="text-gray-600">
              Upload Form 16, Form 26AS, AIS, and Books of Accounts for automatic data extraction.
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-lg">
            <div className="text-4xl mb-4">🧮</div>
            <h3 className="text-xl font-bold mb-2">Tax Calculator</h3>
            <p className="text-gray-600">
              Comprehensive tax calculation with old vs new regime comparison.
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-lg">
            <div className="text-4xl mb-4">🔒</div>
            <h3 className="text-xl font-bold mb-2">Secure & Private</h3>
            <p className="text-gray-600">
              Bank-level security with JWT authentication and encrypted data storage.
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-lg">
            <div className="text-4xl mb-4">📥</div>
            <h3 className="text-xl font-bold mb-2">ITD JSON Export</h3>
            <p className="text-gray-600">
              Generate ITD-compliant JSON ready to upload on the Income Tax portal.
            </p>
          </div>

          <div className="bg-white rounded-lg p-6 shadow-lg">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-xl font-bold mb-2">Affordable Pricing</h3>
            <p className="text-gray-600">
              File your returns at a fraction of the cost of hiring a CA.
            </p>
          </div>
        </div>

        {/* Supported ITR Forms */}
        <div className="mt-24 bg-white rounded-lg p-8 shadow-lg">
          <h3 className="text-3xl font-bold text-center mb-8">Supported ITR Forms</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">ITR-1</div>
              <p className="text-gray-600">Salaried Individuals</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">ITR-2</div>
              <p className="text-gray-600">Capital Gains</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">ITR-3</div>
              <p className="text-gray-600">Business/Professional</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">ITR-4</div>
              <p className="text-gray-600">Presumptive Business</p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-24 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-12 text-center text-white">
          <h3 className="text-3xl font-bold mb-4">Ready to File Your Return?</h3>
          <p className="text-xl mb-8">Join thousands of users who trust IndiaIT Filing</p>
          <Link
            href="/register"
            className="inline-block px-8 py-4 bg-white text-blue-600 rounded-lg hover:bg-gray-100 font-bold text-lg shadow-lg"
          >
            Get Started Free
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; 2025 Technoflare - IndiaIT Filing. All rights reserved.</p>
            <p className="mt-2 text-sm">Assessment Year 2024-25 & 2025-26</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
