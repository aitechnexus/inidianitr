"""
Pytest configuration and fixtures
Shared fixtures for all tests
"""
import pytest
from httpx import AsyncClient
from app.main import app
from app.database import Base, engine
from sqlalchemy.orm import sessionmaker

# Test database session
TestSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="session")
def test_db():
    """Create test database tables"""
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def db_session(test_db):
    """Get database session for tests"""
    session = TestSessionLocal()
    try:
        yield session
    finally:
        session.close()

@pytest.fixture
async def async_client():
    """Get async HTTP client for API tests"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        yield client

@pytest.fixture
def sample_user_data():
    """Sample user registration data"""
    return {
        "name": "Test User",
        "email": "test@example.com",
        "password": "SecurePassword123"
    }

@pytest.fixture
def sample_filing_data():
    """Sample filing data"""
    return {
        "ay": "2024-25",
        "form": "ITR1",
        "regime": "new",
        "filing_mode": "questionnaire"
    }

@pytest.fixture
def sample_income_data():
    """Sample income data"""
    return {
        "salary_gross": 500000,
        "salary_hra": 100000,
        "other_sources_interest_savings": 5000
    }

@pytest.fixture
def sample_deductions_data():
    """Sample deductions data"""
    return {
        "sec_80c_lic": 50000,
        "sec_80c_ppf": 50000,
        "sec_80d_self": 25000
    }

@pytest.fixture
def sample_business_data():
    """Sample business profile data"""
    return {
        "entity_type": "Sole Proprietorship",
        "nature_of_business": "Trading",
        "turnover": 1500000,
        "is_presumptive": True,
        "presumptive_scheme": "44AD"
    }

@pytest.fixture
async def authenticated_client(async_client, sample_user_data):
    """Get authenticated client with JWT token"""
    # Register user
    response = await async_client.post("/auth/register", json=sample_user_data)
    token = response.json()["token"]
    
    # Set authorization header
    async_client.headers["Authorization"] = f"Bearer {token}"
    
    return async_client, token

@pytest.fixture
def mock_pdf_file():
    """Mock PDF file for testing"""
    from io import BytesIO
    pdf_content = b"%PDF-1.4\nMock PDF content for testing"
    return BytesIO(pdf_content)

@pytest.fixture
def mock_excel_file():
    """Mock Excel file for testing"""
    from io import BytesIO
    excel_content = b"Mock Excel content for testing"
    return BytesIO(excel_content)

