'use client';

interface TaxCalculation {
  gross_total_income: number;
  total_deductions: number;
  total_income: number;
  base_tax: number;
  surcharge: number;
  cess: number;
  tax_before_rebate: number;
  rebate_87a: number;
  tax_liability: number;
  tax_paid: number;
  balance_payable_refundable: number;
  interest_234a: number;
  interest_234b: number;
  interest_234c: number;
}

interface TaxSummaryCardProps {
  calculation: TaxCalculation;
  regime: 'new' | 'old';
  assessmentYear: string;
  showDetails?: boolean;
}

export default function TaxSummaryCard({
  calculation,
  regime,
  assessmentYear,
  showDetails = true
}: TaxSummaryCardProps) {
  const isRefund = calculation.balance_payable_refundable < 0;
  const isPayable = calculation.balance_payable_refundable > 0;
  const absoluteBalance = Math.abs(calculation.balance_payable_refundable);

  const totalInterest = calculation.interest_234a + calculation.interest_234b + calculation.interest_234c;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className={`rounded-lg p-6 ${
        isRefund ? 'bg-gradient-to-r from-green-500 to-teal-600' :
        isPayable ? 'bg-gradient-to-r from-red-500 to-orange-600' :
        'bg-gradient-to-r from-blue-500 to-purple-600'
      } text-white`}>
        <div className="flex justify-between items-start">
          <div>
            <p className="text-sm opacity-90">Assessment Year {assessmentYear}</p>
            <h3 className="text-2xl font-bold mt-1">Tax Summary</h3>
            <p className="text-sm opacity-90 mt-1">
              {regime === 'new' ? 'New Tax Regime' : 'Old Tax Regime'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm opacity-90">Final Tax</p>
            <p className="text-4xl font-bold">
              ₹{calculation.tax_liability.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {/* Balance Status */}
      <div className={`rounded-lg p-6 border-2 ${
        isRefund ? 'bg-green-50 border-green-500' :
        isPayable ? 'bg-red-50 border-red-500' :
        'bg-blue-50 border-blue-500'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            {isRefund ? (
              <svg className="w-12 h-12 text-green-600 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : isPayable ? (
              <svg className="w-12 h-12 text-red-600 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-12 h-12 text-blue-600 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            <div>
              <h4 className={`text-2xl font-bold ${
                isRefund ? 'text-green-900' :
                isPayable ? 'text-red-900' :
                'text-blue-900'
              }`}>
                {isRefund ? 'Refund Due' : isPayable ? 'Tax Payable' : 'No Balance'}
              </h4>
              <p className={`text-sm ${
                isRefund ? 'text-green-700' :
                isPayable ? 'text-red-700' :
                'text-blue-700'
              }`}>
                {isRefund ? 'You will receive a refund' :
                 isPayable ? 'Additional tax to be paid' :
                 'Tax liability fully paid'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-5xl font-bold ${
              isRefund ? 'text-green-700' :
              isPayable ? 'text-red-700' :
              'text-blue-700'
            }`}>
              ₹{absoluteBalance.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
      </div>

      {/* Detailed Breakdown */}
      {showDetails && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="text-xl font-semibold text-gray-900 mb-4">Detailed Tax Computation</h4>

          <div className="space-y-3">
            {/* Income Calculation */}
            <div className="pb-3 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Gross Total Income</span>
                <span className="text-gray-900 font-semibold">
                  ₹{calculation.gross_total_income.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {calculation.total_deductions > 0 && (
              <div className="pb-3 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 font-medium">Less: Total Deductions</span>
                  <span className="text-red-600 font-semibold">
                    - ₹{calculation.total_deductions.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            )}

            <div className="pb-3 border-b border-gray-200 bg-blue-50 px-3 py-2 rounded">
              <div className="flex justify-between items-center">
                <span className="text-blue-900 font-bold">Total Taxable Income</span>
                <span className="text-blue-900 font-bold text-lg">
                  ₹{calculation.total_income.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Tax Calculation */}
            <div className="pt-2">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700 font-medium">Tax on Total Income</span>
                <span className="text-gray-900 font-semibold">
                  ₹{calculation.base_tax.toLocaleString('en-IN')}
                </span>
              </div>

              {calculation.surcharge > 0 && (
                <div className="flex justify-between items-center mb-2 text-sm pl-4">
                  <span className="text-gray-600">Add: Surcharge</span>
                  <span className="text-gray-700">
                    + ₹{calculation.surcharge.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center mb-2 text-sm pl-4">
                <span className="text-gray-600">Add: Health & Education Cess (4%)</span>
                <span className="text-gray-700">
                  + ₹{calculation.cess.toLocaleString('en-IN')}
                </span>
              </div>

              {calculation.rebate_87a > 0 && (
                <div className="flex justify-between items-center mb-2 text-sm pl-4">
                  <span className="text-green-600">Less: Rebate u/s 87A</span>
                  <span className="text-green-600 font-semibold">
                    - ₹{calculation.rebate_87a.toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>

            <div className="pb-3 border-b border-gray-200 bg-purple-50 px-3 py-2 rounded">
              <div className="flex justify-between items-center">
                <span className="text-purple-900 font-bold">Total Tax Liability</span>
                <span className="text-purple-900 font-bold text-lg">
                  ₹{calculation.tax_liability.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Payments */}
            <div className="pt-2">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Less: Tax Already Paid</span>
                <span className="text-green-600 font-semibold">
                  - ₹{calculation.tax_paid.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {totalInterest > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded px-3 py-2">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-yellow-900 font-medium">Add: Interest (234A/B/C)</span>
                  <span className="text-yellow-900 font-semibold">
                    + ₹{totalInterest.toLocaleString('en-IN')}
                  </span>
                </div>
                {calculation.interest_234a > 0 && (
                  <div className="flex justify-between items-center text-xs text-yellow-700 pl-4">
                    <span>Section 234A (Late Filing)</span>
                    <span>₹{calculation.interest_234a.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {calculation.interest_234b > 0 && (
                  <div className="flex justify-between items-center text-xs text-yellow-700 pl-4">
                    <span>Section 234B (Late Advance Tax)</span>
                    <span>₹{calculation.interest_234b.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {calculation.interest_234c > 0 && (
                  <div className="flex justify-between items-center text-xs text-yellow-700 pl-4">
                    <span>Section 234C (Short Advance Tax)</span>
                    <span>₹{calculation.interest_234c.toLocaleString('en-IN')}</span>
                  </div>
                )}
              </div>
            )}

            {/* Final Balance */}
            <div className={`p-4 rounded-lg ${
              isRefund ? 'bg-green-100 border-2 border-green-500' :
              isPayable ? 'bg-red-100 border-2 border-red-500' :
              'bg-blue-100 border-2 border-blue-500'
            }`}>
              <div className="flex justify-between items-center">
                <span className={`font-bold text-lg ${
                  isRefund ? 'text-green-900' :
                  isPayable ? 'text-red-900' :
                  'text-blue-900'
                }`}>
                  {isRefund ? 'Refund Amount' : isPayable ? 'Balance Tax Payable' : 'Balance'}
                </span>
                <span className={`font-bold text-2xl ${
                  isRefund ? 'text-green-700' :
                  isPayable ? 'text-red-700' :
                  'text-blue-700'
                }`}>
                  ₹{absoluteBalance.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Items */}
      {isPayable && (
        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
          <h5 className="font-semibold text-red-900 mb-2">⚠️ Action Required</h5>
          <ul className="text-sm text-red-800 space-y-1">
            <li>• Pay the balance tax before filing your return</li>
            <li>• Use Challan 280 on the Income Tax portal</li>
            <li>• Interest may apply if paid after the due date</li>
            <li>• Keep the payment receipt for your records</li>
          </ul>
        </div>
      )}

      {isRefund && (
        <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4">
          <h5 className="font-semibold text-green-900 mb-2">✅ Good News!</h5>
          <ul className="text-sm text-green-800 space-y-1">
            <li>• You will receive a refund of ₹{absoluteBalance.toLocaleString('en-IN')}</li>
            <li>• Refund will be credited to your pre-validated bank account</li>
            <li>• Processing typically takes 2-4 weeks after verification</li>
            <li>• Track your refund status on the Income Tax portal</li>
          </ul>
        </div>
      )}

      {/* Effective Tax Rate */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-xs text-gray-600 mb-1">Gross Income</p>
            <p className="text-lg font-bold text-gray-900">
              ₹{(calculation.gross_total_income / 100000).toFixed(1)}L
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 mb-1">Total Tax</p>
            <p className="text-lg font-bold text-gray-900">
              ₹{(calculation.tax_liability / 1000).toFixed(0)}K
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 mb-1">Effective Rate</p>
            <p className="text-lg font-bold text-blue-600">
              {((calculation.tax_liability / calculation.gross_total_income) * 100).toFixed(2)}%
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-600 mb-1">Tax Saved</p>
            <p className="text-lg font-bold text-green-600">
              ₹{(calculation.total_deductions / 1000).toFixed(0)}K
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

