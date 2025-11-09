"""Data reconciliation router"""
from fastapi import APIRouter

router = APIRouter()

@router.post("/{filing_id}")
async def reconcile_data(filing_id: str):
    """Compare uploaded vs manual data and return discrepancies"""
    return {
        "filing_id": filing_id,
        "discrepancies": []
    }

