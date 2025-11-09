"""
AIS (Annual Information Statement) Parser
Extract business receipts, professional fees, interest, dividends, GST turnover, and cash deposits
"""
import re
from typing import Dict, Any
import pdfplumber
import json

class AISParser:
    """Parse AIS to extract comprehensive income information"""
    
    def parse(self, file) -> Dict[str, Any]:
        """
        Parse AIS (PDF or JSON from ITD portal)
        
        Returns:
        {
            "business_receipts": int,
            "business_receipts_details": [...],
            "professional_fees": int,
            "professional_fees_details": [...],
            "interest_income_savings": int,
            "interest_income_deposits": int,
            "dividend_income": int,
            "gst_turnover": int,
            "cash_deposits": int,
            "other_transactions": [...]
        }
        """
        try:
            # Determine file type
            if hasattr(file, 'content_type'):
                if 'json' in file.content_type:
                    return self._parse_json(file)
            
            return self._parse_pdf(file)
        except Exception as e:
            raise ValueError(f"Failed to parse AIS: {str(e)}")
    
    def _parse_pdf(self, pdf_file) -> Dict[str, Any]:
        """Parse AIS PDF"""
        text = ""
        with pdfplumber.open(pdf_file) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
        
        return {
            "business_receipts": self._extract_business_receipts(text),
            "business_receipts_details": [],
            "professional_fees": self._extract_professional_fees(text),
            "professional_fees_details": [],
            "interest_income_savings": self._extract_interest_savings(text),
            "interest_income_deposits": self._extract_interest_deposits(text),
            "dividend_income": self._extract_dividends(text),
            "gst_turnover": self._extract_gst_turnover(text),
            "cash_deposits": self._extract_cash_deposits(text),
            "other_transactions": [],
            "source": "AIS PDF"
        }
    
    def _parse_json(self, json_file) -> Dict[str, Any]:
        """Parse AIS JSON from ITD portal"""
        data = json.load(json_file)
        # Map ITD JSON structure to our format
        return data
    
    def _extract_business_receipts(self, text: str) -> int:
        """Extract business receipts reported by customers"""
        pattern = r'Business.*Receipts.*?(\d[\d,]*)'
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return int(match.group(1).replace(',', ''))
        return 0
    
    def _extract_professional_fees(self, text: str) -> int:
        """Extract professional fees"""
        pattern = r'Professional.*Fees.*?(\d[\d,]*)'
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return int(match.group(1).replace(',', ''))
        return 0
    
    def _extract_interest_savings(self, text: str) -> int:
        """Extract interest from savings accounts"""
        pattern = r'Interest.*Savings.*?(\d[\d,]*)'
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return int(match.group(1).replace(',', ''))
        return 0
    
    def _extract_interest_deposits(self, text: str) -> int:
        """Extract interest from fixed deposits"""
        pattern = r'Interest.*Deposit.*?(\d[\d,]*)'
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return int(match.group(1).replace(',', ''))
        return 0
    
    def _extract_dividends(self, text: str) -> int:
        """Extract dividend income"""
        pattern = r'Dividend.*?(\d[\d,]*)'
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return int(match.group(1).replace(',', ''))
        return 0
    
    def _extract_gst_turnover(self, text: str) -> int:
        """Extract GST turnover"""
        pattern = r'GST.*Turnover.*?(\d[\d,]*)'
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return int(match.group(1).replace(',', ''))
        return 0
    
    def _extract_cash_deposits(self, text: str) -> int:
        """Extract cash deposits"""
        pattern = r'Cash.*Deposit.*?(\d[\d,]*)'
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return int(match.group(1).replace(',', ''))
        return 0

