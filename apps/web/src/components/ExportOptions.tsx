'use client';

import { useState } from 'react';

interface ExportOptionsProps {
  filingId: string;
  filingData: any;
  onExport: (format: 'json' | 'pdf' | 'xml') => void;
}

export default function ExportOptions({
  filingId,
  filingData,
  onExport
}: ExportOptionsProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  const handleExport = async (format: 'json' | 'pdf' | 'xml') => {
    setIsExporting(true);
    setExportStatus({ type: null, message: '' });

    try {
      // Call export API
      const response = await fetch(`/api/exports/${filingId}/${format}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ITR_${filingId}_${format.toUpperCase()}.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setExportStatus({
        type: 'success',
        message: `${format.toUpperCase()} file downloaded successfully!`
      });

      onExport(format);
    } catch (error) {
      setExportStatus({
        type: 'error',
        message: `Failed to export ${format.toUpperCase()} file. Please try again.`
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-purple-900 mb-2">
          📥 Export Your Tax Return
        </h3>
        <p className="text-purple-800 text-sm">
          Download your tax return in different formats for filing on the Income Tax portal or for your records.
        </p>
      </div>

      {/* Export Status */}
      {exportStatus.type && (
        <div className={`rounded-lg p-4 ${
          exportStatus.type === 'success'
            ? 'bg-green-50 border border-green-200'
            : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex items-center">
            {exportStatus.type === 'success' ? (
              <svg className="w-6 h-6 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            <p className={`text-sm font-medium ${
              exportStatus.type === 'success' ? 'text-green-800' : 'text-red-800'
            }`}>
              {exportStatus.message}
            </p>
          </div>
        </div>
      )}

      {/* Export Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* JSON Export */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-blue-500 transition-all">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">ITD JSON</h4>
            <p className="text-sm text-gray-600 mb-4">
              Official JSON format for uploading to Income Tax e-Filing portal
            </p>
            <button
              onClick={() => handleExport('json')}
              disabled={isExporting}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors"
            >
              {isExporting ? 'Exporting...' : 'Download JSON'}
            </button>
            <div className="mt-4 space-y-1">
              <span className="inline-block text-xs bg-green-100 text-green-700 px-2 py-1 rounded">✓ ITD Compliant</span>
              <span className="inline-block text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded ml-1">✓ Validated</span>
            </div>
          </div>
        </div>

        {/* PDF Export */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-red-500 transition-all">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">PDF Report</h4>
            <p className="text-sm text-gray-600 mb-4">
              Printable summary with tax computation and all details
            </p>
            <button
              onClick={() => handleExport('pdf')}
              disabled={isExporting}
              className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors"
            >
              {isExporting ? 'Exporting...' : 'Download PDF'}
            </button>
            <div className="mt-4 space-y-1">
              <span className="inline-block text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">✓ Printable</span>
              <span className="inline-block text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded ml-1">✓ Records</span>
            </div>
          </div>
        </div>

        {/* XML Export */}
        <div className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-green-500 transition-all">
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
              </svg>
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">XML Format</h4>
            <p className="text-sm text-gray-600 mb-4">
              XML format for integration with accounting software
            </p>
            <button
              onClick={() => handleExport('xml')}
              disabled={isExporting}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium transition-colors"
            >
              {isExporting ? 'Exporting...' : 'Download XML'}
            </button>
            <div className="mt-4 space-y-1">
              <span className="inline-block text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">✓ Structured</span>
              <span className="inline-block text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded ml-1">✓ Integration</span>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">📋 How to Use Exported Files</h4>

        <div className="space-y-4">
          <div className="flex items-start">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
              <span className="text-blue-600 font-bold">1</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">Upload JSON to Income Tax Portal</p>
              <p className="text-sm text-gray-600 mt-1">
                Go to <a href="https://www.incometax.gov.in/iec/foportal" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">incometax.gov.in</a> → File ITR → Upload JSON → Submit
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
              <span className="text-blue-600 font-bold">2</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">Verify the Return</p>
              <p className="text-sm text-gray-600 mt-1">
                After filing, verify using Aadhaar OTP, EVC, or Net Banking within 120 days
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
              <span className="text-blue-600 font-bold">3</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">Keep PDF for Records</p>
              <p className="text-sm text-gray-600 mt-1">
                Save the PDF file for your records and future reference
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Important Notes */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h5 className="font-semibold text-yellow-900 mb-2">⚠️ Important Notes</h5>
        <ul className="text-sm text-yellow-800 space-y-1">
          <li>• Ensure all information is correct before exporting</li>
          <li>• The JSON file is ready to upload on the Income Tax portal</li>
          <li>• Do not modify the JSON file after export</li>
          <li>• File your return before the due date to avoid penalties</li>
          <li>• Keep backup copies of all exported files</li>
        </ul>
      </div>

      {/* Quick Links */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h5 className="font-semibold text-blue-900 mb-3">🔗 Quick Links</h5>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <a
            href="https://www.incometax.gov.in/iec/foportal"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-700 hover:text-blue-900 hover:underline"
          >
            → Income Tax e-Filing Portal
          </a>
          <a
            href="https://eportal.incometax.gov.in/iec/foservices/#/login"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-700 hover:text-blue-900 hover:underline"
          >
            → e-Verify Your Return
          </a>
          <a
            href="https://www.incometax.gov.in/iec/foportal/help/how-to-file-itr"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-700 hover:text-blue-900 hover:underline"
          >
            → How to File ITR
          </a>
          <a
            href="https://www.incometax.gov.in/iec/foportal/help/json-schema"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-700 hover:text-blue-900 hover:underline"
          >
            → JSON Schema Details
          </a>
        </div>
      </div>
    </div>
  );
}

