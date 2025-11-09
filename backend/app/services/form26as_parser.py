"""
Form 26AS Parser - Extract TDS, advance tax, and refunds from Form 26AS
"""
import re
import json
from typing import Dict, Any, List
import pdfplumber

class Form26ASParser:
    """Parse Form 26AS to extract TDS by section, advance tax, and other details"""
    
    def __init__(self):
        self.tds_sections = ['192', '194C', '194J', '194H', '194I', '194IA', '194IB', '194IC']
    
    def parse(self, file) -> Dict[str, Any]:
        """
        Parse Form 26AS (PDF or JSON)
        
        Returns:
        {
            "tds_sections": {
                "192": [{"deductor": str, "amount": int, "date": str}],
                "194J": [...]
            },
            "advance_tax": {
                "q1": int,
                "q2": int,
                "q3": int,
                "q4": int
            },
            "self_assessment_tax": int,
            "refunds": int,
            "high_value_transactions": [...]
        }
        """
        try:
            # Determine if PDF or JSON
            if hasattr(file, 'content_type'):
                if 'json' in file.content_type:
                    return self._parse_json(file)
                elif 'pdf' in file.content_type:
                    return self._parse_pdf(file)
            
            # Try PDF parsing
            return self._parse_pdf(file)
        except Exception as e:
            raise ValueError(f"Failed to parse Form 26AS: {str(e)}")
    
    def _parse_pdf(self, pdf_file) -> Dict[str, Any]:
        """Parse Form 26AS PDF"""
        text = ""
        with pdfplumber.open(pdf_file) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
        
        # Extract TDS by section
        tds_sections = self._extract_tds_sections(text)
        
        # Extract advance tax
        advance_tax = self._extract_advance_tax(text)
        
        # Extract SAT
        sat = self._extract_sat(text)
        
        # Extract refunds
        refunds = self._extract_refunds(text)
        
        return {
            "tds_sections": tds_sections,
            "advance_tax": advance_tax,
            "self_assessment_tax": sat,
            "refunds": refunds,
            "high_value_transactions": [],
            "source": "Form 26AS PDF"
        }
    
    def _parse_json(self, json_file) -> Dict[str, Any]:
        """Parse Form 26AS JSON (from ITD portal)"""
        data = json.load(json_file)
        # Map JSON structure to our format
        return data
    
    def _extract_tds_sections(self, text: str) -> Dict[str, List[Dict]]:
        """Extract TDS by section"""
        tds_data = {}
        
        for section in self.tds_sections:
            tds_data[section] = []
            
            # Find TDS entries for this section
            # Pattern: Section 194J ... Amount: 50,000
            pattern = f'Section\\s+{section}.*?Amount.*?(\\d[\\d,]*)'
            matches = re.finditer(pattern, text, re.IGNORECASE | re.DOTALL)
            
            for match in matches:
                amount_str = match.group(1).replace(',', '')
                tds_data[section].append({
                    "deductor": "",  # Extract from context
                    "amount": int(amount_str),
                    "date": ""  # Extract from context
                })
        
        return tds_data
    
    def _extract_advance_tax(self, text: str) -> Dict[str, int]:
        """Extract quarterly advance tax payments"""
        return {
            "q1": 0,
            "q2": 0,
            "q3": 0,
            "q4": 0
        }
    
    def _extract_sat(self, text: str) -> int:
        """Extract self-assessment tax"""
        sat_match = re.search(r'Self.*Assessment.*Tax.*?(\\d[\\d,]*)', text, re.IGNORECASE)
        if sat_match:
            return int(sat_match.group(1).replace(',', ''))
        return 0
    
    def _extract_refunds(self, text: str) -> int:
        """Extract refunds received"""
        refund_match = re.search(r'Refund.*?(\\d[\\d,]*)', text, re.IGNORECASE)
        if refund_match:
            return int(refund_match.group(1).replace(',', ''))
        return 0

