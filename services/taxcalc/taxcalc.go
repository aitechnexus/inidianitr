package taxcalc

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"strings"

	"indiaitfiling/internal/db"
	"indiaitfiling/services/taxcalc/provider"
)

// Handler wires the mock provider for now. Replace with DI/config later.
func Handler() http.Handler {
	m := http.NewServeMux()
	// Fallback to path prefix matching to stay compatible with older Go versions.
	m.HandleFunc("/taxcalc/", handleCalculate(provider.NewMock()))
	return m
}

type calculateResponse struct {
	ID        string                 `json:"id"`
	Summary   provider.CalcResult    `json:"summary"`
	ITDJSON   map[string]interface{} `json:"itdJson,omitempty"`
	Error     string                 `json:"error,omitempty"`
	Provider  string                 `json:"provider"`
	RequestID string                 `json:"requestId"`
}

func handleCalculate(p provider.Provider) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		reqID := newRequestID()
		var pay provider.FilingPayload
		if err := json.NewDecoder(r.Body).Decode(&pay); err != nil {
			w.WriteHeader(http.StatusBadRequest)
			_ = json.NewEncoder(w).Encode(calculateResponse{Error: "invalid payload", Provider: "mock", RequestID: reqID})
			return
		}
		res, itd, err := p.Calculate(r.Context(), pay)
		if err != nil {
			w.WriteHeader(http.StatusBadRequest)
			_ = json.NewEncoder(w).Encode(calculateResponse{Error: err.Error(), Provider: "mock", RequestID: reqID})
			return
		}
		var itdMap map[string]interface{}
		if itd != nil {
			itdMap = *itd
		}
		// Extract {id} from /taxcalc/{id}/calculate if present
		path := r.URL.Path
		id := ""
		if strings.HasPrefix(path, "/taxcalc/") && strings.HasSuffix(path, "/calculate") {
			mid := strings.TrimPrefix(path, "/taxcalc/")
			mid = strings.TrimSuffix(mid, "/calculate")
			id = strings.Trim(mid, "/")
		}

		// Save calculation result to filing if ID is provided
		if id != "" {
			userID, ok := r.Context().Value("userID").(string)
			if ok && userID != "" {
				// Build calc result JSON
				calcResultJSON, _ := json.Marshal(map[string]interface{}{
					"summary": res,
					"itdJson": itdMap,
					"provider": "mock",
					"requestId": reqID,
				})
				// Update filing with calculation result
				_, _ = db.DB.ExecContext(r.Context(),
					`UPDATE filings SET calc_result_json = $1, provider = $2, provider_ref = $3, updated_at = NOW() 
					 WHERE id = $4 AND user_id = $5`,
					calcResultJSON, "mock", reqID, id, userID,
				)
			}
		}

		_ = json.NewEncoder(w).Encode(calculateResponse{
			ID:        id,
			Summary:   res,
			ITDJSON:   itdMap,
			Provider:  "mock",
			RequestID: reqID,
		})
	}
}

func newRequestID() string {
	var b [16]byte
	_, _ = rand.Read(b[:])
	return hex.EncodeToString(b[:])
}


