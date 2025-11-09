"""
Integration test for complete filing flow
Tests: Register → Create Filing → Add Data → Calculate Tax → Export JSON
"""
import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
class TestFilingFlow:
    """Test complete filing flow end-to-end"""
    
    async def test_complete_itr1_filing_flow(self):
        """Test complete ITR-1 filing from start to finish"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Step 1: Register user
            register_data = {
                "name": "Test User ITR1",
                "email": "itr1@example.com",
                "password": "SecurePassword123"
            }
            
            response = await client.post("/auth/register", json=register_data)
            assert response.status_code == 200
            
            auth_data = response.json()
            token = auth_data["token"]
            headers = {"Authorization": f"Bearer {token}"}
            
            # Step 2: Create filing
            filing_data = {
                "ay": "2024-25",
                "form": "ITR1",
                "regime": "new",
                "filing_mode": "questionnaire"
            }
            
            response = await client.post("/filings", json=filing_data, headers=headers)
            assert response.status_code in [200, 201]
            
            filing = response.json()
            filing_id = filing.get("id") or filing.get("filing_id")
            
            # Step 3: Add income details
            income_data = {
                "salary_gross": 500000,
                "salary_hra": 100000,
                "other_sources_interest_savings": 5000
            }
            
            response = await client.post(
                f"/income/{filing_id}",
                json=income_data,
                headers=headers
            )
            assert response.status_code in [200, 201]
            
            # Step 4: Add deductions
            deductions_data = {
                "sec_80c_lic": 50000,
                "sec_80c_ppf": 50000,
                "sec_80d_self": 25000
            }
            
            response = await client.post(
                f"/deductions/{filing_id}",
                json=deductions_data,
                headers=headers
            )
            assert response.status_code in [200, 201]
            
            # Step 5: Add tax payments
            tax_payments_data = {
                "tds_salary": 10000
            }
            
            response = await client.post(
                f"/taxpayments/{filing_id}",
                json=tax_payments_data,
                headers=headers
            )
            assert response.status_code in [200, 201]
            
            # Step 6: Calculate tax
            calc_data = {
                "assessmentYear": "2024-25",
                "form": "ITR1",
                "regime": "new",
                "data": {
                    "grossTotalIncome": 405000,
                    "deductions": 125000
                }
            }
            
            response = await client.post(
                f"/taxcalc/{filing_id}/calculate",
                json=calc_data,
                headers=headers
            )
            assert response.status_code == 200
            
            calc_result = response.json()
            assert "tax_liability" in calc_result or "taxLiability" in calc_result
            
            # Step 7: Export JSON
            response = await client.post(
                f"/exports/{filing_id}/json",
                headers=headers
            )
            assert response.status_code == 200
    
    async def test_complete_itr4_filing_flow(self):
        """Test complete ITR-4 filing (presumptive taxation)"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Step 1: Register user
            register_data = {
                "name": "Test User ITR4",
                "email": "itr4@example.com",
                "password": "SecurePassword123"
            }
            
            response = await client.post("/auth/register", json=register_data)
            assert response.status_code == 200
            
            auth_data = response.json()
            token = auth_data["token"]
            headers = {"Authorization": f"Bearer {token}"}
            
            # Step 2: Create filing
            filing_data = {
                "ay": "2024-25",
                "form": "ITR4",
                "regime": "new",
                "filing_mode": "questionnaire"
            }
            
            response = await client.post("/filings", json=filing_data, headers=headers)
            assert response.status_code in [200, 201]
            
            filing = response.json()
            filing_id = filing.get("id") or filing.get("filing_id")
            
            # Step 3: Add business profile
            business_data = {
                "entity_type": "Sole Proprietorship",
                "nature_of_business": "Trading",
                "turnover": 1500000,
                "is_presumptive": True,
                "presumptive_scheme": "44AD",
                "presumptive_rate": 8
            }
            
            response = await client.post(
                f"/business/{filing_id}/profile",
                json=business_data,
                headers=headers
            )
            assert response.status_code in [200, 201]
            
            # Step 4: Add income (presumptive)
            income_data = {
                "business_presumptive_income": 120000  # 8% of 15L
            }
            
            response = await client.post(
                f"/income/{filing_id}",
                json=income_data,
                headers=headers
            )
            assert response.status_code in [200, 201]
            
            # Step 5: Calculate tax
            calc_data = {
                "assessmentYear": "2024-25",
                "form": "ITR4",
                "regime": "new",
                "data": {
                    "grossTotalIncome": 120000
                }
            }
            
            response = await client.post(
                f"/taxcalc/{filing_id}/calculate",
                json=calc_data,
                headers=headers
            )
            assert response.status_code == 200

if __name__ == '__main__':
    pytest.main([__file__, '-v', '--asyncio-mode=auto'])

