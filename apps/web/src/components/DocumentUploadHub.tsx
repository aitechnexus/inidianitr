"use client";

import React, { useState } from 'react';

interface UploadedDocument {
  type: 'form16' | 'form26as' | 'ais' | 'form16a' | 'books';
  file: File;
  status: 'uploading' | 'parsing' | 'success' | 'error';
  extractedData?: any;
  error?: string;
}

interface DocumentUploadHubProps {
  filingId: string;
  onDataExtracted: (type: string, data: any) => void;
}

export default function DocumentUploadHub({ filingId, onDataExtracted }: DocumentUploadHubProps) {
  const [uploads, setUploads] = useState<UploadedDocument[]>([]);
  const [activeTab, setActiveTab] = useState<'salary' | 'tds' | 'business' | 'info'>('salary');

  const handleFileUpload = async (type: 'form16' | 'form26as' | 'ais' | 'form16a' | 'books', file: File) => {
    const upload: UploadedDocument = {
      type,
      file,
      status: 'uploading',
    };

    setUploads(prev => [...prev, upload]);

    try {
      // Upload file
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/uploads/${type}/${filingId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();

      // Update status to success
      setUploads(prev => prev.map(u =>
        u.file === file
          ? { ...u, status: 'success', extractedData: data.data }
          : u
      ));

      // Notify parent
      onDataExtracted(type, data.data);

    } catch (error) {
      setUploads(prev => prev.map(u =>
        u.file === file
          ? { ...u, status: 'error', error: (error as Error).message }
          : u
      ));
    }
  };

  const handleImport = async (type: string) => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      let endpoint = '';
      switch (type) {
        case 'form16':
          endpoint = `/imports/income/${filingId}/from-form16`;
          break;
        case 'form26as':
          endpoint = `/imports/taxpayments/${filingId}/from-26as`;
          break;
        case 'ais':
          endpoint = `/imports/income/${filingId}/from-ais`;
          break;
        case 'books':
          endpoint = `/imports/business/${filingId}/from-books`;
          break;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Import failed');

      alert(`Data imported from ${type} successfully!`);
    } catch (error) {
      alert(`Failed to import data: ${(error as Error).message}`);
    }
  };

  const DocumentCard = ({ 
    type, 
    title, 
    description, 
    acceptedFormats, 
    icon 
  }: { 
    type: 'form16' | 'form26as' | 'ais' | 'form16a' | 'books';
    title: string; 
    description: string; 
    acceptedFormats: string; 
    icon: React.ReactNode;
  }) => {
    const upload = uploads.find(u => u.type === type);

    return (
      <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
              {icon}
            </div>
            <div>
              <h3 className="font-semibold text-lg">{title}</h3>
              <p className="text-sm text-gray-600">{description}</p>
            </div>
          </div>
          {upload?.status === 'success' && (
            <span className="text-green-600 text-2xl">✓</span>
          )}
        </div>

        {!upload && (
          <div>
            <label className="block">
              <input
                type="file"
                accept={acceptedFormats}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(type, file);
                }}
                className="hidden"
                id={`upload-${type}`}
              />
              <div
                className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                onClick={() => document.getElementById(`upload-${type}`)?.click()}
              >
                <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-sm text-gray-600 mb-1">Click to upload or drag and drop</p>
                <p className="text-xs text-gray-500">{acceptedFormats}</p>
              </div>
            </label>
          </div>
        )}

        {upload?.status === 'uploading' && (
          <div className="text-center py-6">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-3"></div>
            <p className="text-sm text-gray-600">Uploading...</p>
          </div>
        )}

        {upload?.status === 'parsing' && (
          <div className="text-center py-6">
            <div className="animate-pulse text-4xl mb-3">📄</div>
            <p className="text-sm text-gray-600">Parsing document...</p>
          </div>
        )}

        {upload?.status === 'success' && (
          <div className="space-y-3">
            <div className="bg-green-50 border border-green-200 rounded p-3">
              <p className="text-sm text-green-800 font-medium mb-1">
                ✓ Parsed successfully
              </p>
              <p className="text-xs text-green-700">
                File: {upload.file.name}
              </p>
            </div>
            
            {upload.extractedData && (
              <div className="bg-gray-50 rounded p-3 text-sm">
                <p className="font-medium mb-2">Extracted Data Preview:</p>
                <pre className="text-xs overflow-auto max-h-32">
                  {JSON.stringify(upload.extractedData, null, 2)}
                </pre>
              </div>
            )}

            <button
              onClick={() => handleImport(type)}
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Import to Income Details
            </button>

            <button
              onClick={() => setUploads(prev => prev.filter(u => u !== upload))}
              className="w-full border border-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Upload Different File
            </button>
          </div>
        )}

        {upload?.status === 'error' && (
          <div className="space-y-3">
            <div className="bg-red-50 border border-red-200 rounded p-3">
              <p className="text-sm text-red-800 font-medium mb-1">
                ✗ Upload failed
              </p>
              <p className="text-xs text-red-700">
                {upload.error || 'Unknown error occurred'}
              </p>
            </div>
            <button
              onClick={() => setUploads(prev => prev.filter(u => u !== upload))}
              className="w-full bg-red-600 text-white py-2 rounded-lg font-medium hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Upload Documents</h1>
        <p className="text-gray-600">
          Upload your tax documents and we'll automatically extract and populate your data.
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <div className="flex space-x-8">
          {[
            { id: 'salary', label: 'Salary Income' },
            { id: 'tds', label: 'TDS & Tax Payments' },
            { id: 'business', label: 'Business Income' },
            { id: 'info', label: 'Comprehensive Info' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-4 px-2 font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="space-y-6">
        {activeTab === 'salary' && (
          <div>
            <DocumentCard
              type="form16"
              title="Form 16"
              description="Upload your Form 16 from your employer"
              acceptedFormats=".pdf"
              icon={
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6.414A2 2 0 0016.414 5L14 2.586A2 2 0 0012.586 2H9z" />
                  <path d="M3 8a2 2 0 012-2v10h8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                </svg>
              }
            />
          </div>
        )}

        {activeTab === 'tds' && (
          <div className="space-y-6">
            <DocumentCard
              type="form26as"
              title="Form 26AS"
              description="Upload Form 26AS showing all TDS deducted"
              acceptedFormats=".pdf, .json"
              icon={
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                </svg>
              }
            />

            <DocumentCard
              type="form16a"
              title="Form 16A"
              description="Upload Form 16A for TDS on non-salary income"
              acceptedFormats=".pdf"
              icon={
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                </svg>
              }
            />
          </div>
        )}

        {activeTab === 'business' && (
          <div>
            <DocumentCard
              type="books"
              title="Books of Accounts"
              description="Upload sales, purchase, and expense registers"
              acceptedFormats=".xlsx, .csv"
              icon={
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              }
            />
          </div>
        )}

        {activeTab === 'info' && (
          <div>
            <DocumentCard
              type="ais"
              title="AIS (Annual Information Statement)"
              description="Upload AIS for comprehensive income reporting"
              acceptedFormats=".pdf, .json"
              icon={
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                </svg>
              }
            />
          </div>
        )}
      </div>

      {/* Help Section */}
      <div className="mt-12 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-2">Need help finding these documents?</h3>
        <ul className="space-y-2 text-sm text-blue-800">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span><strong>Form 16:</strong> Request from your employer's HR/Accounts department</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span><strong>Form 26AS:</strong> Download from the Income Tax portal under "Tax Credit" section</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span><strong>AIS:</strong> Download from the Income Tax portal under "Services" → "Annual Information Statement"</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span><strong>Books of Accounts:</strong> Export from your accounting software (Tally, Zoho Books, etc.)</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

