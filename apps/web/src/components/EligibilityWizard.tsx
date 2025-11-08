"use client";

import { useState } from "react";

interface WizardProps {
  onComplete: (form: string, regime: string) => void;
}

export default function EligibilityWizard({ onComplete }: WizardProps) {
  const [step, setStep] = useState(1);
  const [hasBusinessIncome, setHasBusinessIncome] = useState<boolean | null>(null);
  const [isPresumptive, setIsPresumptive] = useState<boolean | null>(null);
  const [hasCapitalGains, setHasCapitalGains] = useState<boolean | null>(null);
  const [hasMultipleHP, setHasMultipleHP] = useState<boolean | null>(null);
  const [regime, setRegime] = useState<string>("new");

  const determineForm = () => {
    if (hasBusinessIncome) {
      if (isPresumptive) return "ITR4";
      return "ITR3";
    }
    if (hasCapitalGains || hasMultipleHP) return "ITR2";
    return "ITR1";
  };

  const handleNext = () => {
    if (step === 1 && hasBusinessIncome !== null) {
      if (hasBusinessIncome) {
        setStep(2);
      } else {
        setStep(3);
      }
    } else if (step === 2 && isPresumptive !== null) {
      setStep(4);
    } else if (step === 3 && hasCapitalGains !== null && hasMultipleHP !== null) {
      setStep(4);
    } else if (step === 4) {
      const form = determineForm();
      onComplete(form, regime);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Eligibility Wizard</h2>
      <p className="text-gray-600 mb-6">Answer a few questions to determine your ITR form.</p>

      {step === 1 && (
        <div>
          <p className="font-medium mb-3">Do you have business or professional income?</p>
          <div className="space-y-2">
            <button
              onClick={() => setHasBusinessIncome(true)}
              className={`w-full p-3 border rounded ${
                hasBusinessIncome === true ? "bg-blue-100 border-blue-600" : "border-gray-300"
              }`}
            >
              Yes
            </button>
            <button
              onClick={() => setHasBusinessIncome(false)}
              className={`w-full p-3 border rounded ${
                hasBusinessIncome === false ? "bg-blue-100 border-blue-600" : "border-gray-300"
              }`}
            >
              No
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <p className="font-medium mb-3">
            Is your business eligible for presumptive taxation (44AD/44ADA/44AE)?
          </p>
          <div className="space-y-2">
            <button
              onClick={() => setIsPresumptive(true)}
              className={`w-full p-3 border rounded ${
                isPresumptive === true ? "bg-blue-100 border-blue-600" : "border-gray-300"
              }`}
            >
              Yes (ITR-4)
            </button>
            <button
              onClick={() => setIsPresumptive(false)}
              className={`w-full p-3 border rounded ${
                isPresumptive === false ? "bg-blue-100 border-blue-600" : "border-gray-300"
              }`}
            >
              No (ITR-3 with books)
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <p className="font-medium mb-3">Do you have capital gains or multiple house properties?</p>
          <div className="space-y-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={hasCapitalGains || false}
                onChange={(e) => setHasCapitalGains(e.target.checked)}
              />
              <span>Capital gains (equity, property, etc.)</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={hasMultipleHP || false}
                onChange={(e) => setHasMultipleHP(e.target.checked)}
              />
              <span>Multiple house properties</span>
            </label>
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <p className="font-medium mb-3">Choose tax regime:</p>
          <div className="space-y-2">
            <button
              onClick={() => setRegime("new")}
              className={`w-full p-3 border rounded ${
                regime === "new" ? "bg-blue-100 border-blue-600" : "border-gray-300"
              }`}
            >
              New Regime (115BAC)
            </button>
            <button
              onClick={() => setRegime("old")}
              className={`w-full p-3 border rounded ${
                regime === "old" ? "bg-blue-100 border-blue-600" : "border-gray-300"
              }`}
            >
              Old Regime
            </button>
          </div>
          <div className="mt-4 p-4 bg-blue-50 rounded">
            <p className="font-medium">Recommended Form: {determineForm()}</p>
            <p className="text-sm text-gray-600 mt-1">Regime: {regime}</p>
          </div>
        </div>
      )}

      <div className="mt-6 flex justify-between">
        {step > 1 && (
          <button
            onClick={() => setStep(step - 1)}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
          >
            Back
          </button>
        )}
        <button
          onClick={handleNext}
          disabled={
            (step === 1 && hasBusinessIncome === null) ||
            (step === 2 && isPresumptive === null) ||
            (step === 3 && (hasCapitalGains === null || hasMultipleHP === null))
          }
          className="ml-auto px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300"
        >
          {step === 4 ? "Confirm" : "Next"}
        </button>
      </div>
    </div>
  );
}

