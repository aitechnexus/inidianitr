'use client';

interface RegimeCalculation {
  regime_type: 'new' | 'old';
  gross_total_income: number;
  total_deductions: number;
  total_income: number;
  base_tax: number;
  surcharge: number;
  cess: number;
  rebate_87a: number;
  tax_liability: number;
}

interface ComparisonCardProps {
  newRegime: RegimeCalculation;
  oldRegime: RegimeCalculation;
  onRegimeSelect?: (regime: 'new' | 'old') => void;
}

export default function ComparisonCard({
  newRegime,
  oldRegime,
  onRegimeSelect
}: ComparisonCardProps) {
  const savings = oldRegime.tax_liability - newRegime.tax_liability;
  const recommended = savings > 0 ? 'new' : 'old';
  const savingsPercentage = Math.abs((savings / oldRegime.tax_liability) * 100);

  return (
    <div className="space-y-6">
      {/* Header with Recommendation */}
      <div className={`rounded-lg p-6 text-white ${
        recommended === 'new' ? 'bg-gradient-to-r from-blue-500 to-cyan-600' : 'bg-gradient-to-r from-purple-500 to-pink-600'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold mb-2">Tax Regime Comparison</h3>
            <p className="text-sm opacity-90">
              Choose the regime that saves you more tax
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm opacity-90">You Can Save</p>
            <p className="text-4xl font-bold">₹{Math.abs(savings).toLocaleString('en-IN')}</p>
            <p className="text-sm opacity-90 mt-1">with {recommended === 'new' ? 'New' : 'Old'} Regime</p>
          </div>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* New Regime */}
        <div className={`border-2 rounded-lg overflow-hidden transition-all ${
          recommended === 'new' ? 'border-blue-500 shadow-lg scale-105' : 'border-gray-200'
        }`}>
          {recommended === 'new' && (
            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-4 py-2 text-center font-semibold">
              ⭐ RECOMMENDED - Save ₹{Math.abs(savings).toLocaleString('en-IN')}
            </div>
          )}
          
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xl font-bold text-gray-900">New Tax Regime</h4>
              {recommended === 'new' && (
                <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1 rounded">
                  BEST
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Gross Income</span>
                <span className="font-semibold text-gray-900">
                  ₹{newRegime.gross_total_income.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Deductions</span>
                <span className="font-semibold text-red-600">
                  - ₹{newRegime.total_deductions.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-gray-200 bg-blue-50 px-2 py-1 rounded">
                <span className="text-sm font-medium text-blue-900">Taxable Income</span>
                <span className="font-bold text-blue-900">
                  ₹{newRegime.total_income.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Base Tax</span>
                <span className="font-semibold text-gray-900">
                  ₹{newRegime.base_tax.toLocaleString('en-IN')}
                </span>
              </div>

              {newRegime.surcharge > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 pl-4">+ Surcharge</span>
                  <span className="text-gray-700">
                    ₹{newRegime.surcharge.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 pl-4">+ Cess (4%)</span>
                <span className="text-gray-700">
                  ₹{newRegime.cess.toLocaleString('en-IN')}
                </span>
              </div>

              {newRegime.rebate_87a > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-green-600 pl-4">- Rebate 87A</span>
                  <span className="text-green-600">
                    ₹{newRegime.rebate_87a.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              <div className={`flex justify-between items-center pt-3 mt-3 border-t-2 ${
                recommended === 'new' ? 'border-blue-500' : 'border-gray-300'
              }`}>
                <span className="font-bold text-gray-900">Total Tax</span>
                <span className="text-2xl font-bold text-blue-600">
                  ₹{newRegime.tax_liability.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {onRegimeSelect && (
              <button
                onClick={() => onRegimeSelect('new')}
                className={`w-full mt-4 px-4 py-3 rounded-lg font-semibold transition-colors ${
                  recommended === 'new'
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {recommended === 'new' ? '✓ Select New Regime' : 'Choose New Regime'}
              </button>
            )}

            {/* Features */}
            <div className="mt-4 bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-2">Features:</p>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>✓ Lower tax rates</li>
                <li>✗ No deductions (80C, 80D, etc.)</li>
                <li>✓ Simple tax filing</li>
                <li>✓ Better for low deductions</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Old Regime */}
        <div className={`border-2 rounded-lg overflow-hidden transition-all ${
          recommended === 'old' ? 'border-purple-500 shadow-lg scale-105' : 'border-gray-200'
        }`}>
          {recommended === 'old' && (
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-4 py-2 text-center font-semibold">
              ⭐ RECOMMENDED - Save ₹{Math.abs(savings).toLocaleString('en-IN')}
            </div>
          )}
          
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xl font-bold text-gray-900">Old Tax Regime</h4>
              {recommended === 'old' && (
                <span className="bg-purple-100 text-purple-700 text-xs font-semibold px-2 py-1 rounded">
                  BEST
                </span>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Gross Income</span>
                <span className="font-semibold text-gray-900">
                  ₹{oldRegime.gross_total_income.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Deductions</span>
                <span className="font-semibold text-green-600">
                  - ₹{oldRegime.total_deductions.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-gray-200 bg-purple-50 px-2 py-1 rounded">
                <span className="text-sm font-medium text-purple-900">Taxable Income</span>
                <span className="font-bold text-purple-900">
                  ₹{oldRegime.total_income.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Base Tax</span>
                <span className="font-semibold text-gray-900">
                  ₹{oldRegime.base_tax.toLocaleString('en-IN')}
                </span>
              </div>

              {oldRegime.surcharge > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600 pl-4">+ Surcharge</span>
                  <span className="text-gray-700">
                    ₹{oldRegime.surcharge.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 pl-4">+ Cess (4%)</span>
                <span className="text-gray-700">
                  ₹{oldRegime.cess.toLocaleString('en-IN')}
                </span>
              </div>

              {oldRegime.rebate_87a > 0 && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-green-600 pl-4">- Rebate 87A</span>
                  <span className="text-green-600">
                    ₹{oldRegime.rebate_87a.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              <div className={`flex justify-between items-center pt-3 mt-3 border-t-2 ${
                recommended === 'old' ? 'border-purple-500' : 'border-gray-300'
              }`}>
                <span className="font-bold text-gray-900">Total Tax</span>
                <span className="text-2xl font-bold text-purple-600">
                  ₹{oldRegime.tax_liability.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {onRegimeSelect && (
              <button
                onClick={() => onRegimeSelect('old')}
                className={`w-full mt-4 px-4 py-3 rounded-lg font-semibold transition-colors ${
                  recommended === 'old'
                    ? 'bg-purple-600 text-white hover:bg-purple-700'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {recommended === 'old' ? '✓ Select Old Regime' : 'Choose Old Regime'}
              </button>
            )}

            {/* Features */}
            <div className="mt-4 bg-gray-50 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-700 mb-2">Features:</p>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>✓ All deductions allowed</li>
                <li>✓ Section 80C (₹1.5L limit)</li>
                <li>✓ Section 80D, 80E, 80G, etc.</li>
                <li>✓ Better for high deductions</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Savings Breakdown */}
      <div className={`rounded-lg p-6 ${
        savings > 0 ? 'bg-green-50 border-2 border-green-500' : 'bg-yellow-50 border-2 border-yellow-500'
      }`}>
        <div className="flex items-center mb-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
            savings > 0 ? 'bg-green-100' : 'bg-yellow-100'
          } mr-4`}>
            {savings > 0 ? (
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            )}
          </div>
          <div>
            <h4 className={`text-2xl font-bold ${savings > 0 ? 'text-green-900' : 'text-yellow-900'}`}>
              {savings > 0 ? 'You Save Money!' : 'Similar Tax Burden'}
            </h4>
            <p className={`text-sm ${savings > 0 ? 'text-green-700' : 'text-yellow-700'}`}>
              {savings > 0
                ? `By choosing the ${recommended === 'new' ? 'new' : 'old'} regime, you save ${savingsPercentage.toFixed(1)}%`
                : 'Both regimes result in similar tax liability'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xs text-gray-600 mb-1">Old Regime Tax</p>
            <p className="text-lg font-bold text-gray-900">
              ₹{oldRegime.tax_liability.toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 mb-1">New Regime Tax</p>
            <p className="text-lg font-bold text-gray-900">
              ₹{newRegime.tax_liability.toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 mb-1">Difference</p>
            <p className={`text-lg font-bold ${savings > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {savings > 0 ? '-' : '+'} ₹{Math.abs(savings).toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {/* Important Notes */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h5 className="font-semibold text-blue-900 mb-2">💡 Things to Consider</h5>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• You can switch between regimes each year</li>
          <li>• Once chosen, the regime applies for the entire financial year</li>
          <li>• Consider your investment plans and deductions</li>
          <li>• New regime is simpler with no need to maintain investment proofs</li>
          <li>• Old regime is better if you have substantial deductions (₹2L+)</li>
          <li>• The recommendation is based on current data only</li>
        </ul>
      </div>
    </div>
  );
}

