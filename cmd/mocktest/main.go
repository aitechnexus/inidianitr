package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http/httptest"

	"indiaitfiling/services/taxcalc"
	"indiaitfiling/services/taxcalc/provider"
)

func main() {
	// Construct a realistic mock filing payload
	payload := provider.FilingPayload{
		AssessmentYear: "2025-26",
		Form:           "ITR4",
		Regime:         "new",
		Data: map[string]interface{}{
			"grossTotalIncome": float64(950000),
			"deductions":       float64(150000),
			"taxesPaid":        float64(50000),
		},
	}
	body, _ := json.Marshal(payload)

	// Use the HTTP handler to simulate end-to-end call
	h := taxcalc.Handler()
	req := httptest.NewRequest("POST", "/taxcalc/demo123/calculate", bytes.NewReader(body))
	w := httptest.NewRecorder()
	h.ServeHTTP(w, req)

	fmt.Println("HTTP", w.Code)
	fmt.Println(string(w.Body.Bytes()))
}


