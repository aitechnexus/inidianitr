#!/bin/bash

echo "🚀 Starting IndiaIT Filing Server with Security Middleware"
echo "==========================================================="
echo ""

cd /Users/rameshgnanasekaran/TechnoFlare/projects/Indiaitfiling

# Set environment variables
export DATABASE_URL="postgres://itruser:itrpass@localhost:5432/indiaitfiling?sslmode=disable"
export JWT_SECRET="HLfYqEd/x4iF7h9jADHS47QfHfq+LHuuIRlL4r4BOrs="
export PORT=8080
export ALLOWED_ORIGINS="http://localhost:3000"
export TAX_PROVIDER="mock"

echo "Environment:"
echo "  DATABASE_URL: postgres://itruser:***@localhost:5432/indiaitfiling"
echo "  JWT_SECRET: ****"
echo "  PORT: $PORT"
echo "  ALLOWED_ORIGINS: $ALLOWED_ORIGINS"
echo "  TAX_PROVIDER: $TAX_PROVIDER"
echo ""

echo "Starting server..."
echo ""

# Run the server
go run ./cmd/server

