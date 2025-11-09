"""
Form 16 Parser - Extract salary and TDS details from Form 16 PDF
"""
import re
from typing import Dict, Any, Optional
from PyPDF2 import PdfReader
import pdfplumber

class Form16Parser:
    """Parse Form 16 to extract salary income and TDS details"""
    
    def __init__(self):
        self.patterns = {
            'pan': r'[A-Z]{5}[0-9]{4}[A-Z]{1}',
            'gross_salary': r'Gross\s+Salary.*?(\d[\d,]*)',
            'hra': r'HRA.*?(\d[\d,]*)',
            'tds': r'Tax\s+Deducted.*?(\d[\d,]*)',
        }
    
    def parse(self, pdf_file) -> Dict[str, Any]:
        """
        Parse Form 16 PDF and extract data
        
        Returns:
        {
            "employer": {"name": str, "pan": str, "tan": str},
            "employee": {"name": str, "pan": str},
            "salary": {
                "gross": int,
                "allowances": int,
                "hra": int,
                "perquisites": int
            },
            "deductions": {
                "80c": int,
                "80d": int
            },
            "tds": int
        }
        """
        try:
            # Extract text from PDF
            text = self._extract_text(pdf_file)
            
            # Parse salary details
            salary_data = self._parse_salary(text)
            
            # Parse TDS
            tds = self._parse_tds(text)
            
            # Parse deductions
            deductions = self._parse_deductions(text)
            
            # Parse employer/employee details
            employer = self._parse_employer(text)
            employee = self._parse_employee(text)
            
            return {
                "employer": employer,
                "employee": employee,
                "salary": salary_data,
                "deductions": deductions,
                "tds": tds,
                "source": "Form 16"
            }
        except Exception as e:
            raise ValueError(f"Failed to parse Form 16: {str(e)}")
    
    def _extract_text(self, pdf_file) -> str:
        """Extract text from PDF using pdfplumber (more reliable than PyPDF2)"""
        text = ""
        with pdfplumber.open(pdf_file) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
        return text
    
    def _parse_salary(self, text: str) -> Dict[str, int]:
        """Extract salary components"""
        # This is a simplified parser - real implementation needs to handle various Form 16 formats
        salary = {
            "gross": 0,
            "allowances": 0,
            "hra": 0,
            "perquisites": 0
        }
        
        # Extract gross salary
        gross_match = re.search(r'Gross\s+Salary.*?(\d[\d,]*)', text, re.IGNORECASE)
        if gross_match:
            salary["gross"] = int(gross_match.group(1).replace(',', ''))
        
        # Extract HRA
        hra_match = re.search(r'HRA.*?(\d[\d,]*)', text, re.IGNORECASE)
        if hra_match:
            salary["hra"] = int(hra_match.group(1).replace(',', ''))
        
        return salary
    
    def _parse_tds(self, text: str) -> int:
        """Extract TDS amount"""
        tds_match = re.search(r'Tax\s+Deducted.*?(\d[\d,]*)', text, re.IGNORECASE)
        if tds_match:
            return int(tds_match.group(1).replace(',', ''))
        return 0
    
    def _parse_deductions(self, text: str) -> Dict[str, int]:
        """Extract deduction details"""
        deductions = {
            "80c": 0,
            "80d": 0
        }
        
        # Extract 80C
        sec80c_match = re.search(r'Section\s+80C.*?(\d[\d,]*)', text, re.IGNORECASE)
        if sec80c_match:
            deductions["80c"] = int(sec80c_match.group(1).replace(',', ''))
        
        return deductions
    
    def _parse_employer(self, text: str) -> Dict[str, str]:
        """Extract employer details"""
        return {
            "name": "",  # Extract from PDF
            "pan": "",
            "tan": ""
        }
    
    def _parse_employee(self, text: str) -> Dict[str, str]:
        """Extract employee details"""
        pan_match = re.search(self.patterns['pan'], text)
        return {
            "name": "",
            "pan": pan_match.group(0) if pan_match else ""
        }

