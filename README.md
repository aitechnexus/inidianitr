## Technoflare — IndiaIT Filing MVP

A complete SaaS MVP enabling Indian small businesses and individuals to file ITR-1/2/3/4 (AY 2025-26) without an auditor. Features include:

- **Eligibility Wizard**: Routes users to the correct ITR form (1/2/3/4) based on income sources
- **Tax Calculation**: Mock provider (extensible to Clear/Quicko APIs)
- **Stripe Payments**: Pay-to-export gating (₹999 INR)
- **ITD JSON Export**: Generate compliant JSON for portal upload
- **Full Auth & CRUD**: JWT-based authentication, filing management, user profiles

### Tech Stack
- **Backend**: Go services (auth, users, filings, taxcalc, payments, exports) with PostgreSQL
- **Frontend**: Next.js 14 (TypeScript, Tailwind CSS)
- **Payments**: Stripe Checkout + webhooks
- **Database**: PostgreSQL 16 (Docker Compose)
- **API Contract**: OpenAPI 3.1 spec

### Project Structure
```
├── services/           # Go backend services
│   ├── auth/           # Register, login, JWT
│   ├── users/          # Profile CRUD
│   ├── filings/        # Filing CRUD with DB persistence
│   ├── taxcalc/        # Tax calculation with provider adapter
│   ├── payments/       # Stripe Checkout + webhook
│   └── exports/        # ITD JSON generation
├── apps/web/           # Next.js frontend
│   ├── src/app/        # Pages: /, /register, /login, /dashboard, /filings/*
│   └── src/components/ # EligibilityWizard, FinancialForms
├── migrations/         # SQL schema
├── openapi/            # OpenAPI 3.1 spec
├── cmd/                # Executables (server, mocktest, httpserver)
├── docker-compose.yml  # Postgres container
└── env.example         # Environment variables template
```

## Quick Start

### Prerequisites
- Go 1.21+
- Node.js 18+
- Docker & Docker Compose
- Stripe account (test keys)

### 1. Clone & Setup
```bash
git clone <repo-url>
cd Indiaitfiling
cp env.example .env
# Edit .env with your Stripe keys and JWT secret
```

### 2. Start Database
```bash
make db-up
# or: docker-compose up -d postgres
```

### 3. Run Backend
```bash
make run-server
# or: go run ./cmd/server
# Server starts on http://localhost:8080
```

### 4. Run Frontend
```bash
cd apps/web
npm install
npm run dev
# Frontend starts on http://localhost:3000
```

### 5. Test End-to-End
1. Open http://localhost:3000
2. Register a new account
3. Create a new filing (eligibility wizard)
4. Enter financial data
5. Calculate tax (mock provider)
6. Pay ₹999 (Stripe test mode)
7. Export ITD JSON

## API Endpoints

### Auth
- `POST /auth/register` - Register user
- `POST /auth/login` - Login (returns JWT)
- `POST /auth/logout` - Logout

### Users
- `GET /users/me` - Get profile
- `PATCH /users/me` - Update profile

### Filings
- `GET /filings` - List user's filings
- `POST /filings` - Create filing
- `GET /filings/:id` - Get filing
- `PATCH /filings/:id` - Update filing
- `DELETE /filings/:id` - Delete filing

### Tax Calculation
- `POST /taxcalc/:id/calculate` - Calculate tax for filing

### Payments
- `POST /payments/checkout` - Create Stripe Checkout session
- `POST /payments/webhook` - Stripe webhook handler

### Exports
- `POST /exports/:id/json` - Generate ITD JSON
- `GET /exports/artifacts/:artifactId` - Download artifact

## Environment Variables

See `env.example` for all required variables:
- `DATABASE_URL` - Postgres connection string
- `JWT_SECRET` - Secret for JWT signing (min 32 random chars)
- `STRIPE_SECRET_KEY` - Stripe secret key
- `STRIPE_PUBLISHABLE_KEY` - Stripe publishable key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook secret
- `TAX_PROVIDER` - `mock` | `clear` | `quicko`
- `ALLOWED_ORIGINS` - Comma-separated list of allowed origins for CORS
- `PORT` - Server port (default 8080)

**Security Note**: Never commit `.env` file. Use strong random values for secrets.

## Development Commands

```bash
# Backend
make run-server      # Start full server with DB
make run-mock        # Start mock tax calc server only
make test-mock       # Run mock test harness
make db-up           # Start Postgres
make db-down         # Stop Postgres
make fmt             # Format Go code

# Frontend
cd apps/web
npm run dev          # Development server
npm run build        # Production build
npm run lint         # Lint check
```

## Testing

### Mock Tax Calculation
```bash
make test-mock
# or: go run ./cmd/mocktest
```

### Stripe Test Cards
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`

## Deployment

### Backend
1. Build: `go build -o server ./cmd/server`
2. Deploy binary with env vars to cloud provider
3. Run migrations: `psql $DATABASE_URL < migrations/001_init.sql`

### Frontend
1. Build: `cd apps/web && npm run build`
2. Deploy to Vercel/Netlify with `NEXT_PUBLIC_API_URL` env var

## Roadmap

### Phase 1 (Current MVP)
- ✅ Auth, users, filings CRUD
- ✅ Mock tax provider
- ✅ Stripe payments
- ✅ ITD JSON export
- ✅ Eligibility wizard
- ✅ Basic financial forms

### Phase 2
- [ ] Clear API integration
- [ ] Quicko API fallback
- [ ] 26AS/AIS upload and reconciliation
- [ ] Form 16 PDF parsing
- [ ] Advanced validations (44AB, depreciation blocks)
- [ ] PDF computation report

### Phase 3
- [ ] ERI e-filing integration
- [ ] Multi-entity support
- [ ] Carry-forward losses
- [ ] Admin dashboard
- [ ] Email notifications

## Security

See [SECURITY.md](SECURITY.md) for:
- Security audit results
- Vulnerabilities fixed
- Best practices implemented
- Production security checklist
- Incident response plan

**Report security issues**: security@technoflare.com (private disclosure)

## License

Proprietary - Technoflare © 2025

## Support

For issues or questions, contact: support@technoflare.com


