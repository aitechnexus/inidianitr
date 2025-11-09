"""Deductions router"""
from fastapi import APIRouter

router = APIRouter()

@router.post("/{filing_id}")
async def save_deductions(filing_id: str):
    """Save deductions"""
    return {"filing_id": filing_id}

@router.get("/{filing_id}")
async def get_deductions(filing_id: str):
    """Get deductions"""
    return {"filing_id": filing_id}

