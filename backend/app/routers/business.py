"""Business profile router"""
from fastapi import APIRouter

router = APIRouter()

@router.post("/{filing_id}/profile")
async def create_business_profile(filing_id: str):
    """Create/update business profile"""
    return {"filing_id": filing_id}

@router.get("/{filing_id}/profile")
async def get_business_profile(filing_id: str):
    """Get business profile"""
    return {"filing_id": filing_id}

