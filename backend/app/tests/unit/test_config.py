"""
Unit tests for configuration
Tests settings, environment variables, validation
"""
import pytest
from app.config import Settings

class TestSettings:
    """Test application settings"""
    
    def test_default_settings(self):
        """Test default settings values"""
        settings = Settings()
        
        assert settings.JWT_ALGORITHM == "HS256"
        assert settings.JWT_EXPIRATION_HOURS == 24
        assert settings.ASSESSMENT_YEAR == "2024-25"
        assert settings.PORT == 8000
        assert settings.HOST == "0.0.0.0"
    
    def test_database_url_format(self):
        """Test database URL format"""
        settings = Settings()
        
        assert settings.DATABASE_URL.startswith("postgresql://")
        assert "indiaitfiling" in settings.DATABASE_URL
    
    def test_cors_origins_list(self):
        """Test CORS origins is a list"""
        settings = Settings()
        
        assert isinstance(settings.CORS_ORIGINS, list)
        assert len(settings.CORS_ORIGINS) >= 1
        assert "http://localhost:3000" in settings.CORS_ORIGINS
    
    def test_jwt_secret_exists(self):
        """Test JWT secret is set"""
        settings = Settings()
        
        assert settings.JWT_SECRET is not None
        assert len(settings.JWT_SECRET) > 0
    
    def test_stripe_keys_exist(self):
        """Test Stripe keys are set"""
        settings = Settings()
        
        assert settings.STRIPE_SECRET_KEY is not None
        assert settings.STRIPE_PUBLIC_KEY is not None
        assert settings.STRIPE_WEBHOOK_SECRET is not None

if __name__ == '__main__':
    pytest.main([__file__, '-v'])

