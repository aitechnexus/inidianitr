package filings

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strings"

	"indiaitfiling/internal/db"
)

type filing struct {
	ID             string                 `json:"id"`
	UserID         string                 `json:"userId"`
	EntityID       *string                `json:"entityId,omitempty"`
	AY             string                 `json:"ay"`
	Form           string                 `json:"form"`
	Regime         string                 `json:"regime"`
	Status         string                 `json:"status"`
	Payload        map[string]interface{} `json:"payload,omitempty"`
	CalcResult     map[string]interface{} `json:"calcResult,omitempty"`
	Provider       *string                `json:"provider,omitempty"`
	ProviderRef    *string                `json:"providerRef,omitempty"`
	CreatedAt      string                 `json:"createdAt"`
	UpdatedAt      string                 `json:"updatedAt"`
}

type createRequest struct {
	AY      string                 `json:"ay"`
	Form    string                 `json:"form"`
	Regime  string                 `json:"regime"`
	Payload map[string]interface{} `json:"payload,omitempty"`
}

type updateRequest struct {
	Form    *string                `json:"form,omitempty"`
	Regime  *string                `json:"regime,omitempty"`
	Payload map[string]interface{} `json:"payload,omitempty"`
}

type errorResponse struct {
	Error string `json:"error"`
}

// Handler returns /filings CRUD.
func Handler() http.Handler {
	m := http.NewServeMux()
	m.HandleFunc("/filings", handleFilings)
	m.HandleFunc("/filings/", handleFilingByID)
	return m
}

func handleFilings(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("userID").(string)
	if !ok || userID == "" {
		w.WriteHeader(http.StatusUnauthorized)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "unauthorized"})
		return
	}
	switch r.Method {
	case http.MethodGet:
		listFilings(w, r, userID)
	case http.MethodPost:
		createFiling(w, r, userID)
	default:
		w.WriteHeader(http.StatusMethodNotAllowed)
	}
}

func listFilings(w http.ResponseWriter, r *http.Request, userID string) {
	rows, err := db.DB.QueryContext(r.Context(),
		`SELECT id, user_id, entity_id, ay, form, regime, status, payload_json, calc_result_json, provider, provider_ref, created_at, updated_at
		 FROM filings WHERE user_id = $1 ORDER BY created_at DESC`,
		userID,
	)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "DB error"})
		return
	}
	defer rows.Close()
	var filings []filing
	for rows.Next() {
		var f filing
		var payloadJSON, calcJSON sql.NullString
		err := rows.Scan(&f.ID, &f.UserID, &f.EntityID, &f.AY, &f.Form, &f.Regime, &f.Status,
			&payloadJSON, &calcJSON, &f.Provider, &f.ProviderRef, &f.CreatedAt, &f.UpdatedAt)
		if err != nil {
			continue
		}
		if payloadJSON.Valid {
			_ = json.Unmarshal([]byte(payloadJSON.String), &f.Payload)
		}
		if calcJSON.Valid {
			_ = json.Unmarshal([]byte(calcJSON.String), &f.CalcResult)
		}
		filings = append(filings, f)
	}
	w.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(w).Encode(filings)
}

func createFiling(w http.ResponseWriter, r *http.Request, userID string) {
	var req createRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "invalid payload"})
		return
	}
	if req.AY == "" || req.Form == "" || req.Regime == "" {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "ay, form, regime required"})
		return
	}
	payloadJSON, _ := json.Marshal(req.Payload)
	var filingID string
	err := db.DB.QueryRowContext(r.Context(),
		`INSERT INTO filings (user_id, ay, form, regime, payload_json) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
		userID, req.AY, req.Form, req.Regime, payloadJSON,
	).Scan(&filingID)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "insert failed"})
		return
	}
	w.WriteHeader(http.StatusCreated)
	_ = json.NewEncoder(w).Encode(map[string]string{"id": filingID})
}

func handleFilingByID(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("userID").(string)
	if !ok || userID == "" {
		w.WriteHeader(http.StatusUnauthorized)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "unauthorized"})
		return
	}
	// Extract ID from /filings/{id}
	path := strings.TrimPrefix(r.URL.Path, "/filings/")
	id := strings.Trim(path, "/")
	if id == "" {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "missing id"})
		return
	}
	switch r.Method {
	case http.MethodGet:
		getFiling(w, r, userID, id)
	case http.MethodPatch:
		patchFiling(w, r, userID, id)
	case http.MethodDelete:
		deleteFiling(w, r, userID, id)
	default:
		w.WriteHeader(http.StatusMethodNotAllowed)
	}
}

func getFiling(w http.ResponseWriter, r *http.Request, userID, id string) {
	var f filing
	var payloadJSON, calcJSON sql.NullString
	err := db.DB.QueryRowContext(r.Context(),
		`SELECT id, user_id, entity_id, ay, form, regime, status, payload_json, calc_result_json, provider, provider_ref, created_at, updated_at
		 FROM filings WHERE id = $1 AND user_id = $2`,
		id, userID,
	).Scan(&f.ID, &f.UserID, &f.EntityID, &f.AY, &f.Form, &f.Regime, &f.Status,
		&payloadJSON, &calcJSON, &f.Provider, &f.ProviderRef, &f.CreatedAt, &f.UpdatedAt)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			w.WriteHeader(http.StatusNotFound)
			_ = json.NewEncoder(w).Encode(errorResponse{Error: "filing not found"})
			return
		}
		w.WriteHeader(http.StatusInternalServerError)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "DB error"})
		return
	}
	if payloadJSON.Valid {
		_ = json.Unmarshal([]byte(payloadJSON.String), &f.Payload)
	}
	if calcJSON.Valid {
		_ = json.Unmarshal([]byte(calcJSON.String), &f.CalcResult)
	}
	w.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(w).Encode(f)
}

func patchFiling(w http.ResponseWriter, r *http.Request, userID, id string) {
	var req updateRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "invalid payload"})
		return
	}
	
	// Build safe parameterized query based on what's being updated
	var query string
	var args []interface{}
	
	if req.Form != nil && req.Regime != nil && req.Payload != nil {
		payloadJSON, _ := json.Marshal(req.Payload)
		query = "UPDATE filings SET form = $1, regime = $2, payload_json = $3, updated_at = NOW() WHERE id = $4 AND user_id = $5"
		args = []interface{}{*req.Form, *req.Regime, payloadJSON, id, userID}
	} else if req.Form != nil && req.Regime != nil {
		query = "UPDATE filings SET form = $1, regime = $2, updated_at = NOW() WHERE id = $3 AND user_id = $4"
		args = []interface{}{*req.Form, *req.Regime, id, userID}
	} else if req.Form != nil && req.Payload != nil {
		payloadJSON, _ := json.Marshal(req.Payload)
		query = "UPDATE filings SET form = $1, payload_json = $2, updated_at = NOW() WHERE id = $3 AND user_id = $4"
		args = []interface{}{*req.Form, payloadJSON, id, userID}
	} else if req.Regime != nil && req.Payload != nil {
		payloadJSON, _ := json.Marshal(req.Payload)
		query = "UPDATE filings SET regime = $1, payload_json = $2, updated_at = NOW() WHERE id = $3 AND user_id = $4"
		args = []interface{}{*req.Regime, payloadJSON, id, userID}
	} else if req.Form != nil {
		query = "UPDATE filings SET form = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3"
		args = []interface{}{*req.Form, id, userID}
	} else if req.Regime != nil {
		query = "UPDATE filings SET regime = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3"
		args = []interface{}{*req.Regime, id, userID}
	} else if req.Payload != nil {
		payloadJSON, _ := json.Marshal(req.Payload)
		query = "UPDATE filings SET payload_json = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3"
		args = []interface{}{payloadJSON, id, userID}
	} else {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "nothing to update"})
		return
	}

	res, err := db.DB.ExecContext(r.Context(), query, args...)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "update failed"})
		return
	}
	rows, _ := res.RowsAffected()
	if rows == 0 {
		w.WriteHeader(http.StatusNotFound)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "filing not found"})
		return
	}
	getFiling(w, r, userID, id)
}

func deleteFiling(w http.ResponseWriter, r *http.Request, userID, id string) {
	res, err := db.DB.ExecContext(r.Context(),
		`DELETE FROM filings WHERE id = $1 AND user_id = $2`,
		id, userID,
	)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "delete failed"})
		return
	}
	rows, _ := res.RowsAffected()
	if rows == 0 {
		w.WriteHeader(http.StatusNotFound)
		_ = json.NewEncoder(w).Encode(errorResponse{Error: "filing not found"})
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

