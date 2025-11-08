package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"

	"indiaitfiling/internal/db"
	"indiaitfiling/internal/security"
	"indiaitfiling/services/auth"
	"indiaitfiling/services/exports"
	"indiaitfiling/services/filings"
	"indiaitfiling/services/payments"
	"indiaitfiling/services/taxcalc"
	"indiaitfiling/services/users"
)

func main() {
	// Init DB
	if err := db.Init(); err != nil {
		log.Fatalf("DB init failed: %v", err)
	}
	defer db.Close()

	// Build router
	mux := http.NewServeMux()

	// Public routes
	mux.Handle("/auth/", auth.Handler())
	mux.Handle("/payments/webhook", payments.Handler()) // Stripe webhook must be public

	// Protected routes (require JWT)
	mux.Handle("/users/", auth.Middleware(users.Handler()))
	mux.Handle("/filings", auth.Middleware(filings.Handler()))
	mux.Handle("/filings/", auth.Middleware(filings.Handler()))
	mux.Handle("/taxcalc/", auth.Middleware(taxcalc.Handler()))
	mux.Handle("/payments/checkout", auth.Middleware(payments.Handler()))
	mux.Handle("/exports/", auth.Middleware(exports.Handler()))

	// Health check
	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		fmt.Fprint(w, "OK")
	})

	// Get allowed origins from env
	allowedOrigins := strings.Split(os.Getenv("ALLOWED_ORIGINS"), ",")
	if len(allowedOrigins) == 0 || allowedOrigins[0] == "" {
		allowedOrigins = []string{"http://localhost:3000"} // Default for dev
	}

	// Apply security middleware stack
	handler := security.SecurityHeaders(mux)
	handler = security.CORS(allowedOrigins)(handler)
	handler = security.RequestSizeLimit(10 * 1024 * 1024)(handler) // 10MB max
	handler = security.ContentTypeJSON(handler)
	
	// Rate limiting: 100 requests per minute per IP
	rateLimiter := security.NewRateLimiter(100, 20)
	handler = rateLimiter.Middleware(handler)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	addr := ":" + port
	log.Printf("Server starting on %s with security middleware enabled", addr)
	log.Printf("Allowed origins: %v", allowedOrigins)
	if err := http.ListenAndServe(addr, handler); err != nil {
		log.Fatalf("Server failed: %v", err)
	}
}

