"""Tax calculation router"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
from app.services.tax_calculator import TaxCalculator, TaxRegime, EntityType

router = APIRouter()

class TaxCalculationRequest(BaseModel):
    # Income details
    gross_total_income: int = 0
    salary_income: int = 0
    business_income: int = 0
    capital_gains: int = 0
    other_income: int = 0
    
    # Deductions (for old regime)
    deductions_80c: int = 0
    deductions_80d: int = 0
    deductions_80g: int = 0
    other_deductions: int = 0
    
    # Tax regime and entity
    regime: str = "new"
    entity_type: str = "individual"
    age: Optional[int] = None
    
    # Assessment year
    assessment_year: str = "2025-26"

@router.post("/{filing_id}/calculate")
async def calculate_tax(filing_id: str, request: TaxCalculationRequest):
    """Calculate comprehensive tax for both old and new regimes"""
    try:
        # Calculate total income from all sources
        gross_total_income = (
            request.salary_income +
            request.business_income +
            request.capital_gains +
            request.other_income
        )
        
        # If explicit GTI provided, use it
        if request.gross_total_income > 0:
            gross_total_income = request.gross_total_income
        
        # Calculate total deductions
        total_deductions = (
            request.deductions_80c +
            request.deductions_80d +
            request.deductions_80g +
            request.other_deductions
        )
        
        # Initialize calculator
        calculator = TaxCalculator(assessment_year=request.assessment_year)
        
        # Calculate for NEW regime
        new_regime_calc = calculator.calculate(
            gross_total_income=gross_total_income,
            deductions=0,  # New regime doesn't allow most deductions
            regime=TaxRegime.NEW,
            entity_type=EntityType(request.entity_type),
            age=request.age
        )
        
        # Calculate for OLD regime
        old_regime_calc = calculator.calculate(
            gross_total_income=gross_total_income,
            deductions=total_deductions,
            regime=TaxRegime.OLD,
            entity_type=EntityType(request.entity_type),
            age=request.age
        )
        
        # Determine recommendation
        new_tax = new_regime_calc["tax_liability"]
        old_tax = old_regime_calc["tax_liability"]
        
        if new_tax < old_tax:
            recommendation = "new"
            savings = old_tax - new_tax
        elif old_tax < new_tax:
            recommendation = "old"
            savings = new_tax - old_tax
        else:
            recommendation = "new"  # Default to new if equal
            savings = 0
        
        return {
            "filing_id": filing_id,
            "assessment_year": request.assessment_year,
            "gross_total_income": gross_total_income,
            "total_deductions": total_deductions,
            
            # New regime calculation
            "newRegime": {
                **new_regime_calc,
                "regime": "new",
                "regime_name": "New Tax Regime (Default)"
            },
            
            # Old regime calculation
            "oldRegime": {
                **old_regime_calc,
                "regime": "old",
                "regime_name": "Old Tax Regime (With Deductions)"
            },
            
            # Recommendation
            "recommendation": recommendation,
            "savings": savings,
            "message": f"You can save ₹{savings:,} with the {recommendation.upper()} regime" if savings > 0 else "Both regimes have similar tax liability"
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Tax calculation failed: {str(e)}")

