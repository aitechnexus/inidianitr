"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import FinancialForms from "@/components/FinancialForms";

interface Filing {
  id: string;
  ay: string;
  form: string;
  regime: string;
  status: string;
  payload?: any;
  calcResult?: any;
}

export default function FilingDetail() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [filing, setFiling] = useState<Filing | null>(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [currentFormData, setCurrentFormData] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/filings/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setFiling(data);
        setCurrentFormData(data.payload || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id, router]);

  const handleSave = async (data: any) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/filings/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ payload: data }),
    });
    if (res.ok) {
      // Update local state with saved data
      setCurrentFormData(data);
      setFiling({ ...filing!, payload: data });
      alert("Saved!");
    } else {
      alert("Failed to save");
    }
  };

  const handleCalculate = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    
    // Use current form data if available, otherwise use saved payload
    const dataToCalculate = currentFormData || filing?.payload || {};
    
    // Validate that we have data
    if (!dataToCalculate.grossTotalIncome || dataToCalculate.grossTotalIncome === 0) {
      alert("Please enter financial data and save before calculating tax.");
      return;
    }
    
    setCalculating(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/taxcalc/${id}/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          assessmentYear: filing?.ay,
          form: filing?.form,
          regime: filing?.regime,
          data: dataToCalculate,
        }),
      });
      const calc = await res.json();
      setCalculating(false);
      if (res.ok) {
        setFiling({ ...filing!, calcResult: calc, payload: dataToCalculate });
        alert("Calculation complete!");
      } else {
        alert("Calculation failed: " + (calc.error || "Unknown error"));
      }
    } catch (error) {
      setCalculating(false);
      alert("Calculation failed: " + (error instanceof Error ? error.message : "Network error"));
    }
  };

  const handlePayment = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payments/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ filingId: id }),
    });
    const data = await res.json();
    if (res.ok && data.sessionUrl) {
      window.location.href = data.sessionUrl;
    } else {
      alert("Payment initiation failed");
    }
  };

  const handleExport = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/exports/${id}/json`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (res.ok && data.artifactId) {
      alert(`Export created! Artifact ID: ${data.artifactId}`);
    } else {
      alert("Export failed: " + (data.error || "unknown"));
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this filing? This action cannot be undone.")) {
      return;
    }
    const token = localStorage.getItem("token");
    if (!token) return;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/filings/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      alert("Filing deleted successfully!");
      router.push("/dashboard");
    } else {
      alert("Failed to delete filing");
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (!filing) return <div className="p-6">Filing not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">
              {filing.form} - AY {filing.ay}
            </h1>
            <p className="text-gray-600">
              Regime: {filing.regime} | Status: {filing.status}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Delete
            </button>
            <button
              onClick={() => router.push("/dashboard")}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
            >
              ← Back
            </button>
          </div>
        </div>

        <FinancialForms
          initialData={filing.payload}
          onSave={handleSave}
          onDataChange={setCurrentFormData}
        />

        <div className="mt-6 space-y-4">
          <button
            onClick={handleCalculate}
            disabled={calculating}
            className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-medium disabled:bg-gray-300"
          >
            {calculating ? "Calculating..." : "Calculate Tax"}
          </button>

          {filing.calcResult && (
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-bold mb-4">Tax Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Gross Total Income:</span>
                  <span className="font-medium">
                    ₹{filing.calcResult.summary?.grossTotalIncome?.toLocaleString() || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Deductions:</span>
                  <span className="font-medium">
                    ₹{filing.calcResult.summary?.deductions?.toLocaleString() || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Total Income:</span>
                  <span className="font-medium">
                    ₹{filing.calcResult.summary?.totalIncome?.toLocaleString() || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Base Tax (on taxable income):</span>
                  <span className="font-medium">
                    ₹{filing.calcResult.summary?.extras?.baseTax?.toLocaleString() || 0}
                  </span>
                </div>
                <div className="flex justify-between text-blue-600 font-semibold">
                  <span>Tax + Surcharge + Cess (before rebate):</span>
                  <span className="font-medium">
                    ₹{filing.calcResult.summary?.extras?.taxBeforeRebate?.toLocaleString() || 
                      ((filing.calcResult.summary?.taxLiability || 0) + (filing.calcResult.summary?.rebate87A || 0) + (filing.calcResult.summary?.cess || 0))}
                  </span>
                </div>
                {filing.calcResult.summary?.surcharge > 0 && (
                  <div className="flex justify-between">
                    <span>Surcharge:</span>
                    <span className="font-medium">
                      ₹{filing.calcResult.summary?.surcharge?.toLocaleString() || 0}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Cess (4%):</span>
                  <span className="font-medium">
                    ₹{filing.calcResult.summary?.cess?.toLocaleString() || 0}
                  </span>
                </div>
                {filing.calcResult.summary?.rebate87A > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Rebate u/s 87A:</span>
                    <span className="font-medium">
                      -₹{filing.calcResult.summary?.rebate87A?.toLocaleString() || 0}
                    </span>
                  </div>
                )}
                <div className="flex justify-between font-bold pt-2 border-t">
                  <span>Tax Liability:</span>
                  <span className="text-lg">
                    ₹{filing.calcResult.summary?.taxLiability?.toLocaleString() || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes Paid:</span>
                  <span className="font-medium">
                    ₹{filing.calcResult.summary?.taxesPaid?.toLocaleString() || 0}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t-2">
                  <span>Balance Payable:</span>
                  <span className={filing.calcResult.summary?.balancePayable > 0 ? "text-red-600" : "text-green-600"}>
                    ₹{filing.calcResult.summary?.balancePayable?.toLocaleString() || 0}
                  </span>
                </div>
                {filing.calcResult.summary?.extras?.gstPayable > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="font-semibold mb-2">GST Summary (Separate from Income Tax)</h4>
                    <div className="flex justify-between">
                      <span>GST Output:</span>
                      <span>₹{filing.calcResult.summary?.extras?.gstOutput?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>GST Input (ITC):</span>
                      <span>₹{filing.calcResult.summary?.extras?.gstInput?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex justify-between font-bold pt-2 border-t">
                      <span>GST Payable:</span>
                      <span className="text-orange-600">
                        ₹{filing.calcResult.summary?.extras?.gstPayable?.toLocaleString() || 0}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Note: GST must be filed separately on GST portal
                    </p>
                  </div>
                )}
                {filing.calcResult.summary?.warnings && filing.calcResult.summary.warnings.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="font-semibold mb-2 text-yellow-600">Warnings</h4>
                    <ul className="list-disc list-inside text-xs text-gray-600">
                      {filing.calcResult.summary.warnings.map((w: string, i: number) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}

          {filing.status === "draft" && filing.calcResult && (
            <button
              onClick={handlePayment}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium"
            >
              Pay ₹999 to Export JSON
            </button>
          )}

          {filing.status === "ready_for_export" && (
            <button
              onClick={handleExport}
              className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 font-medium"
            >
              Generate ITD JSON
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

