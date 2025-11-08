run-mock:
	go run ./cmd/httpserver

test-mock:
	go run ./cmd/mocktest

db-up:
	docker-compose up -d postgres
	@echo "Waiting for Postgres..."
	@sleep 3

db-down:
	docker-compose down

run-server: db-up
	@cp env.example .env 2>/dev/null || true
	@echo "Starting full server..."
	@export $$(cat .env | xargs) && go run ./cmd/server

fmt:
	gofmt -s -w .


