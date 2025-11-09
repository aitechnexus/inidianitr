"""Exports router"""
from fastapi import APIRouter

router = APIRouter()

@router.post("/{filing_id}/json")
async def generate_json(filing_id: str):
    """Generate ITD JSON"""
    return {"filing_id": filing_id, "artifact_id": "xxx"}

@router.get("/artifacts/{artifact_id}")
async def download_artifact(artifact_id: str):
    """Download JSON artifact"""
    return {"artifact_id": artifact_id, "url": "file://..."}

