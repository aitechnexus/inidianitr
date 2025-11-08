"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import EligibilityWizard from "@/components/EligibilityWizard";

export default function NewFiling() {
  const router = useRouter();
  const [showWizard, setShowWizard] = useState(true);

  const handleWizardComplete = async (form: string, regime: string) => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/filings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ay: "2025-26",
        form,
        regime,
        payload: {},
      }),
    });
    const data = await res.json();
    if (res.ok && data.id) {
      router.push(`/filings/${data.id}`);
    } else {
      alert("Failed to create filing");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Create New Filing</h1>
        {showWizard ? (
          <EligibilityWizard onComplete={handleWizardComplete} />
        ) : (
          <div className="bg-white p-6 rounded-lg shadow">
            <p>Loading...</p>
          </div>
        )}
      </div>
    </div>
  );
}

