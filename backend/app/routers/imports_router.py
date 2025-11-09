"""Data imports router"""
from fastapi import APIRouter

router = APIRouter()

@router.post("/income/{filing_id}/from-form16")
async def import_from_form16(filing_id: str):
    """Import salary income from Form 16"""
    return {"filing_id": filing_id, "imported": True}

@router.post("/income/{filing_id}/from-ais")
async def import_from_ais(filing_id: str):
    """Import all income from AIS"""
    return {"filing_id": filing_id, "imported": True}

@router.post("/taxpayments/{filing_id}/from-26as")
async def import_from_26as(filing_id: str):
    """Import TDS from Form 26AS"""
    return {"filing_id": filing_id, "imported": True}

@router.post("/business/{filing_id}/from-books")
async def import_from_books(filing_id: str):
    """Import P&L from books"""
    return {"filing_id": filing_id, "imported": True}

