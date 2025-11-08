package payments

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"

	"github.com/stripe/stripe-go/v76"
	"github.com/stripe/stripe-go/v76/checkout/session"
	"github.com/stripe/stripe-go/v76/webhook"

	"indiaitfiling/internal/db"
)

type checkoutRequest struct {
	FilingID string `json:"filingId"`
}

type checkoutResponse struct {
	SessionURL string `json:"sessionUrl,omitempty"`
	Error      string `json:"error,omitempty"`
}

// Handler returns /payments/checkout and /payments/webhook.
func Handler() http.Handler {
	stripe.Key = os.Getenv("STRIPE_SECRET_KEY")
	m := http.NewServeMux()
	m.HandleFunc("/payments/checkout", handleCheckout)
	m.HandleFunc("/payments/webhook", handleWebhook)
	return m
}

func handleCheckout(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.WriteHeader(http.StatusMethodNotAllowed)
		return
	}
	userID, ok := r.Context().Value("userID").(string)
	if !ok || userID == "" {
		w.WriteHeader(http.StatusUnauthorized)
		_ = json.NewEncoder(w).Encode(checkoutResponse{Error: "unauthorized"})
		return
	}
	var req checkoutRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		w.WriteHeader(http.StatusBadRequest)
		_ = json.NewEncoder(w).Encode(checkoutResponse{Error: "invalid payload"})
		return
	}
	// Verify filing belongs to user
	var filingUserID string
	err := db.DB.QueryRowContext(r.Context(),
		`SELECT user_id FROM filings WHERE id = $1`,
		req.FilingID,
	).Scan(&filingUserID)
	if err != nil || filingUserID != userID {
		w.WriteHeader(http.StatusForbidden)
		_ = json.NewEncoder(w).Encode(checkoutResponse{Error: "filing not found or access denied"})
		return
	}

	// Create Stripe Checkout Session (flat fee 999 INR for MVP)
	params := &stripe.CheckoutSessionParams{
		PaymentMethodTypes: stripe.StringSlice([]string{"card"}),
		LineItems: []*stripe.CheckoutSessionLineItemParams{
			{
				PriceData: &stripe.CheckoutSessionLineItemPriceDataParams{
					Currency: stripe.String("inr"),
					ProductData: &stripe.CheckoutSessionLineItemPriceDataProductDataParams{
						Name: stripe.String("ITR Filing Export"),
					},
					UnitAmount: stripe.Int64(99900), // 999 INR in paise
				},
				Quantity: stripe.Int64(1),
			},
		},
		Mode:       stripe.String(string(stripe.CheckoutSessionModePayment)),
		SuccessURL: stripe.String("http://localhost:3000/filings/" + req.FilingID + "?payment=success"),
		CancelURL:  stripe.String("http://localhost:3000/filings/" + req.FilingID + "?payment=cancel"),
		Metadata: map[string]string{
			"filingId": req.FilingID,
			"userId":   userID,
		},
	}
	sess, err := session.New(params)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		_ = json.NewEncoder(w).Encode(checkoutResponse{Error: fmt.Sprintf("stripe error: %v", err)})
		return
	}

	// Store payment record
	_, err = db.DB.ExecContext(r.Context(),
		`INSERT INTO payments (filing_id, stripe_payment_intent, amount_inr, status) VALUES ($1, $2, $3, $4)`,
		req.FilingID, sess.PaymentIntent.ID, 999, "pending",
	)
	if err != nil {
		// Log but don't fail; user can retry
	}

	w.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(w).Encode(checkoutResponse{SessionURL: sess.URL})
}

func handleWebhook(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.WriteHeader(http.StatusMethodNotAllowed)
		return
	}
	secret := os.Getenv("STRIPE_WEBHOOK_SECRET")
	if secret == "" {
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	body, err := io.ReadAll(r.Body)
	if err != nil {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	sig := r.Header.Get("Stripe-Signature")
	event, err := webhook.ConstructEvent(body, sig, secret)
	if err != nil {
		w.WriteHeader(http.StatusBadRequest)
		return
	}

	switch event.Type {
	case "checkout.session.completed":
		var sess stripe.CheckoutSession
		if err := json.Unmarshal(event.Data.Raw, &sess); err != nil {
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		filingID := sess.Metadata["filingId"]
		if filingID == "" {
			w.WriteHeader(http.StatusOK)
			return
		}
		// Update payment and filing status
		_, _ = db.DB.Exec(`UPDATE payments SET status = 'paid', updated_at = NOW() WHERE stripe_payment_intent = $1`, sess.PaymentIntent.ID)
		_, _ = db.DB.Exec(`UPDATE filings SET status = 'ready_for_export', updated_at = NOW() WHERE id = $1`, filingID)
	}

	w.WriteHeader(http.StatusOK)
}

