package provider

import (
	"context"
	"errors"
)

// Mock implements Provider with proper Indian income tax calculation for AY 2025-26.
type Mock struct{}

func NewMock() *Mock { return &Mock{} }

// getNumber extracts int64 from interface{} handling both float64 and int64
func getNumber(data map[string]interface{}, key string) int64 {
	if v, ok := data[key]; ok {
		switch val := v.(type) {
		case float64:
			return int64(val)
		case int64:
			return val
		case int:
			return int64(val)
		}
	}
	return 0
}

// calculateTaxNewRegime calculates tax for new tax regime (AY 2025-26)
// Slabs: 0-3L: 0%, 3L-7L: 5%, 7L-10L: 10%, 10L-12L: 15%, 12L-15L: 20%, 15L+: 30%
func calculateTaxNewRegime(totalIncome int64) int64 {
	if totalIncome <= 300000 {
		return 0
	}
	var tax int64 = 0

	// 3L to 7L: 5%
	if totalIncome > 300000 {
		slab := totalIncome - 300000
		if slab > 400000 {
			slab = 400000 // Cap at 7L
		}
		tax += slab * 5 / 100
	}

	// 7L to 10L: 10%
	if totalIncome > 700000 {
		slab := totalIncome - 700000
		if slab > 300000 {
			slab = 300000 // Cap at 10L
		}
		tax += slab * 10 / 100
	}

	// 10L to 12L: 15%
	if totalIncome > 1000000 {
		slab := totalIncome - 1000000
		if slab > 200000 {
			slab = 200000 // Cap at 12L
		}
		tax += slab * 15 / 100
	}

	// 12L to 15L: 20%
	if totalIncome > 1200000 {
		slab := totalIncome - 1200000
		if slab > 300000 {
			slab = 300000 // Cap at 15L
		}
		tax += slab * 20 / 100
	}

	// Above 15L: 30%
	if totalIncome > 1500000 {
		slab := totalIncome - 1500000
		tax += slab * 30 / 100
	}

	return tax
}

// calculateTaxOldRegime calculates tax for old tax regime (AY 2025-26)
// Slabs: 0-2.5L: 0%, 2.5L-5L: 5%, 5L-10L: 20%, 10L+: 30%
func calculateTaxOldRegime(totalIncome int64) int64 {
	if totalIncome <= 250000 {
		return 0
	}
	var tax int64 = 0

	// 2.5L to 5L: 5%
	if totalIncome > 250000 {
		slab := totalIncome - 250000
		if slab > 250000 {
			slab = 250000 // Cap at 5L
		}
		tax += slab * 5 / 100
	}

	// 5L to 10L: 20%
	if totalIncome > 500000 {
		slab := totalIncome - 500000
		if slab > 500000 {
			slab = 500000 // Cap at 10L
		}
		tax += slab * 20 / 100
	}

	// Above 10L: 30%
	if totalIncome > 1000000 {
		slab := totalIncome - 1000000
		tax += slab * 30 / 100
	}

	return tax
}

// calculateSurcharge calculates surcharge based on total income
func calculateSurcharge(tax, totalIncome int64) int64 {
	if totalIncome <= 5000000 {
		return 0 // No surcharge up to 50L
	} else if totalIncome <= 10000000 {
		return tax * 10 / 100 // 10% surcharge for 50L-1Cr
	} else if totalIncome <= 20000000 {
		return tax * 15 / 100 // 15% surcharge for 1Cr-2Cr
	} else if totalIncome <= 50000000 {
		return tax * 25 / 100 // 25% surcharge for 2Cr-5Cr
	} else {
		return tax * 37 / 100 // 37% surcharge above 5Cr
	}
}

func (m *Mock) Calculate(ctx context.Context, payload FilingPayload) (CalcResult, *ITDJSON, error) {
	if payload.AssessmentYear == "" || payload.Form == "" || payload.Regime == "" {
		return CalcResult{}, nil, errors.New("missing AY/form/regime")
	}

	// Extract financial data from payload
	gti := getNumber(payload.Data, "grossTotalIncome")
	ded := getNumber(payload.Data, "deductions")
	taxesPaid := getNumber(payload.Data, "taxesPaid")
	
	// GST data (separate from income tax)
	gstOutput := getNumber(payload.Data, "gstOutput")
	gstInput := getNumber(payload.Data, "gstInput")
	gstPayable := gstOutput - gstInput
	if gstPayable < 0 {
		gstPayable = 0
	}

	// Validate deductions don't exceed income
	if ded > gti {
		ded = gti
	}

	// Calculate total taxable income
	totalIncome := gti - ded
	if totalIncome < 0 {
		totalIncome = 0
	}

	// Calculate tax based on regime
	var tax int64
	if payload.Regime == "new" {
		tax = calculateTaxNewRegime(totalIncome)
	} else {
		tax = calculateTaxOldRegime(totalIncome)
	}

	// Calculate surcharge
	surcharge := calculateSurcharge(tax, totalIncome)
	taxWithSurcharge := tax + surcharge

	// Calculate rebate under section 87A (applied before cess)
	var rebate87A int64 = 0
	if payload.Regime == "new" {
		// New regime: rebate up to ₹25,000 for income up to ₹7,00,000
		if totalIncome <= 700000 {
			if taxWithSurcharge > 25000 {
				rebate87A = 25000
			} else {
				rebate87A = taxWithSurcharge
			}
		}
	} else {
		// Old regime: rebate up to ₹12,500 for income up to ₹5,00,000
		if totalIncome <= 500000 {
			if taxWithSurcharge > 12500 {
				rebate87A = 12500
			} else {
				rebate87A = taxWithSurcharge
			}
		}
	}

	// Tax after rebate (rebate is applied to tax + surcharge, not cess)
	taxAfterRebate := taxWithSurcharge - rebate87A
	if taxAfterRebate < 0 {
		taxAfterRebate = 0
	}

	// Calculate cess (4% on tax + surcharge - rebate, i.e., on tax after rebate)
	cess := taxAfterRebate * 4 / 100

	// Calculate final tax payable (tax + surcharge - rebate + cess)
	taxPayable := taxAfterRebate + cess
	if taxPayable < 0 {
		taxPayable = 0
	}

	// Calculate balance payable (after deducting taxes already paid)
	balance := taxPayable - taxesPaid
	if balance < 0 {
		balance = 0
	}

	// Build warnings
	warnings := []string{"Mock provider used - not a final tax computation. Please verify with a tax professional."}
	if gti == 0 {
		warnings = append(warnings, "Gross Total Income is zero. Please verify your income entries.")
	}
	if totalIncome < 0 {
		warnings = append(warnings, "Deductions exceed income. Please verify your entries.")
	}

	result := CalcResult{
		GrossTotalIncome: gti,
		Deductions:       ded,
		TotalIncome:      totalIncome,
		TaxLiability:     taxPayable, // Total tax payable after rebate
		Cess:             cess,
		Surcharge:        surcharge,
		Rebate87A:        rebate87A,
		TaxesPaid:        taxesPaid,
		BalancePayable:     balance,
		Warnings:         warnings,
		ProviderRef:      "mock:calc:1",
		Extras: map[string]interface{}{
			"gstOutput":        gstOutput,
			"gstInput":         gstInput,
			"gstPayable":       gstPayable,
			"taxBeforeRebate":  taxWithSurcharge + (taxWithSurcharge * 4 / 100), // Tax + surcharge + cess before rebate
			"taxAfterRebate":   taxAfterRebate,
		},
	}

	itd := ITDJSON{
		"meta": map[string]interface{}{
			"ay":     payload.AssessmentYear,
			"form":   payload.Form,
			"regime": payload.Regime,
		},
		"summary": map[string]interface{}{
			"gti":            gti,
			"deductions":     ded,
			"totalIncome":    totalIncome,
			"tax":            tax,
			"surcharge":      surcharge,
			"cess":           cess,
			"rebate87A":      rebate87A,
			"taxPayable":     taxPayable,
			"taxesPaid":      taxesPaid,
			"balancePayable": balance,
			"gstOutput":      gstOutput,
			"gstInput":       gstInput,
			"gstPayable":     gstPayable,
		},
	}

	return result, &itd, nil
}


