"""
FastAPI main application entry point for IndiaIT Filing
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base

# Import routers
from app.routers import (
    auth,
    users,
    filings,
    business,
    income,
    deductions,
    tax_payments,
    bank,
    verification,
    taxcalc,
    exports,
    payments,
    uploads,
    imports_router,
    reconciliation,
)

# Create all database tables
Base.metadata.create_all(bind=engine)

# Initialize FastAPI app
app = FastAPI(
    title="IndiaIT Filing API",
    description="Complete Tax Filing SaaS Platform for Indian Small Businesses",
    version="2.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/users", tags=["Users"])
app.include_router(filings.router, prefix="/filings", tags=["Filings"])
app.include_router(business.router, prefix="/business", tags=["Business"])
app.include_router(income.router, prefix="/income", tags=["Income"])
app.include_router(deductions.router, prefix="/deductions", tags=["Deductions"])
app.include_router(tax_payments.router, prefix="/taxpayments", tags=["Tax Payments"])
app.include_router(bank.router, prefix="/bank", tags=["Bank Accounts"])
app.include_router(verification.router, prefix="/verification", tags=["Verification"])
app.include_router(taxcalc.router, prefix="/taxcalc", tags=["Tax Calculation"])
app.include_router(exports.router, prefix="/exports", tags=["Exports"])
app.include_router(payments.router, prefix="/payments", tags=["Payments"])
app.include_router(uploads.router, prefix="/uploads", tags=["Document Uploads"])
app.include_router(imports_router.router, prefix="/imports", tags=["Data Imports"])
app.include_router(reconciliation.router, prefix="/reconcile", tags=["Reconciliation"])

@app.get("/")
async def root():
    return {
        "message": "IndiaIT Filing API v2.0",
        "docs": "/docs",
        "status": "active"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

