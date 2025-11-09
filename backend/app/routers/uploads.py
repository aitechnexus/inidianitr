"""Document uploads router"""
from fastapi import APIRouter, UploadFile, File

router = APIRouter()

@router.post("/form16/{filing_id}")
async def upload_form16(filing_id: str, file: UploadFile = File(...)):
    """Upload Form 16 and parse"""
    return {"filing_id": filing_id, "status": "parsed", "data": {}}

@router.post("/form26as/{filing_id}")
async def upload_form26as(filing_id: str, file: UploadFile = File(...)):
    """Upload Form 26AS and parse"""
    return {"filing_id": filing_id, "status": "parsed", "data": {}}

@router.post("/ais/{filing_id}")
async def upload_ais(filing_id: str, file: UploadFile = File(...)):
    """Upload AIS and parse"""
    return {"filing_id": filing_id, "status": "parsed", "data": {}}

@router.post("/form16a/{filing_id}")
async def upload_form16a(filing_id: str, file: UploadFile = File(...)):
    """Upload Form 16A and parse"""
    return {"filing_id": filing_id, "status": "parsed", "data": {}}

@router.post("/books/{filing_id}")
async def upload_books(
    filing_id: str,
    sales_file: UploadFile = File(None),
    purchase_file: UploadFile = File(None),
    expense_file: UploadFile = File(None)
):
    """Upload books of accounts and calculate P&L"""
    return {"filing_id": filing_id, "status": "parsed", "pl": {}}

