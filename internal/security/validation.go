package security

import (
	"fmt"
	"net/mail"
	"regexp"
	"strings"
)

var (
	uuidRegex = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)
	panRegex  = regexp.MustCompile(`^[A-Z]{5}[0-9]{4}[A-Z]{1}$`)
	ayRegex   = regexp.MustCompile(`^\d{4}-\d{2}$`)
)

// ValidateEmail checks if email is valid format
func ValidateEmail(email string) error {
	if email == "" {
		return fmt.Errorf("email is required")
	}
	if len(email) > 254 {
		return fmt.Errorf("email too long")
	}
	_, err := mail.ParseAddress(email)
	if err != nil {
		return fmt.Errorf("invalid email format")
	}
	return nil
}

// ValidateUUID checks if string is valid UUID
func ValidateUUID(id string) error {
	if id == "" {
		return fmt.Errorf("id is required")
	}
	if !uuidRegex.MatchString(strings.ToLower(id)) {
		return fmt.Errorf("invalid UUID format")
	}
	return nil
}

// ValidatePAN checks if PAN is valid format
func ValidatePAN(pan string) error {
	if pan == "" {
		return fmt.Errorf("PAN is required")
	}
	if !panRegex.MatchString(strings.ToUpper(pan)) {
		return fmt.Errorf("invalid PAN format")
	}
	return nil
}

// ValidateAssessmentYear checks if AY is valid format
func ValidateAssessmentYear(ay string) error {
	if ay == "" {
		return fmt.Errorf("assessment year is required")
	}
	if !ayRegex.MatchString(ay) {
		return fmt.Errorf("invalid assessment year format (expected: YYYY-YY)")
	}
	return nil
}

// ValidateITRForm checks if form is valid
func ValidateITRForm(form string) error {
	valid := map[string]bool{"ITR1": true, "ITR2": true, "ITR3": true, "ITR4": true}
	if !valid[form] {
		return fmt.Errorf("invalid ITR form (must be ITR1, ITR2, ITR3, or ITR4)")
	}
	return nil
}

// ValidateRegime checks if regime is valid
func ValidateRegime(regime string) error {
	if regime != "old" && regime != "new" {
		return fmt.Errorf("invalid regime (must be 'old' or 'new')")
	}
	return nil
}

// ValidatePassword checks password strength
func ValidatePassword(password string) error {
	if len(password) < 8 {
		return fmt.Errorf("password must be at least 8 characters")
	}
	if len(password) > 128 {
		return fmt.Errorf("password too long")
	}
	return nil
}

// SanitizeString removes dangerous characters
func SanitizeString(s string) string {
	// Remove null bytes and control characters
	return strings.Map(func(r rune) rune {
		if r < 32 && r != '\n' && r != '\r' && r != '\t' {
			return -1
		}
		return r
	}, s)
}

