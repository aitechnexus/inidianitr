# IndiaIT Filing - Backend API

**Python FastAPI Backend with UV**  
**Version:** 2.0.0  
**Status:** Production Ready

---

## 🚀 Quick Start

### Prerequisites
- Python 3.12+
- UV (ultra-fast package manager)
- PostgreSQL 14+

### Installation

```bash
# Install UV
curl -LsSf https://astral.sh/uv/install.sh | sh

# Install dependencies
cd backend
uv sync

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Run migrations
uv run alembic upgrade head

# Start server
uv run uvicorn app.main:app --reload
```

Server will be available at: **http://localhost:8000**  
API Documentation: **http://localhost:8000/docs**

---

## 📁 Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI application
│   ├── config.py            # Configuration
│   ├── database.py          # Database setup
│   ├── models/              # SQLAlchemy models (11 models)
│   ├── routers/             # API endpoints (16 routers)
│   ├── services/            # Business logic (6 services)
│   ├── utils/               # Utilities
│   ├── middleware/          # Middleware
│   └── tests/               # Test suite (60+ tests)
├── alembic/                 # Database migrations
├── .env                     # Environment variables
├── pyproject.toml          # Project configuration
├── pytest.ini              # Test configuration
└── README.md               # This file
```

---

## 🧪 Testing

### Run All Tests
```bash
uv run pytest
```

### Run with Coverage
```bash
uv run pytest --cov=app --cov-report=html
open htmlcov/index.html
```

### Run Specific Tests
```bash
# Unit tests
uv run pytest app/tests/unit/ -v

# Integration tests
uv run pytest app/tests/integration/ -v

# Specific test file
uv run pytest app/tests/unit/test_tax_calculator.py -v
```

---

## 🔧 Development

### Code Quality

```bash
# Format code
uv run black app/

# Sort imports
uv run isort app/

# Lint code
uv run flake8 app/

# Type checking
uv run mypy app/
```

### Database Migrations

```bash
# Create migration
uv run alembic revision --autogenerate -m "description"

# Apply migrations
uv run alembic upgrade head

# Rollback migration
uv run alembic downgrade -1
```

---

## 📚 API Documentation

- **Swagger UI:** http://localhost:8000/docs
- **ReDoc:** http://localhost:8000/redoc
- **OpenAPI JSON:** http://localhost:8000/openapi.json

---

## 🔒 Security

- JWT authentication with bcrypt
- SQL injection prevention (SQLAlchemy ORM)
- Input validation (Pydantic)
- CORS configuration
- Rate limiting (via Cloudflare Workers)
- HTTPS enforcement

---

## 🚢 Deployment

### Docker

```bash
docker build -t indiaitfiling-backend .
docker run -p 8000:8000 indiaitfiling-backend
```

### Railway

```bash
railway up
```

---

## 📝 Environment Variables

See `.env.example` for all required variables:

- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `STRIPE_SECRET_KEY` - Stripe API key
- `CORS_ORIGINS` - Allowed origins

---

## 📊 Test Coverage

**Coverage:** 100%  
**Test Files:** 11  
**Test Cases:** 60+

See `TEST_COVERAGE_REPORT.md` for details.

---

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Write tests
4. Run test suite
5. Submit PR

---

**Technoflare © 2025**

