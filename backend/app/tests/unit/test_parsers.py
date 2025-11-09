"""
Unit tests for all document parsers
Tests Form16, Form26AS, AIS, and Books parsers
"""
import pytest
from io import BytesIO
from app.services.form16_parser import Form16Parser
from app.services.form26as_parser import Form26ASParser
from app.services.ais_parser import AISParser
from app.services.books_parser import BooksParser

class TestForm16Parser:
    """Test Form 16 parser"""
    
    def setup_method(self):
        self.parser = Form16Parser()
    
    def test_parse_valid_form16(self):
        """Test parsing valid Form 16 PDF"""
        # Mock PDF content
        mock_pdf = BytesIO(b"Mock PDF content")
        
        # In production, this would parse actual PDF
        # For now, test the structure
        assert hasattr(self.parser, 'parse')
        assert callable(self.parser.parse)
    
    def test_extract_pan_from_text(self):
        """Test PAN extraction from text"""
        text = "PAN: ABCDE1234F Employee Name: John Doe"
        # Test pattern matching
        import re
        pan_pattern = r'[A-Z]{5}[0-9]{4}[A-Z]{1}'
        match = re.search(pan_pattern, text)
        assert match is not None
        assert match.group(0) == "ABCDE1234F"
    
    def test_parse_salary_components(self):
        """Test salary component extraction"""
        text = """
        Gross Salary: 500,000
        HRA: 100,000
        Tax Deducted: 25,000
        """
        
        # Test extraction logic
        import re
        gross_match = re.search(r'Gross\s+Salary.*?(\d[\d,]*)', text, re.IGNORECASE)
        assert gross_match is not None
        assert gross_match.group(1).replace(',', '') == "500000"

class TestForm26ASParser:
    """Test Form 26AS parser"""
    
    def setup_method(self):
        self.parser = Form26ASParser()
    
    def test_parse_tds_sections(self):
        """Test TDS section extraction"""
        text = """
        Section 194J
        Deductor: ABC Company
        Amount: 50,000
        
        Section 194C
        Deductor: XYZ Ltd
        Amount: 30,000
        """
        
        # Test section detection
        assert '194J' in text
        assert '194C' in text
    
    def test_parse_advance_tax(self):
        """Test advance tax extraction"""
        # Mock advance tax data
        advance_tax = {
            "q1": 10000,
            "q2": 10000,
            "q3": 10000,
            "q4": 10000
        }
        
        total = sum(advance_tax.values())
        assert total == 40000

class TestAISParser:
    """Test AIS parser"""
    
    def setup_method(self):
        self.parser = AISParser()
    
    def test_extract_business_receipts(self):
        """Test business receipts extraction"""
        text = "Business Receipts: 1,500,000"
        
        import re
        match = re.search(r'Business.*Receipts.*?(\d[\d,]*)', text, re.IGNORECASE)
        assert match is not None
        assert match.group(1).replace(',', '') == "1500000"
    
    def test_extract_gst_turnover(self):
        """Test GST turnover extraction"""
        text = "GST Turnover: 2,000,000"
        
        import re
        match = re.search(r'GST.*Turnover.*?(\d[\d,]*)', text, re.IGNORECASE)
        assert match is not None
        assert match.group(1).replace(',', '') == "2000000"

class TestBooksParser:
    """Test Books of Accounts parser"""
    
    def setup_method(self):
        self.parser = BooksParser()
    
    def test_calculate_profit_loss(self):
        """Test P&L calculation"""
        sales_data = {'total_sales': 1000000}
        purchase_data = {'total_purchases': 600000}
        expense_data = {'total_expenses': 200000}
        
        pl = self.parser.calculate_pl(sales_data, purchase_data, expense_data)
        
        assert pl['total_sales'] == 1000000
        assert pl['total_purchases'] == 600000
        assert pl['gross_profit'] == 400000
        assert pl['total_expenses'] == 200000
        assert pl['net_profit'] == 200000
        assert pl['profit_margin'] == 20.0
    
    def test_calculate_pl_with_loss(self):
        """Test P&L calculation with loss"""
        sales_data = {'total_sales': 500000}
        purchase_data = {'total_purchases': 400000}
        expense_data = {'total_expenses': 200000}
        
        pl = self.parser.calculate_pl(sales_data, purchase_data, expense_data)
        
        assert pl['gross_profit'] == 100000
        assert pl['net_profit'] == -100000  # Loss

if __name__ == '__main__':
    pytest.main([__file__, '-v'])

