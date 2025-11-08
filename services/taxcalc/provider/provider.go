package provider

import "context"

// FilingPayload represents normalized financial inputs collected from the UI.
// It intentionally stays generic so it can be mapped to different provider APIs.
type FilingPayload struct {
	AssessmentYear string                 `json:"assessmentYear"`
	Form           string                 `json:"form"`   // ITR1|ITR2|ITR3|ITR4
	Regime         string                 `json:"regime"` // old|new
	Data           map[string]interface{} `json:"data"`   // heads of income, deductions, taxes paid, etc.
}

// CalcResult is a simplified calculation summary suitable for the UI.
type CalcResult struct {
	GrossTotalIncome int64                  `json:"grossTotalIncome"`
	Deductions       int64                  `json:"deductions"`
	TotalIncome      int64                  `json:"totalIncome"`
	TaxLiability     int64                  `json:"taxLiability"`
	Cess             int64                  `json:"cess"`
	Surcharge        int64                  `json:"surcharge"`
	Rebate87A        int64                  `json:"rebate87A"`
	Interest234ABC   int64                  `json:"interest234abc"`
	TaxesPaid        int64                  `json:"taxesPaid"`
	BalancePayable   int64                  `json:"balancePayable"`
	Warnings         []string               `json:"warnings,omitempty"`
	ProviderRef      string                 `json:"providerRef,omitempty"`
	Extras           map[string]interface{} `json:"extras,omitempty"`
}

// ITDJSON is a placeholder for the exported ITR JSON aligned to AY 2025-26.
// The concrete structure will be mapped in a dedicated package when the provider is integrated.
type ITDJSON map[string]interface{}

// Provider defines the interface to any India tax calculation provider.
// Implementations: mock, clear, quicko.
type Provider interface {
	Calculate(ctx context.Context, payload FilingPayload) (CalcResult, *ITDJSON, error)
}


