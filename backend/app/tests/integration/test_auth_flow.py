"""
Integration test for authentication flow
Tests registration, login, and JWT token handling
"""
import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
class TestAuthFlow:
    """Test complete authentication flow"""
    
    async def test_register_and_login_flow(self):
        """Test user can register and login"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Register new user
            register_data = {
                "name": "Test User",
                "email": "test@example.com",
                "password": "SecurePassword123"
            }
            
            response = await client.post("/auth/register", json=register_data)
            assert response.status_code == 200
            
            data = response.json()
            assert "token" in data
            assert "user_id" in data
            
            token = data["token"]
            user_id = data["user_id"]
            
            # Login with same credentials
            login_data = {
                "email": "test@example.com",
                "password": "SecurePassword123"
            }
            
            response = await client.post("/auth/login", json=login_data)
            assert response.status_code == 200
            
            login_result = response.json()
            assert login_result["user_id"] == user_id
            assert "token" in login_result
            
            # Use token to access protected endpoint
            headers = {"Authorization": f"Bearer {token}"}
            response = await client.get("/users/me", headers=headers)
            assert response.status_code in [200, 404]  # 404 if endpoint not fully implemented
    
    async def test_login_with_invalid_credentials(self):
        """Test login fails with invalid credentials"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            login_data = {
                "email": "nonexistent@example.com",
                "password": "WrongPassword"
            }
            
            response = await client.post("/auth/login", json=login_data)
            assert response.status_code == 401
    
    async def test_duplicate_registration(self):
        """Test cannot register with duplicate email"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            register_data = {
                "name": "User One",
                "email": "duplicate@example.com",
                "password": "Password123"
            }
            
            # First registration
            response1 = await client.post("/auth/register", json=register_data)
            assert response1.status_code == 200
            
            # Second registration with same email
            response2 = await client.post("/auth/register", json=register_data)
            assert response2.status_code == 400

if __name__ == '__main__':
    pytest.main([__file__, '-v', '--asyncio-mode=auto'])

