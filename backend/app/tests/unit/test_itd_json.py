"""
Unit tests for ITD JSON Generator
Tests ITR-1, ITR-3, ITR-4 JSON generation
"""
import pytest
from app.services.itd_json_generator import ITDJSONGenerator

class TestITDJSONGenerator:
    """Test ITD JSON generation for all ITR forms"""
    
    def setup_method(self):
        self.generator = ITDJSONGenerator(assessment_year="2024-25")
    
    # ITR-1 Tests
    
    def test_generate_itr1_basic(self):
        """Test basic ITR-1 JSON generation"""
        filing_data = {
            'personal_info': {
                'pan': 'ABCDE1234F',
                'name': 'John Doe',
                'dob': '1990-01-01',
                'gender': 'M',
                'mobile': '9876543210',
                'email': 'john@example.com',
                'aadhaar': '123456789012',
                'address_line1': '123 Main St',
                'city': 'Mumbai',
                'state': 'Maharashtra',
                'pincode': '400001'
            },
            'income': {
                'salary_gross': 500000,
                'gross_total_income': 500000
            },
            'deductions': {
                'sec_80c': 150000,
                'total': 150000
            },
            'tax_calc': {
                'total_income': 350000,
                'base_tax': 5000,
                'surcharge': 0,
                'cess': 200,
                'tax_before_rebate': 5200,
                'rebate_87a': 5200,
                'tax_liability': 0
            },
            'tax_payments': {
                'tds_salary': 5000
            },
            'bank': {
                'ifsc_code': 'SBIN0001234',
                'bank_name': 'State Bank of India',
                'account_number': '1234567890',
                'account_type': 'SB'
            },
            'verification': {
                'capacity': 'S',
                'place': 'Mumbai',
                'date': '2024-07-31'
            }
        }
        
        result = self.generator.generate_itr1(filing_data)
        
        # Validate structure
        assert 'ITR' in result
        assert 'ITR1' in result['ITR']
        assert 'PersonalInfo' in result['ITR']
        assert 'IncomeDeductions' in result['ITR']
        assert 'TaxComputation' in result['ITR']
        
        # Validate personal info
        assert result['ITR']['PersonalInfo']['PAN'] == 'ABCDE1234F'
        assert result['ITR']['PersonalInfo']['FirstName'] == 'John'
        
        # Validate income
        assert result['ITR']['IncomeDeductions']['GrossTotalIncome'] == 500000
        
        # Validate tax computation
        assert result['ITR']['TaxComputation']['TotalTaxLiability'] == 0
    
    # ITR-3 Tests
    
    def test_generate_itr3_business(self):
        """Test ITR-3 JSON generation for business income"""
        filing_data = {
            'personal_info': {
                'pan': 'ABCDE1234F',
                'name': 'Jane Smith',
                'dob': '1985-05-15',
                'gender': 'F',
                'mobile': '9876543210',
                'email': 'jane@example.com'
            },
            'business': {
                'nature_of_business': 'Consulting',
                'nature_of_business_code': '03001',
                'turnover': 2000000
            },
            'income': {
                'business_net_profit': 400000,
                'gross_total_income': 400000
            },
            'deductions': {
                'sec_80c': 150000,
                'total': 150000
            },
            'tax_calc': {
                'total_income': 250000,
                'base_tax': 0,
                'tax_liability': 0
            },
            'tax_payments': {},
            'bank': {
                'ifsc_code': 'HDFC0001234',
                'account_number': '9876543210'
            },
            'verification': {
                'capacity': 'S',
                'place': 'Delhi'
            }
        }
        
        result = self.generator.generate_itr3(filing_data)
        
        # Validate structure
        assert 'ITR' in result
        assert 'ITR3' in result['ITR']
        assert 'PartBProfitGainsBusiness' in result['ITR']
        
        # Validate business details
        assert result['ITR']['PartBProfitGainsBusiness']['NatureOfBusiness'] == 'Consulting'
        assert result['ITR']['PartBProfitGainsBusiness']['Turnover'] == 2000000
    
    # ITR-4 Tests
    
    def test_generate_itr4_presumptive(self):
        """Test ITR-4 JSON generation for presumptive income"""
        filing_data = {
            'personal_info': {
                'pan': 'ABCDE1234F',
                'name': 'Raj Kumar',
                'dob': '1980-03-20',
                'gender': 'M',
                'mobile': '9876543210',
                'email': 'raj@example.com'
            },
            'business': {
                'nature_of_business': 'Trading',
                'turnover': 1500000,
                'presumptive_scheme': '44AD'
            },
            'income': {
                'business_presumptive_income': 120000,  # 8% of turnover
                'gross_total_income': 120000
            },
            'deductions': {
                'sec_80c': 50000,
                'total': 50000
            },
            'tax_calc': {
                'total_income': 70000,
                'base_tax': 0,
                'tax_liability': 0
            },
            'tax_payments': {},
            'bank': {
                'ifsc_code': 'ICIC0001234',
                'account_number': '1122334455'
            },
            'verification': {
                'capacity': 'S',
                'place': 'Bangalore'
            }
        }
        
        result = self.generator.generate_itr4(filing_data)
        
        # Validate structure
        assert 'ITR' in result
        assert 'ITR4' in result['ITR']
        assert 'IncomeDetails' in result['ITR']
        
        # Validate presumptive income
        assert result['ITR']['IncomeDetails']['BusinessIncomePresumptive'] is not None
    
    # Validation Tests
    
    def test_validate_json_valid(self):
        """Test JSON validation with valid data"""
        valid_json = {
            'ITR': {
                'ITR1': {},
                'PersonalInfo': {
                    'PAN': 'ABCDE1234F',
                    'Aadhaar': '123456789012'
                },
                'IncomeDeductions': {
                    'GrossTotalIncome': 500000
                },
                'TaxComputation': {
                    'TotalIncome': 350000
                }
            }
        }
        
        is_valid, errors = self.generator.validate_json(valid_json)
        assert is_valid == True
        assert len(errors) == 0
    
    def test_validate_json_missing_itr(self):
        """Test JSON validation with missing ITR root"""
        invalid_json = {
            'PersonalInfo': {}
        }
        
        is_valid, errors = self.generator.validate_json(invalid_json)
        assert is_valid == False
        assert len(errors) > 0
    
    # Helper Methods Tests
    
    def test_build_personal_info(self):
        """Test personal info builder"""
        personal_info = {
            'pan': 'ABCDE1234F',
            'name': 'Test User',
            'dob': '1990-01-01',
            'gender': 'M',
            'mobile': '9876543210',
            'email': 'test@example.com',
            'aadhaar': '123456789012',
            'residential_status': 'Resident'
        }
        
        result = self.generator._build_personal_info(personal_info)
        
        assert result['PAN'] == 'ABCDE1234F'
        assert result['Name'] == 'Test User'
        assert result['DOB'] == '1990-01-01'
    
    def test_build_deductions(self):
        """Test deductions builder"""
        deductions = {
            'sec_80c': 150000,
            'sec_80d': 25000,
            'sec_80e': 50000,
            'sec_80g': 10000,
            'sec_80tta': 10000,
            'total': 245000
        }
        
        result = self.generator._build_deductions(deductions)
        
        assert result['Sec80C'] == 150000
        assert result['Sec80D'] == 25000
        assert result['TotalDeductions'] == 245000
    
    def test_build_tax_computation(self):
        """Test tax computation builder"""
        tax_calc = {
            'total_income': 500000,
            'base_tax': 25000,
            'surcharge': 0,
            'cess': 1000,
            'tax_before_rebate': 26000,
            'rebate_87a': 0,
            'tax_liability': 26000
        }
        
        result = self.generator._build_tax_computation(tax_calc)
        
        assert result['TotalIncome'] == 500000
        assert result['TaxPayable'] == 25000
        assert result['TotalTaxLiability'] == 26000

if __name__ == '__main__':
    pytest.main([__file__, '-v'])

