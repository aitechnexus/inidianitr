'use client';

import { useState } from 'react';

interface DataSource {
  manual: any;
  uploaded: any;
  form26as?: any;
  ais?: any;
}

interface Discrepancy {
  field: string;
  manual_value: number;
  uploaded_value: number;
  difference: number;
  severity: 'high' | 'medium' | 'low';
}

interface ReconciliationViewProps {
  dataSource: DataSource;
  onAcceptUploaded: (field: string) => void;
  onKeepManual: (field: string) => void;
}

export default function ReconciliationView({
  dataSource,
  onAcceptUploaded,
  onKeepManual
}: ReconciliationViewProps) {
  const [activeTab, setActiveTab] = useState<'income' | 'tds' | 'deductions'>('income');

  // Calculate discrepancies
  const discrepancies: Discrepancy[] = [
    {
      field: 'Salary Income',
      manual_value: dataSource.manual?.salary_gross || 0,
      uploaded_value: dataSource.form26as?.salary_income || 0,
      difference: Math.abs((dataSource.manual?.salary_gross || 0) - (dataSource.form26as?.salary_income || 0)),
      severity: Math.abs((dataSource.manual?.salary_gross || 0) - (dataSource.form26as?.salary_income || 0)) > 50000 ? 'high' : 'medium'
    },
    {
      field: 'TDS on Salary',
      manual_value: dataSource.manual?.tds_salary || 0,
      uploaded_value: dataSource.form26as?.tds_salary || 0,
      difference: Math.abs((dataSource.manual?.tds_salary || 0) - (dataSource.form26as?.tds_salary || 0)),
      severity: Math.abs((dataSource.manual?.tds_salary || 0) - (dataSource.form26as?.tds_salary || 0)) > 10000 ? 'high' : 'low'
    },
  ].filter(d => d.difference > 0);

  const totalDiscrepancies = discrepancies.length;
  const highSeverity = discrepancies.filter(d => d.severity === 'high').length;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg p-6">
        <h2 className="text-3xl font-bold mb-2">Data Reconciliation</h2>
        <p className="text-sm opacity-90">
          Compare your manual entries with uploaded documents (Form 26AS, AIS)
        </p>
      </div>

      {/* Summary Card */}
      <div className={`rounded-lg p-6 border-2 ${
        totalDiscrepancies === 0 ? 'bg-green-50 border-green-500' : 
        highSeverity > 0 ? 'bg-red-50 border-red-500' : 
        'bg-yellow-50 border-yellow-500'
      }`}>
        <div className="flex items-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mr-4 ${
            totalDiscrepancies === 0 ? 'bg-green-100' : 
            highSeverity > 0 ? 'bg-red-100' : 
            'bg-yellow-100'
          }`}>
            {totalDiscrepancies === 0 ? (
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            )}
          </div>
          <div className="flex-1">
            <h3 className={`text-2xl font-bold ${
              totalDiscrepancies === 0 ? 'text-green-900' : 
              highSeverity > 0 ? 'text-red-900' : 
              'text-yellow-900'
            }`}>
              {totalDiscrepancies === 0 ? 'All Data Matched!' : `${totalDiscrepancies} Discrepancies Found`}
            </h3>
            <p className={`text-sm ${
              totalDiscrepancies === 0 ? 'text-green-700' : 
              highSeverity > 0 ? 'text-red-700' : 
              'text-yellow-700'
            }`}>
              {totalDiscrepancies === 0 
                ? 'Your manual entries match the uploaded documents'
                : highSeverity > 0
                ? `${highSeverity} critical issues require attention`
                : 'Minor differences detected - please review'}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="flex border-b border-gray-200">
          {['income', 'tds', 'deductions'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`flex-1 px-6 py-3 font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Discrepancies List */}
        <div className="p-6">
          {discrepancies.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Perfect Match!</h3>
              <p className="text-gray-600">
                All {activeTab} data matches between manual entry and uploaded documents.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {discrepancies.map((discrepancy, index) => (
                <div
                  key={index}
                  className={`border-2 rounded-lg p-4 ${getSeverityColor(discrepancy.severity)}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-1">{discrepancy.field}</h4>
                      <span className={`text-xs font-medium px-2 py-1 rounded ${
                        discrepancy.severity === 'high' ? 'bg-red-200 text-red-800' :
                        discrepancy.severity === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                        'bg-blue-200 text-blue-800'
                      }`}>
                        {discrepancy.severity.toUpperCase()} PRIORITY
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Difference</p>
                      <p className="text-xl font-bold text-red-600">
                        ₹{discrepancy.difference.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="bg-white border border-gray-300 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-1">Your Manual Entry</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ₹{discrepancy.manual_value.toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div className="bg-white border border-gray-300 rounded-lg p-4">
                      <p className="text-xs text-gray-500 mb-1">From Uploaded Documents</p>
                      <p className="text-2xl font-bold text-gray-900">
                        ₹{discrepancy.uploaded_value.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => onAcceptUploaded(discrepancy.field)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                    >
                      Use Uploaded Value
                    </button>
                    <button
                      onClick={() => onKeepManual(discrepancy.field)}
                      className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm font-medium"
                    >
                      Keep Manual Entry
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Info Section */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h5 className="font-semibold text-blue-900 mb-2">💡 How to Resolve Discrepancies</h5>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Compare values with your Form 16, Form 26AS, and AIS</li>
          <li>• Uploaded document values are usually more accurate</li>
          <li>• If you're sure about your manual entry, keep it and provide justification</li>
          <li>• Contact your employer or deductor if values don't match</li>
          <li>• You can file a correction later if needed</li>
        </ul>
      </div>
    </div>
  );
}

