"""
SOC 2 Compliant Session Management
Implements secure session handling with timeouts, concurrent session limits, and session invalidation
"""
from datetime import datetime, timedelta
from typing import Optional, Dict, List
from sqlalchemy.orm import Session
from sqlalchemy import Column, String, DateTime, Integer, Boolean
from sqlalchemy.dialects.postgresql import UUID
import uuid
from redis import Redis
import hashlib
import secrets

from app.database import Base


class SessionConfig:
    """Session configuration constants"""
    # Session timeout settings
    IDLE_TIMEOUT_MINUTES = 30  # 30 minutes of inactivity
    ABSOLUTE_TIMEOUT_HOURS = 24  # 24 hours maximum session duration
    
    # Concurrent session limits
    MAX_CONCURRENT_SESSIONS_PER_USER = 3  # Maximum 3 active sessions
    
    # Session security
    ROTATE_TOKEN_INTERVAL_HOURS = 4  # Rotate session token every 4 hours
    REQUIRE_REAUTH_FOR_SENSITIVE_OPS = True  # Require re-authentication for sensitive operations
    
    # Session storage
    USE_REDIS = False  # Use Redis for session storage (faster, but requires Redis)
    SESSION_COOKIE_SECURE = True  # Only send cookie over HTTPS
    SESSION_COOKIE_HTTPONLY = True  # Prevent JavaScript access
    SESSION_COOKIE_SAMESITE = 'Lax'  # CSRF protection


class UserSession(Base):
    """
    Database model for user sessions
    Tracks active sessions for audit and security purposes
    """
    __tablename__ = "user_sessions"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), nullable=False, index=True)
    
    # Session identification
    session_token = Column(String(64), unique=True, nullable=False, index=True)
    refresh_token = Column(String(64), unique=True, nullable=True)
    
    # Session metadata
    created_at = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    last_activity_at = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    
    # Client information
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(String(500), nullable=True)
    device_fingerprint = Column(String(64), nullable=True)
    
    # Session status
    is_active = Column(Boolean, default=True, nullable=False)
    is_revoked = Column(Boolean, default=False, nullable=False)
    revoked_at = Column(DateTime(timezone=True), nullable=True)
    revocation_reason = Column(String(100), nullable=True)
    
    # Security flags
    requires_reauth = Column(Boolean, default=False, nullable=False)
    suspicious_activity_count = Column(Integer, default=0, nullable=False)


class SessionManager:
    """
    Secure session manager with SOC 2 compliance features
    """
    
    def __init__(self, db: Session, redis_client: Optional[Redis] = None):
        self.db = db
        self.redis = redis_client if SessionConfig.USE_REDIS else None
    
    @staticmethod
    def generate_session_token() -> str:
        """Generate a cryptographically secure session token"""
        return secrets.token_urlsafe(48)
    
    @staticmethod
    def generate_device_fingerprint(ip: str, user_agent: str) -> str:
        """Generate device fingerprint from IP and user agent"""
        fingerprint_data = f"{ip}|{user_agent}"
        return hashlib.sha256(fingerprint_data.encode()).hexdigest()
    
    def create_session(
        self,
        user_id: str,
        ip_address: str,
        user_agent: str
    ) -> UserSession:
        """
        Create a new session for a user
        
        Args:
            user_id: User ID
            ip_address: Client IP address
            user_agent: User agent string
            
        Returns:
            New session object
        """
        # Check concurrent session limit
        active_sessions = self.get_active_sessions(user_id)
        if len(active_sessions) >= SessionConfig.MAX_CONCURRENT_SESSIONS_PER_USER:
            # Revoke oldest session
            oldest = min(active_sessions, key=lambda s: s.created_at)
            self.revoke_session(oldest.session_token, "Concurrent session limit exceeded")
        
        # Generate tokens
        session_token = self.generate_session_token()
        refresh_token = self.generate_session_token()
        device_fingerprint = self.generate_device_fingerprint(ip_address, user_agent)
        
        # Calculate expiration
        expires_at = datetime.utcnow() + timedelta(hours=SessionConfig.ABSOLUTE_TIMEOUT_HOURS)
        
        # Create session
        session = UserSession(
            user_id=user_id,
            session_token=session_token,
            refresh_token=refresh_token,
            expires_at=expires_at,
            ip_address=ip_address,
            user_agent=user_agent,
            device_fingerprint=device_fingerprint
        )
        
        self.db.add(session)
        self.db.commit()
        self.db.refresh(session)
        
        # Store in Redis if configured
        if self.redis:
            self._store_session_in_redis(session)
        
        return session
    
    def validate_session(self, session_token: str) -> Optional[UserSession]:
        """
        Validate a session token
        
        Args:
            session_token: Session token to validate
            
        Returns:
            Session object if valid, None otherwise
        """
        # Try Redis first if configured
        if self.redis:
            session_data = self._get_session_from_redis(session_token)
            if session_data:
                return self._deserialize_session(session_data)
        
        # Fall back to database
        session = self.db.query(UserSession).filter(
            UserSession.session_token == session_token,
            UserSession.is_active == True,
            UserSession.is_revoked == False
        ).first()
        
        if not session:
            return None
        
        # Check absolute timeout
        if datetime.utcnow() > session.expires_at:
            self.revoke_session(session_token, "Absolute timeout exceeded")
            return None
        
        # Check idle timeout
        idle_threshold = datetime.utcnow() - timedelta(minutes=SessionConfig.IDLE_TIMEOUT_MINUTES)
        if session.last_activity_at < idle_threshold:
            self.revoke_session(session_token, "Idle timeout exceeded")
            return None
        
        # Update last activity
        self.update_session_activity(session_token)
        
        return session
    
    def update_session_activity(self, session_token: str):
        """Update last activity timestamp for a session"""
        session = self.db.query(UserSession).filter(
            UserSession.session_token == session_token
        ).first()
        
        if session:
            session.last_activity_at = datetime.utcnow()
            self.db.commit()
            
            if self.redis:
                self._update_session_in_redis(session)
    
    def revoke_session(self, session_token: str, reason: str):
        """
        Revoke a session (logout)
        
        Args:
            session_token: Session token to revoke
            reason: Reason for revocation
        """
        session = self.db.query(UserSession).filter(
            UserSession.session_token == session_token
        ).first()
        
        if session:
            session.is_active = False
            session.is_revoked = True
            session.revoked_at = datetime.utcnow()
            session.revocation_reason = reason
            self.db.commit()
            
            if self.redis:
                self._delete_session_from_redis(session_token)
    
    def revoke_all_user_sessions(self, user_id: str, reason: str = "User logout"):
        """Revoke all sessions for a user"""
        sessions = self.db.query(UserSession).filter(
            UserSession.user_id == user_id,
            UserSession.is_active == True
        ).all()
        
        for session in sessions:
            self.revoke_session(session.session_token, reason)
    
    def get_active_sessions(self, user_id: str) -> List[UserSession]:
        """Get all active sessions for a user"""
        return self.db.query(UserSession).filter(
            UserSession.user_id == user_id,
            UserSession.is_active == True,
            UserSession.is_revoked == False
        ).all()
    
    def rotate_session_token(self, old_token: str) -> Optional[str]:
        """
        Rotate session token (for enhanced security)
        
        Args:
            old_token: Current session token
            
        Returns:
            New session token or None if session invalid
        """
        session = self.db.query(UserSession).filter(
            UserSession.session_token == old_token
        ).first()
        
        if not session or not session.is_active:
            return None
        
        # Generate new token
        new_token = self.generate_session_token()
        session.session_token = new_token
        self.db.commit()
        
        if self.redis:
            self._delete_session_from_redis(old_token)
            self._store_session_in_redis(session)
        
        return new_token
    
    def mark_suspicious_activity(self, session_token: str):
        """Mark suspicious activity on a session"""
        session = self.db.query(UserSession).filter(
            UserSession.session_token == session_token
        ).first()
        
        if session:
            session.suspicious_activity_count += 1
            
            # Auto-revoke if too many suspicious activities
            if session.suspicious_activity_count >= 3:
                self.revoke_session(session_token, "Too many suspicious activities")
            
            self.db.commit()
    
    def require_reauth(self, session_token: str):
        """Flag session to require re-authentication"""
        session = self.db.query(UserSession).filter(
            UserSession.session_token == session_token
        ).first()
        
        if session:
            session.requires_reauth = True
            self.db.commit()
    
    def clear_reauth_flag(self, session_token: str):
        """Clear re-authentication requirement"""
        session = self.db.query(UserSession).filter(
            UserSession.session_token == session_token
        ).first()
        
        if session:
            session.requires_reauth = False
            self.db.commit()
    
    def cleanup_expired_sessions(self):
        """Clean up expired and revoked sessions (maintenance task)"""
        # Delete sessions older than 90 days
        cutoff = datetime.utcnow() - timedelta(days=90)
        
        self.db.query(UserSession).filter(
            UserSession.created_at < cutoff
        ).delete()
        
        # Also delete revoked sessions older than 7 days
        revoked_cutoff = datetime.utcnow() - timedelta(days=7)
        self.db.query(UserSession).filter(
            UserSession.is_revoked == True,
            UserSession.revoked_at < revoked_cutoff
        ).delete()
        
        self.db.commit()
    
    # Redis helper methods (if Redis is configured)
    
    def _store_session_in_redis(self, session: UserSession):
        """Store session in Redis for faster access"""
        if not self.redis:
            return
        
        key = f"session:{session.session_token}"
        data = {
            'user_id': str(session.user_id),
            'expires_at': session.expires_at.isoformat(),
            'last_activity_at': session.last_activity_at.isoformat()
        }
        
        ttl = int((session.expires_at - datetime.utcnow()).total_seconds())
        self.redis.setex(key, ttl, str(data))
    
    def _get_session_from_redis(self, session_token: str) -> Optional[Dict]:
        """Get session from Redis"""
        if not self.redis:
            return None
        
        key = f"session:{session_token}"
        data = self.redis.get(key)
        
        return eval(data) if data else None
    
    def _update_session_in_redis(self, session: UserSession):
        """Update session in Redis"""
        self._store_session_in_redis(session)
    
    def _delete_session_from_redis(self, session_token: str):
        """Delete session from Redis"""
        if not self.redis:
            return
        
        key = f"session:{session_token}"
        self.redis.delete(key)
    
    def _deserialize_session(self, data: Dict) -> UserSession:
        """Deserialize session from Redis data"""
        # This would need proper implementation based on your data structure
        pass

