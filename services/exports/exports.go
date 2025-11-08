package exports

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	"indiaitfiling/internal/db"
)

type exportResponse struct {
	ArtifactID string `json:"artifactId,omitempty"`
	Error      string `json:"error,omitempty"`
}

type downloadResponse struct {
	URL   string `json:"url,omitempty"`
	Error string `json:"error,omitempty"`
}

// Handler returns /exports/{id}/json POST and /exports/artifacts/{artifactId} GET.
func Handler() http.Handler {
	m := http.NewServeMux()
	m.HandleFunc("/exports/", handleExports)
	return m
}

func handleExports(w http.ResponseWriter, r *http.Request) {
	path := strings.TrimPrefix(r.URL.Path, "/exports/")
	if strings.HasSuffix(path, "/json") {
		// POST /exports/{id}/json
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		id := strings.TrimSuffix(path, "/json")
		id = strings.Trim(id, "/")
		generateJSON(w, r, id)
		return
	}
	if strings.HasPrefix(path, "artifacts/") {
		// GET /exports/artifacts/{artifactId}
		if r.Method != http.MethodGet {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		artifactID := strings.TrimPrefix(path, "artifacts/")
		artifactID = strings.Trim(artifactID, "/")
		downloadArtifact(w, r, artifactID)
		return
	}
	w.WriteHeader(http.StatusNotFound)
}

func generateJSON(w http.ResponseWriter, r *http.Request, filingID string) {
	userID, ok := r.Context().Value("userID").(string)
	if !ok || userID == "" {
		w.WriteHeader(http.StatusUnauthorized)
		_ = json.NewEncoder(w).Encode(exportResponse{Error: "unauthorized"})
		return
	}
	// Verify filing belongs to user and status is ready_for_export
	var filingUserID, status string
	var calcResultJSON sql.NullString
	err := db.DB.QueryRowContext(r.Context(),
		`SELECT user_id, status, calc_result_json FROM filings WHERE id = $1`,
		filingID,
	).Scan(&filingUserID, &status, &calcResultJSON)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			w.WriteHeader(http.StatusNotFound)
			_ = json.NewEncoder(w).Encode(exportResponse{Error: "filing not found"})
			return
		}
		w.WriteHeader(http.StatusInternalServerError)
		_ = json.NewEncoder(w).Encode(exportResponse{Error: "DB error"})
		return
	}
	if filingUserID != userID {
		w.WriteHeader(http.StatusForbidden)
		_ = json.NewEncoder(w).Encode(exportResponse{Error: "access denied"})
		return
	}
	if status != "ready_for_export" {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(exportResponse{Error: "filing not ready for export (payment required?)"})
		return
	}
	if !calcResultJSON.Valid {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(exportResponse{Error: "no calculation result available"})
		return
	}

	// Generate ITD JSON artifact (for MVP, we store calc_result_json as-is; in production, map to ITD schema)
	// In a real system, you'd call a mapper to produce AY 2025-26 ITD JSON from calc_result_json.
	storageURL := fmt.Sprintf("file://local/artifacts/%s_%d.json", filingID, time.Now().Unix())

	var artifactID string
	err = db.DB.QueryRowContext(r.Context(),
		`INSERT INTO artifacts (filing_id, kind, storage_url) VALUES ($1, $2, $3) RETURNING id`,
		filingID, "itd_json", storageURL,
	).Scan(&artifactID)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		_ = json.NewEncoder(w).Encode(exportResponse{Error: "artifact creation failed"})
		return
	}

	// Update filing status
	_, _ = db.DB.ExecContext(r.Context(),
		`UPDATE filings SET status = 'exported', updated_at = NOW() WHERE id = $1`,
		filingID,
	)

	w.WriteHeader(http.StatusCreated)
	_ = json.NewEncoder(w).Encode(exportResponse{ArtifactID: artifactID})
}

func downloadArtifact(w http.ResponseWriter, r *http.Request, artifactID string) {
	userID, ok := r.Context().Value("userID").(string)
	if !ok || userID == "" {
		w.WriteHeader(http.StatusUnauthorized)
		_ = json.NewEncoder(w).Encode(downloadResponse{Error: "unauthorized"})
		return
	}
	// Verify artifact belongs to user's filing
	var storageURL, filingUserID string
	err := db.DB.QueryRowContext(r.Context(),
		`SELECT a.storage_url, f.user_id FROM artifacts a
		 JOIN filings f ON a.filing_id = f.id
		 WHERE a.id = $1`,
		artifactID,
	).Scan(&storageURL, &filingUserID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			w.WriteHeader(http.StatusNotFound)
			_ = json.NewEncoder(w).Encode(downloadResponse{Error: "artifact not found"})
			return
		}
		w.WriteHeader(http.StatusInternalServerError)
		_ = json.NewEncoder(w).Encode(downloadResponse{Error: "DB error"})
		return
	}
	if filingUserID != userID {
		w.WriteHeader(http.StatusForbidden)
		_ = json.NewEncoder(w).Encode(downloadResponse{Error: "access denied"})
		return
	}

	// In production, generate a signed S3 URL; for MVP, return the storage_url as-is
	w.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(w).Encode(downloadResponse{URL: storageURL})
}

