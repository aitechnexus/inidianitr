"""Verification router"""
from fastapi import APIRouter

router = APIRouter()

@router.post("/{filing_id}")
async def save_verification(filing_id: str):
    """Save verification details"""
    return {"filing_id": filing_id}

@router.get("/{filing_id}")
async def get_verification(filing_id: str):
    """Get verification details"""
    return {"filing_id": filing_id}

