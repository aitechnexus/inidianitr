"""Income details router"""
from fastapi import APIRouter

router = APIRouter()

@router.post("/{filing_id}")
async def save_income(filing_id: str):
    """Save income details"""
    return {"filing_id": filing_id}

@router.get("/{filing_id}")
async def get_income(filing_id: str):
    """Get income details"""
    return {"filing_id": filing_id}

