"use client";

import React from 'react';

interface FilingModeSelectorProps {
  onSelect: (mode: 'questionnaire' | 'upload' | 'hybrid') => void;
}

export default function FilingModeSelector({ onSelect }: FilingModeSelectorProps) {
  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <h1 className="text-4xl font-bold text-center mb-4">Choose Your Filing Mode</h1>
      <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">
        Select the method that best suits your needs. You can switch modes anytime during the filing process.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Mode A: Questionnaire */}
        <div 
          className="border-2 border-gray-200 rounded-xl p-8 cursor-pointer hover:border-blue-500 hover:shadow-lg transition-all"
          onClick={() => onSelect('questionnaire')}
        >
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold mb-3">Questionnaire Mode</h3>
          <p className="text-gray-600 mb-6">
            Answer guided questions step-by-step. Perfect for first-time filers or those who prefer a structured approach.
          </p>
          <ul className="space-y-2 mb-6">
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span className="text-sm">Step-by-step guidance</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span className="text-sm">No documents needed</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span className="text-sm">Comprehensive questions</span>
            </li>
          </ul>
          <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
            Start Questionnaire
          </button>
        </div>

        {/* Mode B: Upload */}
        <div 
          className="border-2 border-gray-200 rounded-xl p-8 cursor-pointer hover:border-green-500 hover:shadow-lg transition-all"
          onClick={() => onSelect('upload')}
        >
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold mb-3">Upload Mode</h3>
          <p className="text-gray-600 mb-6">
            Upload Form 16, 26AS, AIS, or Books of Accounts. We'll auto-populate everything for you.
          </p>
          <ul className="space-y-2 mb-6">
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span className="text-sm">Auto-fill from documents</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span className="text-sm">Fastest method</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span className="text-sm">High accuracy</span>
            </li>
          </ul>
          <button className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors">
            Start Uploading
          </button>
        </div>

        {/* Mode C: Hybrid */}
        <div 
          className="border-2 border-gray-200 rounded-xl p-8 cursor-pointer hover:border-purple-500 hover:shadow-lg transition-all"
          onClick={() => onSelect('hybrid')}
        >
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-6">
            <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold mb-3">Hybrid Mode</h3>
          <p className="text-gray-600 mb-6">
            Upload documents and manually fill remaining fields. Best flexibility and control.
          </p>
          <ul className="space-y-2 mb-6">
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span className="text-sm">Upload + manual entry</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span className="text-sm">Smart suggestions</span>
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              <span className="text-sm">Data reconciliation</span>
            </li>
          </ul>
          <button className="w-full bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors">
            Start Hybrid
          </button>
        </div>
      </div>

      <div className="mt-12 text-center">
        <p className="text-sm text-gray-500">
          💡 Not sure which mode to choose? Start with <strong>Questionnaire Mode</strong> for guided assistance.
        </p>
      </div>
    </div>
  );
}

