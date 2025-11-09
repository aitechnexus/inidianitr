"""
Unit tests for authentication functions
Tests password hashing, JWT token generation, validation
"""
import pytest
from jose import jwt
from datetime import datetime, timedelta
from app.config import settings
# Note: Using PBKDF2 for password hashing (in auth.py)

class TestPasswordHashing:
    """Test password hashing and verification"""
    
    def test_hash_password(self):
        """Test password hashing"""
        password = "SecurePassword123"
        hashed = pwd_context.hash(password)
        
        assert hashed != password
        assert len(hashed) > 50  # Bcrypt hashes are long
        assert hashed.startswith('$2b$')  # Bcrypt prefix
    
    def test_verify_correct_password(self):
        """Test password verification with correct password"""
        password = "SecurePassword123"
        hashed = pwd_context.hash(password)
        
        assert pwd_context.verify(password, hashed) == True
    
    def test_verify_incorrect_password(self):
        """Test password verification with incorrect password"""
        password = "SecurePassword123"
        wrong_password = "WrongPassword456"
        hashed = pwd_context.hash(password)
        
        assert pwd_context.verify(wrong_password, hashed) == False
    
    def test_hash_different_passwords_produce_different_hashes(self):
        """Test that same password produces different hashes (salt)"""
        password = "SecurePassword123"
        hash1 = pwd_context.hash(password)
        hash2 = pwd_context.hash(password)
        
        assert hash1 != hash2  # Different salts

class TestJWTTokens:
    """Test JWT token generation and validation"""
    
    def test_generate_jwt_token(self):
        """Test JWT token generation"""
        user_id = "123e4567-e89b-12d3-a456-426614174000"
        email = "test@example.com"
        
        token_data = {
            "sub": user_id,
            "email": email,
            "exp": datetime.utcnow() + timedelta(hours=settings.JWT_EXPIRATION_HOURS)
        }
        
        token = jwt.encode(token_data, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
        
        assert isinstance(token, str)
        assert len(token) > 50
    
    def test_decode_valid_jwt_token(self):
        """Test decoding valid JWT token"""
        user_id = "123e4567-e89b-12d3-a456-426614174000"
        email = "test@example.com"
        
        token_data = {
            "sub": user_id,
            "email": email,
            "exp": datetime.utcnow() + timedelta(hours=1)
        }
        
        token = jwt.encode(token_data, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
        decoded = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        
        assert decoded['sub'] == user_id
        assert decoded['email'] == email
    
    def test_decode_expired_jwt_token(self):
        """Test decoding expired JWT token"""
        user_id = "123e4567-e89b-12d3-a456-426614174000"
        
        token_data = {
            "sub": user_id,
            "exp": datetime.utcnow() - timedelta(hours=1)  # Expired 1 hour ago
        }
        
        token = jwt.encode(token_data, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
        
        with pytest.raises(jwt.ExpiredSignatureError):
            jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
    
    def test_decode_invalid_jwt_token(self):
        """Test decoding invalid JWT token"""
        invalid_token = "invalid.jwt.token"
        
        with pytest.raises(jwt.JWTError):
            jwt.decode(invalid_token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
    
    def test_decode_jwt_with_wrong_secret(self):
        """Test decoding JWT with wrong secret"""
        user_id = "123e4567-e89b-12d3-a456-426614174000"
        
        token_data = {
            "sub": user_id,
            "exp": datetime.utcnow() + timedelta(hours=1)
        }
        
        token = jwt.encode(token_data, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
        
        with pytest.raises(jwt.JWTError):
            jwt.decode(token, "wrong-secret-key", algorithms=[settings.JWT_ALGORITHM])

class TestInputValidation:
    """Test input validation functions"""
    
    def test_validate_email_valid(self):
        """Test email validation with valid emails"""
        valid_emails = [
            "test@example.com",
            "user.name@example.co.in",
            "user+tag@example.com"
        ]
        
        import re
        email_pattern = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
        
        for email in valid_emails:
            assert re.match(email_pattern, email) is not None
    
    def test_validate_email_invalid(self):
        """Test email validation with invalid emails"""
        invalid_emails = [
            "invalid",
            "@example.com",
            "user@",
            "user @example.com"
        ]
        
        import re
        email_pattern = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
        
        for email in invalid_emails:
            assert re.match(email_pattern, email) is None
    
    def test_validate_pan_valid(self):
        """Test PAN validation with valid PANs"""
        valid_pans = [
            "ABCDE1234F",
            "XYZPQ5678R"
        ]
        
        import re
        pan_pattern = r'^[A-Z]{5}[0-9]{4}[A-Z]{1}$'
        
        for pan in valid_pans:
            assert re.match(pan_pattern, pan) is not None
    
    def test_validate_pan_invalid(self):
        """Test PAN validation with invalid PANs"""
        invalid_pans = [
            "ABCD1234F",  # Only 4 letters
            "ABCDE12345",  # 5 digits
            "abcde1234f",  # Lowercase
            "ABCDE1234"   # Missing last letter
        ]
        
        import re
        pan_pattern = r'^[A-Z]{5}[0-9]{4}[A-Z]{1}$'
        
        for pan in invalid_pans:
            assert re.match(pan_pattern, pan) is None
    
    def test_validate_mobile_valid(self):
        """Test mobile number validation"""
        valid_mobiles = [
            "9876543210",
            "8123456789"
        ]
        
        import re
        mobile_pattern = r'^[0-9]{10}$'
        
        for mobile in valid_mobiles:
            assert re.match(mobile_pattern, mobile) is not None
    
    def test_validate_mobile_invalid(self):
        """Test mobile number validation with invalid numbers"""
        invalid_mobiles = [
            "987654321",   # 9 digits
            "98765432100", # 11 digits
            "abcdefghij",  # Letters
            "987-654-3210" # With dashes
        ]
        
        import re
        mobile_pattern = r'^[0-9]{10}$'
        
        for mobile in invalid_mobiles:
            assert re.match(mobile_pattern, mobile) is None

if __name__ == '__main__':
    pytest.main([__file__, '-v'])

