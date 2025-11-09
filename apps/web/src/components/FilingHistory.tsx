'use client';

import { useState } from 'react';

interface Filing {
  id: string;
  assessment_year: string;
  itr_form: string;
  regime: 'new' | 'old';
  status: 'draft' | 'calculated' | 'exported' | 'filed' | 'verified';
  gross_income: number;
  tax_liability: number;
  balance: number;
  created_at: string;
  updated_at: string;
  filed_date?: string;
  acknowledgement_number?: string;
}

interface FilingHistoryProps {
  filings: Filing[];
  onViewFiling: (filingId: string) => void;
  onEditFiling: (filingId: string) => void;
  onDeleteFiling: (filingId: string) => void;
}

export default function FilingHistory({
  filings,
  onViewFiling,
  onEditFiling,
  onDeleteFiling
}: FilingHistoryProps) {
  const [sortBy, setSortBy] = useState<'date' | 'year'>('year');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-700';
      case 'calculated':
        return 'bg-blue-100 text-blue-700';
      case 'exported':
        return 'bg-purple-100 text-purple-700';
      case 'filed':
        return 'bg-orange-100 text-orange-700';
      case 'verified':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft':
        return '📝';
      case 'calculated':
        return '🧮';
      case 'exported':
        return '📥';
      case 'filed':
        return '📤';
      case 'verified':
        return '✅';
      default:
        return '📋';
    }
  };

  const filteredFilings = filings
    .filter(filing => filterStatus === 'all' || filing.status === filterStatus)
    .sort((a, b) => {
      if (sortBy === 'year') {
        return b.assessment_year.localeCompare(a.assessment_year);
      }
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg p-6">
        <h2 className="text-3xl font-bold mb-2">Filing History</h2>
        <p className="text-sm opacity-90">
          View and manage all your tax returns
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-4">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'year')}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="year">Assessment Year</option>
                <option value="date">Last Updated</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-gray-600 mb-1">Filter Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="calculated">Calculated</option>
                <option value="exported">Exported</option>
                <option value="filed">Filed</option>
                <option value="verified">Verified</option>
              </select>
            </div>
          </div>

          <div className="text-sm text-gray-600">
            {filteredFilings.length} filing{filteredFilings.length !== 1 ? 's' : ''} found
          </div>
        </div>
      </div>

      {/* Filings List */}
      {filteredFilings.length === 0 ? (
        <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Filings Found</h3>
          <p className="text-gray-600 mb-4">
            {filterStatus !== 'all' 
              ? `No filings with status "${filterStatus}"`
              : "You haven't created any tax returns yet"}
          </p>
          <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Start New Filing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredFilings.map((filing) => (
            <div
              key={filing.id}
              className="bg-white border border-gray-200 rounded-lg hover:shadow-lg transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-start justify-between">
                  {/* Filing Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-xl font-bold text-gray-900">
                        AY {filing.assessment_year}
                      </h3>
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(filing.status)}`}>
                        {getStatusIcon(filing.status)} {filing.status.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-600">
                        {filing.itr_form} • {filing.regime === 'new' ? 'New Regime' : 'Old Regime'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-gray-500">Gross Income</p>
                        <p className="font-semibold text-gray-900">
                          ₹{filing.gross_income.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Tax Liability</p>
                        <p className="font-semibold text-gray-900">
                          ₹{filing.tax_liability.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Balance</p>
                        <p className={`font-semibold ${filing.balance < 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {filing.balance < 0 ? '↓' : '↑'} ₹{Math.abs(filing.balance).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Last Updated</p>
                        <p className="font-semibold text-gray-900">
                          {new Date(filing.updated_at).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>

                    {filing.acknowledgement_number && (
                      <div className="bg-blue-50 border border-blue-200 rounded px-3 py-2 inline-block">
                        <span className="text-xs text-blue-700 font-medium">
                          Acknowledgement: {filing.acknowledgement_number}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 ml-4">
                    <button
                      onClick={() => onViewFiling(filing.id)}
                      className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                    >
                      View
                    </button>
                    {filing.status === 'draft' && (
                      <button
                        onClick={() => onEditFiling(filing.id)}
                        className="px-4 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                      >
                        Edit
                      </button>
                    )}
                    {filing.status === 'draft' && (
                      <button
                        onClick={() => onDeleteFiling(filing.id)}
                        className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Timeline */}
              {filing.status !== 'draft' && (
                <div className="border-t border-gray-200 bg-gray-50 px-6 py-3">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-500">Progress:</span>
                    <div className="flex items-center gap-1">
                      <span className="text-green-600">✓ Draft</span>
                      <span className="text-gray-400">→</span>
                      <span className={filing.status !== 'draft' ? 'text-green-600' : 'text-gray-400'}>
                        {filing.status !== 'draft' ? '✓' : '○'} Calculated
                      </span>
                      {filing.status !== 'draft' && filing.status !== 'calculated' && (
                        <>
                          <span className="text-gray-400">→</span>
                          <span className={filing.status === 'exported' || filing.status === 'filed' || filing.status === 'verified' ? 'text-green-600' : 'text-gray-400'}>
                            {filing.status === 'exported' || filing.status === 'filed' || filing.status === 'verified' ? '✓' : '○'} Exported
                          </span>
                        </>
                      )}
                      {(filing.status === 'filed' || filing.status === 'verified') && (
                        <>
                          <span className="text-gray-400">→</span>
                          <span className="text-green-600">✓ Filed</span>
                        </>
                      )}
                      {filing.status === 'verified' && (
                        <>
                          <span className="text-gray-400">→</span>
                          <span className="text-green-600">✓ Verified</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

