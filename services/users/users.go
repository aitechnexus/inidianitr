package users

import (
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"

	"indiaitfiling/internal/db"
)

type userResponse struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Email string `json:"email"`
	Error string `json:"error,omitempty"`
}

type updateRequest struct {
	Name  string `json:"name,omitempty"`
	Email string `json:"email,omitempty"`
}

// Handler returns /users/me GET and PATCH.
func Handler() http.Handler {
	m := http.NewServeMux()
	m.HandleFunc("/users/me", handleMe)
	return m
}

func handleMe(w http.ResponseWriter, r *http.Request) {
	userID, ok := r.Context().Value("userID").(string)
	if !ok || userID == "" {
		w.WriteHeader(http.StatusUnauthorized)
		_ = json.NewEncoder(w).Encode(userResponse{Error: "unauthorized"})
		return
	}
	switch r.Method {
	case http.MethodGet:
		getMe(w, r, userID)
	case http.MethodPatch:
		patchMe(w, r, userID)
	default:
		w.WriteHeader(http.StatusMethodNotAllowed)
	}
}

func getMe(w http.ResponseWriter, r *http.Request, userID string) {
	var name, email string
	err := db.DB.QueryRowContext(r.Context(),
		`SELECT name, email FROM users WHERE id = $1`,
		userID,
	).Scan(&name, &email)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			w.WriteHeader(http.StatusNotFound)
			_ = json.NewEncoder(w).Encode(userResponse{Error: "user not found"})
			return
		}
		w.WriteHeader(http.StatusInternalServerError)
		_ = json.NewEncoder(w).Encode(userResponse{Error: "DB error"})
		return
	}
	w.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(w).Encode(userResponse{ID: userID, Name: name, Email: email})
}

func patchMe(w http.ResponseWriter, r *http.Request, userID string) {
	var req updateRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(userResponse{Error: "invalid payload"})
		return
	}
	if req.Name == "" && req.Email == "" {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(userResponse{Error: "nothing to update"})
		return
	}
	
	// Build safe parameterized query
	var query string
	var args []interface{}
	
	if req.Name != "" && req.Email != "" {
		query = "UPDATE users SET name = $1, email = $2, updated_at = NOW() WHERE id = $3"
		args = []interface{}{req.Name, req.Email, userID}
	} else if req.Name != "" {
		query = "UPDATE users SET name = $1, updated_at = NOW() WHERE id = $2"
		args = []interface{}{req.Name, userID}
	} else {
		query = "UPDATE users SET email = $1, updated_at = NOW() WHERE id = $2"
		args = []interface{}{req.Email, userID}
	}

	_, err := db.DB.ExecContext(r.Context(), query, args...)
	if err != nil {
		w.WriteHeader(http.StatusConflict)
		_ = json.NewEncoder(w).Encode(userResponse{Error: "update failed (email conflict?)"})
		return
	}
	// Fetch updated record
	getMe(w, r, userID)
}

