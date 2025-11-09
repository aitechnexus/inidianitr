"""Filings router"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, Dict, Any
from uuid import UUID
from app.database import get_db
from app.models.filing import Filing, ITRForm, TaxRegime, FilingStatus, FilingMode
from app.models.user import User

router = APIRouter()

class FilingCreate(BaseModel):
    assessment_year: str = "2025-26"
    itr_type: str = "ITR1"
    regime: str = "new"

class FilingUpdate(BaseModel):
    ay: Optional[str] = None
    form: Optional[str] = None
    regime: Optional[str] = None
    status: Optional[str] = None
    payload_json: Optional[Dict[str, Any]] = None
    calc_result_json: Optional[Dict[str, Any]] = None

@router.get("/")
async def list_filings(db: Session = Depends(get_db)):
    """List all filings for user"""
    # TODO: Get user_id from JWT token
    filings = db.query(Filing).all()
    return {"filings": [
        {
            "id": str(filing.id),
            "ay": filing.ay,
            "form": filing.form.value if filing.form else None,
            "regime": filing.regime.value if filing.regime else None,
            "status": filing.status.value if filing.status else None,
            "created_at": filing.created_at.isoformat() if filing.created_at else None,
        }
        for filing in filings
    ]}

@router.post("/")
async def create_filing(request: FilingCreate, db: Session = Depends(get_db)):
    """Create new filing"""
    # TODO: Get user_id from JWT token
    # For now, use first user or create a default one
    user = db.query(User).first()
    if not user:
        raise HTTPException(status_code=400, detail="No user found. Please register first.")
    
    # Normalize ITR form (remove hyphens if present)
    itr_form_normalized = request.itr_type.replace('-', '').upper()
    
    filing = Filing(
        user_id=user.id,
        ay=request.assessment_year,
        form=ITRForm(itr_form_normalized),
        regime=TaxRegime(request.regime),
        status=FilingStatus.DRAFT,
        filing_mode=FilingMode.QUESTIONNAIRE,
    )
    db.add(filing)
    db.commit()
    db.refresh(filing)
    
    return {
        "id": str(filing.id),
        "ay": filing.ay,
        "form": filing.form.value,
        "regime": filing.regime.value,
        "status": filing.status.value,
    }

@router.get("/{filing_id}")
async def get_filing(filing_id: str, db: Session = Depends(get_db)):
    """Get filing details"""
    try:
        filing = db.query(Filing).filter(Filing.id == UUID(filing_id)).first()
        if not filing:
            raise HTTPException(status_code=404, detail="Filing not found")
        
        return {
            "id": str(filing.id),
            "ay": filing.ay,
            "form": filing.form.value if filing.form else None,
            "regime": filing.regime.value if filing.regime else None,
            "status": filing.status.value if filing.status else None,
            "payload_json": filing.payload_json,
            "calc_result_json": filing.calc_result_json,
            "created_at": filing.created_at.isoformat() if filing.created_at else None,
            "updated_at": filing.updated_at.isoformat() if filing.updated_at else None,
        }
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid filing ID format")

@router.put("/{filing_id}")
async def update_filing(filing_id: str, request: FilingUpdate, db: Session = Depends(get_db)):
    """Update filing"""
    try:
        filing = db.query(Filing).filter(Filing.id == UUID(filing_id)).first()
        if not filing:
            raise HTTPException(status_code=404, detail="Filing not found")
        
        # Update fields
        if request.ay is not None:
            filing.ay = request.ay
        if request.form is not None:
            # Normalize ITR form (remove hyphens if present)
            form_normalized = request.form.replace('-', '').upper()
            filing.form = ITRForm(form_normalized)
        if request.regime is not None:
            filing.regime = TaxRegime(request.regime)
        if request.status is not None:
            filing.status = FilingStatus(request.status)
        if request.payload_json is not None:
            filing.payload_json = request.payload_json
        if request.calc_result_json is not None:
            filing.calc_result_json = request.calc_result_json
        
        db.commit()
        db.refresh(filing)
        
        return {
            "id": str(filing.id),
            "ay": filing.ay,
            "form": filing.form.value if filing.form else None,
            "regime": filing.regime.value if filing.regime else None,
            "status": filing.status.value if filing.status else None,
            "updated_at": filing.updated_at.isoformat() if filing.updated_at else None,
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=f"Invalid value: {str(e)}")

@router.delete("/{filing_id}")
async def delete_filing(filing_id: str, db: Session = Depends(get_db)):
    """Delete filing"""
    try:
        filing = db.query(Filing).filter(Filing.id == UUID(filing_id)).first()
        if not filing:
            raise HTTPException(status_code=404, detail="Filing not found")
        
        db.delete(filing)
        db.commit()
        
        return {"message": "Filing deleted successfully"}
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid filing ID format")
