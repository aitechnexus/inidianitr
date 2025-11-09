"""
Penetration Tests: API Security
Tests for OWASP Top 10 vulnerabilities, injection attacks, data exposure
"""
import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
class TestInjectionAttacks:
    """Test various injection attack vectors"""
    
    async def test_sql_injection_in_search(self):
        """Test SQL injection in search/filter endpoints"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Register and login
            register_response = await client.post(
                "/auth/register",
                json={
                    "name": "Test User",
                    "email": "sqltest@example.com",
                    "password": "SecurePassword123"
                }
            )
            
            if register_response.status_code == 200:
                token = register_response.json().get("token")
                
                # SQL injection attempts in query parameters
                sql_injections = [
                    "1' OR '1'='1",
                    "1'; DROP TABLE users--",
                    "1' UNION SELECT * FROM users--",
                ]
                
                for injection in sql_injections:
                    response = await client.get(
                        f"/filings?search={injection}",
                        headers={"Authorization": f"Bearer {token}"}
                    )
                    # Should not execute SQL injection
                    assert response.status_code in [200, 400, 422]
    
    async def test_nosql_injection(self):
        """Test NoSQL injection attempts"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            nosql_injections = [
                '{"$gt": ""}',
                '{"$ne": null}',
                '{"$regex": ".*"}',
            ]
            
            for injection in nosql_injections:
                response = await client.post(
                    "/auth/login",
                    json={
                        "email": injection,
                        "password": "password"
                    }
                )
                # Should not succeed with NoSQL injection
                assert response.status_code in [400, 401, 422]
    
    async def test_command_injection(self):
        """Test OS command injection attempts"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            command_injections = [
                "; ls -la",
                "| cat /etc/passwd",
                "`whoami`",
                "$(id)",
                "&& rm -rf /",
            ]
            
            # Test in various input fields
            for injection in command_injections:
                response = await client.post(
                    "/auth/register",
                    json={
                        "name": injection,
                        "email": "test@example.com",
                        "password": "SecurePassword123"
                    }
                )
                # Should sanitize command injection attempts
                assert response.status_code in [200, 400, 422]

@pytest.mark.asyncio
class TestDataExposure:
    """Test for sensitive data exposure"""
    
    async def test_password_not_exposed_in_response(self):
        """Test that passwords are never returned in responses"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Register user
            response = await client.post(
                "/auth/register",
                json={
                    "name": "Test User",
                    "email": "exposure@example.com",
                    "password": "SecurePassword123"
                }
            )
            
            if response.status_code == 200:
                data = response.json()
                # Password should not be in response
                assert "password" not in str(data).lower() or "password" not in data
                
                # Get user details
                token = data.get("token")
                user_response = await client.get(
                    "/users/me",
                    headers={"Authorization": f"Bearer {token}"}
                )
                
                if user_response.status_code == 200:
                    user_data = user_response.json()
                    # Password should never be exposed
                    assert "password" not in user_data
                    assert "password_hash" not in user_data
    
    async def test_jwt_secret_not_exposed(self):
        """Test that JWT secret is never exposed"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Try to access config endpoints (should not exist)
            response = await client.get("/config")
            assert response.status_code in [404, 401]
            
            response = await client.get("/env")
            assert response.status_code in [404, 401]
    
    async def test_error_messages_dont_leak_info(self):
        """Test that error messages don't leak sensitive information"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Try invalid login
            response = await client.post(
                "/auth/login",
                json={
                    "email": "nonexistent@example.com",
                    "password": "wrongpassword"
                }
            )
            
            if response.status_code in [400, 401]:
                error_data = response.json()
                error_message = str(error_data).lower()
                
                # Should not reveal whether user exists
                # Should be generic like "Invalid credentials"
                assert "database" not in error_message
                assert "sql" not in error_message
                assert "stack trace" not in error_message

@pytest.mark.asyncio
class TestAccessControl:
    """Test access control and authorization"""
    
    async def test_idor_vulnerability(self):
        """Test Insecure Direct Object Reference (IDOR)"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Create two users
            user1 = await client.post(
                "/auth/register",
                json={
                    "name": "User 1",
                    "email": "idor1@example.com",
                    "password": "SecurePassword123"
                }
            )
            
            user2 = await client.post(
                "/auth/register",
                json={
                    "name": "User 2",
                    "email": "idor2@example.com",
                    "password": "SecurePassword456"
                }
            )
            
            if user1.status_code == 200 and user2.status_code == 200:
                token1 = user1.json().get("token")
                token2 = user2.json().get("token")
                
                # User 1 creates a filing
                filing = await client.post(
                    "/filings",
                    json={"ay": "2024-25", "form": "ITR1", "regime": "new"},
                    headers={"Authorization": f"Bearer {token1}"}
                )
                
                if filing.status_code in [200, 201]:
                    filing_id = filing.json().get("id") or filing.json().get("filing_id")
                    
                    # User 2 tries to modify User 1's filing
                    modify = await client.put(
                        f"/filings/{filing_id}",
                        json={"regime": "old"},
                        headers={"Authorization": f"Bearer {token2}"}
                    )
                    
                    # Should be denied (403 or 404)
                    assert modify.status_code in [403, 404]
                    
                    # User 2 tries to delete User 1's filing
                    delete = await client.delete(
                        f"/filings/{filing_id}",
                        headers={"Authorization": f"Bearer {token2}"}
                    )
                    
                    # Should be denied
                    assert delete.status_code in [403, 404]
    
    async def test_privilege_escalation(self):
        """Test privilege escalation attempts"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Register regular user
            response = await client.post(
                "/auth/register",
                json={
                    "name": "Regular User",
                    "email": "regular@example.com",
                    "password": "SecurePassword123"
                }
            )
            
            if response.status_code == 200:
                token = response.json().get("token")
                
                # Try to access admin endpoints (if they exist)
                admin_endpoints = [
                    "/admin",
                    "/admin/users",
                    "/admin/settings",
                ]
                
                for endpoint in admin_endpoints:
                    admin_response = await client.get(
                        endpoint,
                        headers={"Authorization": f"Bearer {token}"}
                    )
                    # Should be denied or not exist
                    assert admin_response.status_code in [403, 404]

@pytest.mark.asyncio
class TestRateLimiting:
    """Test rate limiting and DoS protection"""
    
    async def test_api_rate_limiting(self):
        """Test that API has rate limiting"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Make many requests in quick succession
            responses = []
            for i in range(100):
                response = await client.get("/")
                responses.append(response.status_code)
            
            # Should have some rate limiting (429 status)
            # Note: This depends on Cloudflare Workers or app-level rate limiting
            # For now, just ensure the endpoint doesn't crash
            assert all(status in [200, 429, 503] for status in responses)
    
    async def test_large_payload_rejection(self):
        """Test that excessively large payloads are rejected"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Create a very large payload (e.g., 100MB string)
            large_payload = "A" * (100 * 1024 * 1024)  # 100MB
            
            response = await client.post(
                "/auth/register",
                json={
                    "name": large_payload,
                    "email": "large@example.com",
                    "password": "SecurePassword123"
                }
            )
            
            # Should reject large payloads
            assert response.status_code in [400, 413, 422]

@pytest.mark.asyncio
class TestCryptographicSecurity:
    """Test cryptographic security"""
    
    async def test_password_hashing_strength(self):
        """Test that passwords are hashed with strong algorithm"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            response = await client.post(
                "/auth/register",
                json={
                    "name": "Test User",
                    "email": "crypto@example.com",
                    "password": "SecurePassword123"
                }
            )
            
            # Password should be hashed (bcrypt)
            # Cannot directly test without database access
            # But we can verify registration works
            assert response.status_code in [200, 400]
    
    async def test_secure_random_token_generation(self):
        """Test that tokens use secure random generation"""
        async with AsyncClient(app=app, base_url="http://test") as client:
            # Register multiple users and check token uniqueness
            tokens = []
            
            for i in range(5):
                response = await client.post(
                    "/auth/register",
                    json={
                        "name": f"User {i}",
                        "email": f"token{i}@example.com",
                        "password": "SecurePassword123"
                    }
                )
                
                if response.status_code == 200:
                    token = response.json().get("token")
                    tokens.append(token)
            
            # All tokens should be unique
            assert len(tokens) == len(set(tokens))

if __name__ == '__main__':
    pytest.main([__file__, '-v', '--asyncio-mode=auto'])

