"""
ITD JSON Generator
Generate ITD-compliant JSON for ITR-1/2/3/4 submission to Income Tax portal
"""
from typing import Dict, Any
from datetime import datetime
import json
import uuid

class ITDJSONGenerator:
    """Generate ITD-compliant JSON for different ITR forms"""
    
    def __init__(self, assessment_year: str = "2024-25"):
        self.ay = assessment_year
    
    def generate_itr1(self, filing_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate ITR-1 (Sahaj) JSON
        For individuals with income from salary, one house property, other sources
        """
        personal_info = filing_data.get('personal_info', {})
        income = filing_data.get('income', {})
        deductions = filing_data.get('deductions', {})
        tax_calc = filing_data.get('tax_calc', {})
        tax_payments = filing_data.get('tax_payments', {})
        bank = filing_data.get('bank', {})
        verification = filing_data.get('verification', {})
        
        itr1_json = {
            "ITR": {
                "ITR1": {
                    "FormName": "ITR-1",
                    "Description": "For Individuals being a Resident (other than Not Ordinarily Resident)",
                    "AssessmentYear": self.ay,
                    "SchemaVer": "Ver1.0",
                    "FormVer": "Ver1.0"
                },
                "FilingStatus": {
                    "ReturnFileSec": "139(1)",
                    "FilingType": "Original",
                    "FiledUponAO": "N"
                },
                "PersonalInfo": {
                    "PAN": personal_info.get('pan', ''),
                    "FirstName": personal_info.get('name', '').split()[0],
                    "LastName": ' '.join(personal_info.get('name', '').split()[1:]) if len(personal_info.get('name', '').split()) > 1 else '',
                    "DOB": personal_info.get('dob', ''),
                    "Gender": personal_info.get('gender', 'M'),
                    "MobileNo": personal_info.get('mobile', ''),
                    "EmailAddress": personal_info.get('email', ''),
                    "ResidentialStatus": "Resident",
                    "Aadhaar": personal_info.get('aadhaar', ''),
                    "Address": {
                        "ResidenceNo": personal_info.get('address_line1', ''),
                        "RoadOrStreet": personal_info.get('address_line2', ''),
                        "LocalityOrArea": personal_info.get('city', ''),
                        "CityOrTownOrDistrict": personal_info.get('city', ''),
                        "StateCode": personal_info.get('state_code', '01'),
                        "PinCode": personal_info.get('pincode', '')
                    }
                },
                "IncomeDeductions": {
                    "GrossSalary": income.get('salary_gross', 0),
                    "Salary": income.get('salary_gross', 0),
                    "HouseProperty": income.get('house_property_rental', 0) - income.get('house_property_loan_interest', 0),
                    "IncomeOtherSources": income.get('other_sources_interest_savings', 0) + income.get('other_sources_dividend', 0),
                    "GrossTotalIncome": income.get('gross_total_income', 0),
                    "Deductions": {
                        "Section80C": deductions.get('sec_80c', 0),
                        "Section80D": deductions.get('sec_80d', 0),
                        "Section80TTA": deductions.get('sec_80tta', 0),
                        "TotalDeductions": deductions.get('total', 0)
                    },
                    "TotalIncome": tax_calc.get('total_income', 0)
                },
                "TaxComputation": {
                    "TotalIncome": tax_calc.get('total_income', 0),
                    "TaxPayable": tax_calc.get('base_tax', 0),
                    "Surcharge": tax_calc.get('surcharge', 0),
                    "EducationCess": tax_calc.get('cess', 0),
                    "GrossTaxLiability": tax_calc.get('tax_before_rebate', 0),
                    "Rebate87A": tax_calc.get('rebate_87a', 0),
                    "TotalTaxLiability": tax_calc.get('tax_liability', 0)
                },
                "TaxesPaid": {
                    "TDS": tax_payments.get('tds_salary', 0),
                    "TCS": tax_payments.get('tcs', 0),
                    "AdvanceTax": tax_payments.get('advance_tax_total', 0),
                    "SelfAssessmentTax": tax_payments.get('self_assessment_tax', 0)
                },
                "Refund": {
                    "RefundDue": tax_calc.get('refund_amount', 0) if tax_calc.get('is_refund') else 0,
                    "BankAccount": {
                        "IFSCCode": bank.get('ifsc_code', ''),
                        "BankName": bank.get('bank_name', ''),
                        "BankAccountNo": bank.get('account_number', ''),
                        "AccountType": bank.get('account_type', 'SB')
                    }
                },
                "Verification": {
                    "Declaration": {
                        "AssesseeVerName": personal_info.get('name', ''),
                        "FatherName": "",
                        "Capacity": verification.get('capacity', 'S'),
                        "Place": verification.get('place', ''),
                        "Date": verification.get('date', datetime.now().strftime('%Y-%m-%d'))
                    },
                    "EVerificationDetails": {
                        "EVerificationStatus": "Y",
                        "EVerificationMethod": "Aadhaar OTP"
                    }
                }
            }
        }
        
        return itr1_json
    
    def generate_itr3(self, filing_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate ITR-3 JSON
        For individuals/HUFs with income from business/profession
        """
        personal_info = filing_data.get('personal_info', {})
        business = filing_data.get('business', {})
        income = filing_data.get('income', {})
        deductions = filing_data.get('deductions', {})
        tax_calc = filing_data.get('tax_calc', {})
        tax_payments = filing_data.get('tax_payments', {})
        bank = filing_data.get('bank', {})
        verification = filing_data.get('verification', {})
        
        itr3_json = {
            "ITR": {
                "ITR3": {
                    "FormName": "ITR-3",
                    "Description": "For individuals and HUFs having income from profits and gains of business or profession",
                    "AssessmentYear": self.ay,
                    "SchemaVer": "Ver1.0",
                    "FormVer": "Ver1.0"
                },
                "FilingStatus": {
                    "ReturnFileSec": "139(1)",
                    "FilingType": "Original"
                },
                "PersonalInfo": self._build_personal_info(personal_info),
                "PartBProfitGainsBusiness": {
                    "NatureOfBusiness": business.get('nature_of_business', ''),
                    "NatureOfBusinessCode": business.get('nature_of_business_code', ''),
                    "Turnover": business.get('turnover', 0),
                    "GrossProfit": income.get('business_net_profit', 0),
                    "NetProfit": income.get('business_net_profit', 0)
                },
                "IncomeDeductions": {
                    "BusinessIncome": income.get('business_net_profit', 0),
                    "OtherSourcesIncome": income.get('other_sources_total', 0),
                    "GrossTotalIncome": income.get('gross_total_income', 0),
                    "Deductions": self._build_deductions(deductions),
                    "TotalIncome": tax_calc.get('total_income', 0)
                },
                "TaxComputation": self._build_tax_computation(tax_calc),
                "TaxesPaid": self._build_tax_payments(tax_payments),
                "Refund": self._build_refund(tax_calc, bank),
                "Verification": self._build_verification(personal_info, verification)
            }
        }
        
        return itr3_json
    
    def generate_itr4(self, filing_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate ITR-4 (Sugam) JSON
        For individuals/HUFs/firms (not LLP) with presumptive income
        """
        personal_info = filing_data.get('personal_info', {})
        business = filing_data.get('business', {})
        income = filing_data.get('income', {})
        deductions = filing_data.get('deductions', {})
        tax_calc = filing_data.get('tax_calc', {})
        tax_payments = filing_data.get('tax_payments', {})
        bank = filing_data.get('bank', {})
        verification = filing_data.get('verification', {})
        
        itr4_json = {
            "ITR": {
                "ITR4": {
                    "FormName": "ITR-4",
                    "Description": "For Individuals, HUFs and Firms (other than LLP) being a resident having total income upto Rs. 50 lakh and having income from business and profession which is computed under sections 44AD, 44ADA or 44AE",
                    "AssessmentYear": self.ay,
                    "SchemaVer": "Ver1.0",
                    "FormVer": "Ver1.0"
                },
                "FilingStatus": {
                    "ReturnFileSec": "139(1)",
                    "FilingType": "Original"
                },
                "PersonalInfo": self._build_personal_info(personal_info),
                "IncomeDetails": {
                    "BusinessIncomePresumptive": {
                        "Section44AD": {
                            "NatureOfBusiness": business.get('nature_of_business', ''),
                            "GrossTurnover": business.get('turnover', 0),
                            "DeclaredIncome": income.get('business_presumptive_income', 0)
                        } if business.get('presumptive_scheme') == '44AD' else None,
                        "Section44ADA": {
                            "GrossReceipts": business.get('turnover', 0),
                            "DeclaredIncome": income.get('business_presumptive_income', 0)
                        } if business.get('presumptive_scheme') == '44ADA' else None
                    },
                    "OtherSources": {
                        "InterestIncome": income.get('other_sources_interest_savings', 0),
                        "DividendIncome": income.get('other_sources_dividend', 0)
                    },
                    "GrossTotalIncome": income.get('gross_total_income', 0)
                },
                "Deductions": self._build_deductions(deductions),
                "TaxComputation": self._build_tax_computation(tax_calc),
                "TaxPaid": self._build_tax_payments(tax_payments),
                "BankDetails": [
                    {
                        "AccountNumber": bank.get('account_number', ''),
                        "IFSC": bank.get('ifsc_code', ''),
                        "BankName": bank.get('bank_name', ''),
                        "AccountType": bank.get('account_type', 'SB'),
                        "IsRefundAccount": True
                    }
                ],
                "Verification": self._build_verification(personal_info, verification)
            }
        }
        
        return itr4_json
    
    def _build_personal_info(self, personal_info: Dict) -> Dict:
        """Build PersonalInfo section"""
        return {
            "PAN": personal_info.get('pan', ''),
            "Name": personal_info.get('name', ''),
            "DOB": personal_info.get('dob', ''),
            "Gender": personal_info.get('gender', 'M'),
            "MobileNo": personal_info.get('mobile', ''),
            "EmailAddress": personal_info.get('email', ''),
            "AadharCardNo": personal_info.get('aadhaar', ''),
            "ResidentialStatus": personal_info.get('residential_status', 'Resident')
        }
    
    def _build_deductions(self, deductions: Dict) -> Dict:
        """Build Deductions section"""
        return {
            "Sec80C": deductions.get('sec_80c', 0),
            "Sec80D": deductions.get('sec_80d', 0),
            "Sec80E": deductions.get('sec_80e', 0),
            "Sec80G": deductions.get('sec_80g', 0),
            "Sec80TTA": deductions.get('sec_80tta', 0),
            "TotalDeductions": deductions.get('total', 0)
        }
    
    def _build_tax_computation(self, tax_calc: Dict) -> Dict:
        """Build TaxComputation section"""
        return {
            "TotalIncome": tax_calc.get('total_income', 0),
            "TaxPayable": tax_calc.get('base_tax', 0),
            "Surcharge": tax_calc.get('surcharge', 0),
            "Cess": tax_calc.get('cess', 0),
            "TotalTaxBeforeRebate": tax_calc.get('tax_before_rebate', 0),
            "Rebate87A": tax_calc.get('rebate_87a', 0),
            "TotalTaxLiability": tax_calc.get('tax_liability', 0)
        }
    
    def _build_tax_payments(self, tax_payments: Dict) -> Dict:
        """Build TaxPaid section"""
        return {
            "TDS": tax_payments.get('tds_total', 0),
            "TCS": tax_payments.get('tcs', 0),
            "AdvanceTax": tax_payments.get('advance_tax_total', 0),
            "SelfAssessmentTax": tax_payments.get('self_assessment_tax', 0)
        }
    
    def _build_refund(self, tax_calc: Dict, bank: Dict) -> Dict:
        """Build Refund section"""
        return {
            "RefundDue": tax_calc.get('refund_amount', 0) if tax_calc.get('is_refund') else 0,
            "BankAccount": {
                "IFSCCode": bank.get('ifsc_code', ''),
                "BankName": bank.get('bank_name', ''),
                "BankAccountNo": bank.get('account_number', ''),
                "AccountType": bank.get('account_type', 'SB')
            }
        }
    
    def _build_verification(self, personal_info: Dict, verification: Dict) -> Dict:
        """Build Verification section"""
        return {
            "Declaration": "I, the assessee, do hereby declare that what is stated above is true to the best of my knowledge and belief.",
            "Capacity": verification.get('capacity', 'Self'),
            "Place": verification.get('place', ''),
            "Date": verification.get('date', datetime.now().strftime('%Y-%m-%d')),
            "AssesseeVerName": personal_info.get('name', '')
        }
    
    def validate_json(self, itr_json: Dict) -> tuple[bool, list]:
        """
        Validate ITR JSON against basic rules
        Returns (is_valid, errors)
        """
        errors = []
        
        # Basic validation
        if not itr_json.get('ITR'):
            errors.append("Missing ITR root element")
        
        # Add more validations as needed
        
        return (len(errors) == 0, errors)
    
    def export_to_file(self, itr_json: Dict, filename: str):
        """Export ITR JSON to file"""
        with open(filename, 'w') as f:
            json.dump(itr_json, f, indent=2)
        
        return filename

