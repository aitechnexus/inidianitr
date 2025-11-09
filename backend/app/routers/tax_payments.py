"""Tax payments router"""
from fastapi import APIRouter

router = APIRouter()

@router.post("/{filing_id}")
async def save_tax_payments(filing_id: str):
    """Save tax payments"""
    return {"filing_id": filing_id}

@router.get("/{filing_id}")
async def get_tax_payments(filing_id: str):
    """Get tax payments"""
    return {"filing_id": filing_id}

