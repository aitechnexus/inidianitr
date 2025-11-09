"use client";

import { useState } from "react";

interface FinancialData {
  grossTotalIncome: number;
  deductions: number;
  taxesPaid: number;
  gstOutput?: number;
  gstInput?: number;
}

interface FinancialFormsProps {
  initialData?: FinancialData;
  onSave: (data: FinancialData) => void;
  onDataChange?: (data: FinancialData) => void; // Callback for real-time data updates
}

export default function FinancialForms({ initialData, onSave, onDataChange }: FinancialFormsProps) {
  const [gti, setGti] = useState(initialData?.grossTotalIncome || 0);
  const [deductions, setDeductions] = useState(initialData?.deductions || 0);
  const [taxesPaid, setTaxesPaid] = useState(initialData?.taxesPaid || 0);
  const [gstOutput, setGstOutput] = useState(initialData?.gstOutput || 0);
  const [gstInput, setGstInput] = useState(initialData?.gstInput || 0);

  // Update parent when data changes
  const updateData = (newGti?: number, newDeductions?: number, newTaxesPaid?: number, newGstOutput?: number, newGstInput?: number) => {
    const currentData = {
      grossTotalIncome: newGti !== undefined ? newGti : gti,
      deductions: newDeductions !== undefined ? newDeductions : deductions,
      taxesPaid: newTaxesPaid !== undefined ? newTaxesPaid : taxesPaid,
      gstOutput: newGstOutput !== undefined ? newGstOutput : gstOutput,
      gstInput: newGstInput !== undefined ? newGstInput : gstInput,
    };
    if (onDataChange) {
      onDataChange(currentData);
    }
  };

  const handleGtiChange = (value: number) => {
    setGti(value);
    updateData(value);
  };

  const handleDeductionsChange = (value: number) => {
    setDeductions(value);
    updateData(undefined, value);
  };

  const handleTaxesPaidChange = (value: number) => {
    setTaxesPaid(value);
    updateData(undefined, undefined, value);
  };

  const handleGstOutputChange = (value: number) => {
    setGstOutput(value);
    updateData(undefined, undefined, undefined, value);
  };

  const handleGstInputChange = (value: number) => {
    setGstInput(value);
    updateData(undefined, undefined, undefined, undefined, value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      grossTotalIncome: gti,
      deductions,
      taxesPaid,
      gstOutput,
      gstInput,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Income Details</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Gross Total Income (₹)
            </label>
            <input
              type="number"
              value={gti}
              onChange={(e) => handleGtiChange(Number(e.target.value))}
              className="w-full border border-gray-300 rounded px-3 py-2"
              min="0"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Sum of salary, house property, business/profession, other sources
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Deductions (Chapter VI-A)</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Total Deductions (₹)
            </label>
            <input
              type="number"
              value={deductions}
              onChange={(e) => handleDeductionsChange(Number(e.target.value))}
              className="w-full border border-gray-300 rounded px-3 py-2"
              min="0"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              80C, 80D, 80G, 80E, etc. (if old regime)
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Taxes Paid</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Total Taxes Paid (₹)
            </label>
            <input
              type="number"
              value={taxesPaid}
              onChange={(e) => handleTaxesPaidChange(Number(e.target.value))}
              className="w-full border border-gray-300 rounded px-3 py-2"
              min="0"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              TDS + TCS + Advance Tax + Self-Assessment Tax
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">GST Details (Optional - for Business)</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              GST Output Tax (₹)
            </label>
            <input
              type="number"
              value={gstOutput}
              onChange={(e) => handleGstOutputChange(Number(e.target.value))}
              className="w-full border border-gray-300 rounded px-3 py-2"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">
              Total GST collected on sales/services
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">
              GST Input Tax Credit (₹)
            </label>
            <input
              type="number"
              value={gstInput}
              onChange={(e) => handleGstInputChange(Number(e.target.value))}
              className="w-full border border-gray-300 rounded px-3 py-2"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">
              Total GST paid on purchases/expenses (ITC)
            </p>
          </div>
          {gstOutput > 0 || gstInput > 0 ? (
            <div className="bg-blue-50 p-3 rounded">
              <p className="text-sm font-medium">
                GST Payable: ₹{(gstOutput - gstInput).toLocaleString()}
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Note: GST is separate from income tax and must be filed separately
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium"
      >
        Save & Continue
      </button>
    </form>
  );
}

