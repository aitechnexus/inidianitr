"""
Comprehensive Tax Calculator for Indian Income Tax (AY 2024-25 & 2025-26)
Supports both New and Old tax regimes, surcharge, cess, and Section 87A rebate
"""
from typing import Dict, Any, Optional
from enum import Enum

class TaxRegime(str, Enum):
    OLD = "old"
    NEW = "new"

class EntityType(str, Enum):
    INDIVIDUAL = "individual"
    FIRM = "firm"
    LLP = "llp"
    COMPANY = "company"

class TaxCalculator:
    """Production-ready tax calculator for Indian Income Tax"""
    
    def __init__(self, assessment_year: str = "2024-25"):
        self.ay = assessment_year
        
        # Tax slabs for AY 2024-25 & 2025-26
        self.slabs_new = [
            (300000, 0),
            (700000, 0.05),
            (1000000, 0.10),
            (1200000, 0.15),
            (1500000, 0.20),
            (float('inf'), 0.30)
        ]
        
        self.slabs_old = [
            (250000, 0),
            (500000, 0.05),
            (1000000, 0.20),
            (float('inf'), 0.30)
        ]
    
    def calculate(
        self,
        gross_total_income: int,
        deductions: int = 0,
        regime: TaxRegime = TaxRegime.NEW,
        entity_type: EntityType = EntityType.INDIVIDUAL,
        age: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        Calculate tax liability
        
        Args:
            gross_total_income: Gross Total Income before deductions
            deductions: Total deductions (80C, 80D, etc.) - only for old regime
            regime: Tax regime (new or old)
            entity_type: Type of taxpayer
            age: Age of taxpayer (for senior citizen benefits)
        
        Returns:
            {
                "gross_total_income": int,
                "deductions": int,
                "total_income": int,
                "base_tax": int,
                "surcharge": int,
                "cess": int,
                "tax_before_rebate": int,
                "rebate_87a": int,
                "tax_liability": int,
                "effective_rate": float
            }
        """
        # Calculate total income (taxable income after deductions)
        if regime == TaxRegime.NEW:
            # New regime: No deductions allowed except 80CCD(2)
            total_income = gross_total_income
        else:
            # Old regime: Deductions allowed
            total_income = max(0, gross_total_income - deductions)
        
        # Calculate base tax based on entity type
        if entity_type == EntityType.FIRM or entity_type == EntityType.LLP:
            base_tax = self._calculate_firm_tax(total_income)
        elif entity_type == EntityType.COMPANY:
            base_tax = self._calculate_company_tax(total_income)
        else:
            # Individual/HUF
            if regime == TaxRegime.NEW:
                base_tax = self._calculate_tax_slabs(total_income, self.slabs_new)
            else:
                base_tax = self._calculate_tax_slabs(total_income, self.slabs_old, age)
        
        # Calculate surcharge
        surcharge = self._calculate_surcharge(total_income, base_tax)
        
        # Calculate cess (4% of tax + surcharge)
        cess = int((base_tax + surcharge) * 0.04)
        
        # Tax before rebate
        tax_before_rebate = base_tax + surcharge + cess
        
        # Calculate Section 87A rebate (only for old regime, income <= 5L)
        rebate_87a = 0
        if regime == TaxRegime.OLD and total_income <= 500000 and entity_type == EntityType.INDIVIDUAL:
            rebate_87a = min(12500, tax_before_rebate)
        elif regime == TaxRegime.NEW and total_income <= 700000 and entity_type == EntityType.INDIVIDUAL:
            rebate_87a = min(25000, tax_before_rebate)
        
        # Final tax liability
        tax_liability = max(0, tax_before_rebate - rebate_87a)
        
        # Calculate effective tax rate
        effective_rate = (tax_liability / gross_total_income * 100) if gross_total_income > 0 else 0
        
        return {
            "gross_total_income": gross_total_income,
            "deductions": deductions if regime == TaxRegime.OLD else 0,
            "total_income": total_income,
            "base_tax": base_tax,
            "surcharge": surcharge,
            "cess": cess,
            "tax_before_rebate": tax_before_rebate,
            "rebate_87a": rebate_87a,
            "tax_liability": tax_liability,
            "effective_rate": round(effective_rate, 2)
        }
    
    def _calculate_tax_slabs(self, income: int, slabs: list, age: Optional[int] = None) -> int:
        """Calculate tax using slab rates"""
        # Adjust basic exemption for senior citizens in old regime
        if age and age >= 60 and slabs == self.slabs_old:
            if age >= 80:
                # Super senior citizen: 5L exemption
                slabs = [(500000, 0)] + slabs[2:]
            else:
                # Senior citizen: 3L exemption
                slabs = [(300000, 0)] + slabs[1:]
        
        tax = 0
        prev_limit = 0
        
        for limit, rate in slabs:
            if income > limit:
                taxable = limit - prev_limit
                tax += int(taxable * rate)
                prev_limit = limit
            else:
                taxable = income - prev_limit
                tax += int(taxable * rate)
                break
        
        return tax
    
    def _calculate_surcharge(self, income: int, base_tax: int) -> int:
        """
        Calculate surcharge based on income
        
        Income Range          Surcharge
        50L - 1Cr             10%
        1Cr - 2Cr             15%
        2Cr - 5Cr             25%
        5Cr+                  37%
        """
        if income <= 5000000:
            return 0
        elif income <= 10000000:
            return int(base_tax * 0.10)
        elif income <= 20000000:
            return int(base_tax * 0.15)
        elif income <= 50000000:
            return int(base_tax * 0.25)
        else:
            return int(base_tax * 0.37)
    
    def _calculate_firm_tax(self, income: int) -> int:
        """Firm/LLP tax: 30% flat rate"""
        return int(income * 0.30)
    
    def _calculate_company_tax(self, income: int) -> int:
        """
        Company tax rates:
        - Domestic company (turnover < 400Cr): 25%
        - Domestic company (turnover >= 400Cr): 30%
        - Foreign company: 40%
        
        Using 25% as default for small businesses
        """
        return int(income * 0.25)
    
    def calculate_gst(self, gst_output: int, gst_input: int) -> Dict[str, int]:
        """
        Calculate GST liability (separate from income tax)
        
        Returns:
            {
                "gst_output": int,
                "gst_input": int,
                "gst_payable": int
            }
        """
        gst_payable = max(0, gst_output - gst_input)
        
        return {
            "gst_output": gst_output,
            "gst_input": gst_input,
            "gst_payable": gst_payable
        }
    
    def calculate_interest_234abc(
        self,
        tax_liability: int,
        advance_tax_paid: Dict[str, int],
        self_assessment_tax_date: Optional[str] = None
    ) -> Dict[str, int]:
        """
        Calculate interest under sections 234A, 234B, 234C
        
        234A: Interest for delay in filing return
        234B: Interest for default in payment of advance tax
        234C: Interest for deferment of advance tax
        
        Returns:
            {
                "interest_234a": int,
                "interest_234b": int,
                "interest_234c": int,
                "total_interest": int
            }
        """
        # Simplified calculation (production version needs actual dates)
        interest_234a = 0
        interest_234b = 0
        interest_234c = 0
        
        # 234B: If advance tax paid < 90% of tax liability
        total_advance_tax = sum(advance_tax_paid.values())
        if total_advance_tax < (tax_liability * 0.90):
            shortfall = tax_liability - total_advance_tax
            interest_234b = int(shortfall * 0.01 * 3)  # 1% per month for 3 months (simplified)
        
        return {
            "interest_234a": interest_234a,
            "interest_234b": interest_234b,
            "interest_234c": interest_234c,
            "total_interest": interest_234a + interest_234b + interest_234c
        }
    
    def calculate_balance_payable(
        self,
        tax_liability: int,
        tds_paid: int = 0,
        tcs_paid: int = 0,
        advance_tax_paid: int = 0,
        self_assessment_tax_paid: int = 0
    ) -> Dict[str, Any]:
        """
        Calculate balance tax payable/refundable
        
        Returns:
            {
                "tax_liability": int,
                "total_taxes_paid": int,
                "balance_payable": int,  # Positive = pay, Negative = refund
                "is_refund": bool
            }
        """
        total_paid = tds_paid + tcs_paid + advance_tax_paid + self_assessment_tax_paid
        balance = tax_liability - total_paid
        
        return {
            "tax_liability": tax_liability,
            "total_taxes_paid": total_paid,
            "balance_payable": balance,
            "is_refund": balance < 0,
            "refund_amount": abs(balance) if balance < 0 else 0
        }

