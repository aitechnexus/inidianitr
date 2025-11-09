"""
Unit tests for Tax Calculator
Test all tax calculation scenarios: new/old regime, surcharge, cess, rebate 87A
"""
import pytest
from app.services.tax_calculator import TaxCalculator, TaxRegime, EntityType

class TestTaxCalculator:
    """Test tax calculator with various scenarios"""
    
    def setup_method(self):
        """Setup test fixtures"""
        self.calculator = TaxCalculator(assessment_year="2024-25")
    
    # New Regime Tests
    
    def test_new_regime_below_3_lakh(self):
        """Test new regime with income below ₹3L (no tax)"""
        result = self.calculator.calculate(
            gross_total_income=250000,
            regime=TaxRegime.NEW
        )
        
        assert result['total_income'] == 250000
        assert result['base_tax'] == 0
        assert result['tax_liability'] == 0
    
    def test_new_regime_3_to_7_lakh(self):
        """Test new regime with income ₹3-7L (5% on amount above ₹3L)"""
        result = self.calculator.calculate(
            gross_total_income=500000,
            regime=TaxRegime.NEW
        )
        
        # Tax = 5% of (5L - 3L) = 5% of 2L = 10,000
        assert result['base_tax'] == 10000
        # Cess = 4% of 10,000 = 400
        assert result['cess'] == 400
        assert result['tax_liability'] == 10400
    
    def test_new_regime_rebate_87a(self):
        """Test Section 87A rebate in new regime (income <= 7L)"""
        result = self.calculator.calculate(
            gross_total_income=700000,
            regime=TaxRegime.NEW
        )
        
        # Tax = 5% of 4L = 20,000
        # Cess = 4% of 20,000 = 800
        # Total before rebate = 20,800
        # Rebate 87A = min(25,000, 20,800) = 20,800
        # Final tax = 0
        assert result['rebate_87a'] == 20800
        assert result['tax_liability'] == 0
    
    # Old Regime Tests
    
    def test_old_regime_with_deductions(self):
        """Test old regime with deductions"""
        result = self.calculator.calculate(
            gross_total_income=600000,
            deductions=150000,
            regime=TaxRegime.OLD
        )
        
        # Total income = 6L - 1.5L = 4.5L
        # Tax = 5% of (4.5L - 2.5L) = 5% of 2L = 10,000
        assert result['total_income'] == 450000
        assert result['base_tax'] == 10000
    
    def test_old_regime_rebate_87a(self):
        """Test Section 87A rebate in old regime (income <= 5L)"""
        result = self.calculator.calculate(
            gross_total_income=500000,
            deductions=0,
            regime=TaxRegime.OLD
        )
        
        # Tax = 5% of (5L - 2.5L) = 5% of 2.5L = 12,500
        # Cess = 4% of 12,500 = 500
        # Total before rebate = 13,000
        # Rebate 87A = min(12,500, 13,000) = 12,500
        # Final tax = 13,000 - 12,500 = 500 (cess only)
        assert result['rebate_87a'] == 12500
        assert result['tax_liability'] == 500
    
    # Surcharge Tests
    
    def test_surcharge_50_lakh_to_1_crore(self):
        """Test 10% surcharge for income ₹50L-1Cr"""
        result = self.calculator.calculate(
            gross_total_income=7500000,  # 75 lakh
            regime=TaxRegime.NEW
        )
        
        # Surcharge should be 10% of base tax
        assert result['surcharge'] > 0
        assert result['surcharge'] == int(result['base_tax'] * 0.10)
    
    def test_surcharge_1_to_2_crore(self):
        """Test 15% surcharge for income ₹1-2Cr"""
        result = self.calculator.calculate(
            gross_total_income=15000000,  # 1.5 crore
            regime=TaxRegime.NEW
        )
        
        # Surcharge should be 15% of base tax
        assert result['surcharge'] == int(result['base_tax'] * 0.15)
    
    # Entity Type Tests
    
    def test_firm_tax_30_percent(self):
        """Test firm/LLP tax at 30% flat rate"""
        result = self.calculator.calculate(
            gross_total_income=1000000,
            regime=TaxRegime.NEW,
            entity_type=EntityType.FIRM
        )
        
        # Tax = 30% of 10L = 3,00,000
        assert result['base_tax'] == 300000
    
    def test_company_tax_25_percent(self):
        """Test company tax at 25% (small company)"""
        result = self.calculator.calculate(
            gross_total_income=1000000,
            regime=TaxRegime.NEW,
            entity_type=EntityType.COMPANY
        )
        
        # Tax = 25% of 10L = 2,50,000
        assert result['base_tax'] == 250000
    
    # GST Tests
    
    def test_gst_calculation(self):
        """Test GST payable calculation"""
        gst_result = self.calculator.calculate_gst(
            gst_output=500000,
            gst_input=300000
        )
        
        assert gst_result['gst_payable'] == 200000
        assert gst_result['gst_output'] == 500000
        assert gst_result['gst_input'] == 300000
    
    # Balance Payable Tests
    
    def test_balance_payable_refund(self):
        """Test balance payable when refund is due"""
        balance = self.calculator.calculate_balance_payable(
            tax_liability=10000,
            tds_paid=15000
        )
        
        assert balance['balance_payable'] == -5000
        assert balance['is_refund'] == True
        assert balance['refund_amount'] == 5000
    
    def test_balance_payable_tax_due(self):
        """Test balance payable when tax is due"""
        balance = self.calculator.calculate_balance_payable(
            tax_liability=50000,
            tds_paid=30000,
            advance_tax_paid=10000
        )
        
        assert balance['balance_payable'] == 10000
        assert balance['is_refund'] == False
    
    # Edge Cases
    
    def test_zero_income(self):
        """Test with zero income"""
        result = self.calculator.calculate(
            gross_total_income=0,
            regime=TaxRegime.NEW
        )
        
        assert result['tax_liability'] == 0
    
    def test_very_high_income(self):
        """Test with very high income (37% surcharge)"""
        result = self.calculator.calculate(
            gross_total_income=100000000,  # 10 crore
            regime=TaxRegime.NEW
        )
        
        # Surcharge should be 37%
        assert result['surcharge'] == int(result['base_tax'] * 0.37)

if __name__ == '__main__':
    pytest.main([__file__, '-v'])

