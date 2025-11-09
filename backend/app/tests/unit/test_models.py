"""
Unit tests for database models
Tests model creation, relationships, and constraints
"""
import pytest
from app.models.user import User, ResidentialStatus, Gender
from app.models.filing import Filing, ITRForm, TaxRegime, FilingStatus, FilingMode
from app.models.business import BusinessProfile, EntityType, PresumptiveScheme
from app.models.income import IncomeDetails
from app.models.deductions import Deductions
from app.models.tax_payments import TaxPayments
from app.models.bank import BankAccount, AccountType
from app.models.verification import FilingVerification, VerificationCapacity
import uuid

class TestUserModel:
    """Test User model"""
    
    def test_create_user(self):
        """Test creating a user"""
        user = User(
            name="Test User",
            email="test@example.com",
            password_hash="hashed_password",
            pan="ABCDE1234F",
            dob="1990-01-01",
            gender=Gender.MALE,
            mobile="9876543210",
            residential_status=ResidentialStatus.RESIDENT
        )
        
        assert user.name == "Test User"
        assert user.email == "test@example.com"
        assert user.pan == "ABCDE1234F"
        assert user.gender == Gender.MALE
    
    def test_user_enums(self):
        """Test user enum values"""
        assert ResidentialStatus.RESIDENT == "Resident"
        assert ResidentialStatus.NON_RESIDENT == "Non-Resident"
        assert ResidentialStatus.RNOR == "Resident but Not Ordinarily Resident"
        
        assert Gender.MALE == "Male"
        assert Gender.FEMALE == "Female"
        assert Gender.OTHER == "Other"

class TestFilingModel:
    """Test Filing model"""
    
    def test_create_filing(self):
        """Test creating a filing"""
        filing = Filing(
            user_id=uuid.uuid4(),
            ay="2024-25",
            form=ITRForm.ITR1,
            regime=TaxRegime.NEW,
            status=FilingStatus.DRAFT,
            filing_mode=FilingMode.QUESTIONNAIRE
        )
        
        assert filing.ay == "2024-25"
        assert filing.form == ITRForm.ITR1
        assert filing.regime == TaxRegime.NEW
        assert filing.status == FilingStatus.DRAFT
    
    def test_filing_enums(self):
        """Test filing enum values"""
        assert ITRForm.ITR1 == "ITR1"
        assert ITRForm.ITR3 == "ITR3"
        assert ITRForm.ITR4 == "ITR4"
        
        assert TaxRegime.OLD == "old"
        assert TaxRegime.NEW == "new"
        
        assert FilingStatus.DRAFT == "draft"
        assert FilingStatus.CALCULATED == "calculated"
        assert FilingStatus.EXPORTED == "exported"
        
        assert FilingMode.QUESTIONNAIRE == "questionnaire"
        assert FilingMode.UPLOAD == "upload"
        assert FilingMode.HYBRID == "hybrid"

class TestBusinessProfileModel:
    """Test BusinessProfile model"""
    
    def test_create_business_profile(self):
        """Test creating a business profile"""
        profile = BusinessProfile(
            filing_id=uuid.uuid4(),
            entity_type=EntityType.SOLE_PROPRIETORSHIP,
            nature_of_business="Trading",
            turnover=1500000,
            is_presumptive=True,
            presumptive_scheme=PresumptiveScheme.SECTION_44AD,
            presumptive_rate=8
        )
        
        assert profile.entity_type == EntityType.SOLE_PROPRIETORSHIP
        assert profile.turnover == 1500000
        assert profile.is_presumptive == True
        assert profile.presumptive_rate == 8
    
    def test_business_enums(self):
        """Test business enum values"""
        assert EntityType.INDIVIDUAL == "Individual"
        assert EntityType.SOLE_PROPRIETORSHIP == "Sole Proprietorship"
        assert EntityType.LLP == "LLP"
        
        assert PresumptiveScheme.SECTION_44AD == "44AD"
        assert PresumptiveScheme.SECTION_44ADA == "44ADA"
        assert PresumptiveScheme.NONE == "None"

class TestIncomeDetailsModel:
    """Test IncomeDetails model"""
    
    def test_create_income_details(self):
        """Test creating income details"""
        income = IncomeDetails(
            filing_id=uuid.uuid4(),
            salary_gross=500000,
            salary_hra=100000,
            business_gross_receipts=1000000,
            business_expenses=600000,
            other_sources_interest_savings=5000
        )
        
        assert income.salary_gross == 500000
        assert income.salary_hra == 100000
        assert income.business_gross_receipts == 1000000

class TestDeductionsModel:
    """Test Deductions model"""
    
    def test_create_deductions(self):
        """Test creating deductions"""
        deductions = Deductions(
            filing_id=uuid.uuid4(),
            sec_80c_lic=50000,
            sec_80c_ppf=50000,
            sec_80d_self=25000,
            sec_80tta=10000
        )
        
        assert deductions.sec_80c_lic == 50000
        assert deductions.sec_80c_ppf == 50000
        assert deductions.sec_80d_self == 25000

class TestTaxPaymentsModel:
    """Test TaxPayments model"""
    
    def test_create_tax_payments(self):
        """Test creating tax payments"""
        payments = TaxPayments(
            filing_id=uuid.uuid4(),
            tds_salary=25000,
            tds_194j_professional=10000,
            advance_tax_q1=5000,
            advance_tax_q2=5000,
            self_assessment_tax=1000
        )
        
        assert payments.tds_salary == 25000
        assert payments.tds_194j_professional == 10000
        assert payments.advance_tax_q1 == 5000

class TestBankAccountModel:
    """Test BankAccount model"""
    
    def test_create_bank_account(self):
        """Test creating bank account"""
        account = BankAccount(
            user_id=uuid.uuid4(),
            account_number="1234567890",
            ifsc_code="SBIN0001234",
            account_type=AccountType.SAVINGS,
            bank_name="State Bank of India",
            is_primary_refund=True
        )
        
        assert account.account_number == "1234567890"
        assert account.ifsc_code == "SBIN0001234"
        assert account.account_type == AccountType.SAVINGS
        assert account.is_primary_refund == True
    
    def test_account_type_enum(self):
        """Test account type enum"""
        assert AccountType.SAVINGS == "Savings"
        assert AccountType.CURRENT == "Current"

class TestFilingVerificationModel:
    """Test FilingVerification model"""
    
    def test_create_verification(self):
        """Test creating verification"""
        verification = FilingVerification(
            filing_id=uuid.uuid4(),
            declaration_accepted=True,
            capacity=VerificationCapacity.SELF,
            place_of_filing="Mumbai"
        )
        
        assert verification.declaration_accepted == True
        assert verification.capacity == VerificationCapacity.SELF
        assert verification.place_of_filing == "Mumbai"
    
    def test_verification_capacity_enum(self):
        """Test verification capacity enum"""
        assert VerificationCapacity.SELF == "Self"
        assert VerificationCapacity.REPRESENTATIVE == "Representative"

if __name__ == '__main__':
    pytest.main([__file__, '-v'])

