package db

import (
	"database/sql"
	"fmt"
	"os"

	_ "github.com/lib/pq"
)

var DB *sql.DB

// Init connects to Postgres using DATABASE_URL from env.
func Init() error {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		return fmt.Errorf("DATABASE_URL not set")
	}
	var err error
	DB, err = sql.Open("postgres", dsn)
	if err != nil {
		return fmt.Errorf("sql.Open: %w", err)
	}
	if err := DB.Ping(); err != nil {
		return fmt.Errorf("DB.Ping: %w", err)
	}
	return nil
}

// Close closes the DB connection.
func Close() error {
	if DB != nil {
		return DB.Close()
	}
	return nil
}

