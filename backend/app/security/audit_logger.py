"""
SOC 2 Compliant Audit Logging System
Tracks all security-relevant events with tamper-proof logging
"""
import logging
import json
from datetime import datetime
from typing import Optional, Dict, Any
from enum import Enum
import hashlib
import hmac
from sqlalchemy.orm import Session
from sqlalchemy import Column, String, DateTime, Text, Integer
from sqlalchemy.dialects.postgresql import UUID, JSONB
import uuid

from app.database import Base

# Configure structured logging
audit_logger = logging.getLogger('audit')
audit_logger.setLevel(logging.INFO)

class AuditEventType(str, Enum):
    """SOC 2 Security Event Categories"""
    # Authentication Events
    USER_LOGIN = "user.login"
    USER_LOGOUT = "user.logout"
    USER_REGISTER = "user.register"
    AUTH_FAILURE = "auth.failure"
    PASSWORD_CHANGE = "user.password_change"
    SESSION_EXPIRED = "session.expired"
    
    # Authorization Events
    ACCESS_DENIED = "access.denied"
    PERMISSION_CHANGE = "permission.change"
    ROLE_CHANGE = "user.role_change"
    
    # Data Access Events
    PII_ACCESS = "data.pii_access"
    PII_MODIFY = "data.pii_modify"
    PII_DELETE = "data.pii_delete"
    FILING_CREATE = "filing.create"
    FILING_UPDATE = "filing.update"
    FILING_DELETE = "filing.delete"
    FILING_EXPORT = "filing.export"
    
    # File Operations
    FILE_UPLOAD = "file.upload"
    FILE_DOWNLOAD = "file.download"
    FILE_DELETE = "file.delete"
    
    # Payment Events
    PAYMENT_INITIATED = "payment.initiated"
    PAYMENT_SUCCESS = "payment.success"
    PAYMENT_FAILURE = "payment.failure"
    
    # System Events
    CONFIG_CHANGE = "system.config_change"
    BACKUP_STARTED = "system.backup_started"
    BACKUP_COMPLETED = "system.backup_completed"
    BACKUP_FAILED = "system.backup_failed"
    
    # Security Events
    SECURITY_ALERT = "security.alert"
    RATE_LIMIT_EXCEEDED = "security.rate_limit_exceeded"
    SUSPICIOUS_ACTIVITY = "security.suspicious_activity"
    DATA_BREACH_ATTEMPT = "security.data_breach_attempt"


class AuditLog(Base):
    """
    Immutable audit log table for SOC 2 compliance
    Once written, records should NEVER be modified or deleted
    """
    __tablename__ = "audit_logs"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    timestamp = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow, index=True)
    
    # Event Information
    event_type = Column(String(50), nullable=False, index=True)
    event_category = Column(String(20), nullable=False, index=True)  # auth, data, system, security
    severity = Column(String(10), nullable=False, default="info")  # info, warning, error, critical
    
    # Actor Information
    user_id = Column(UUID(as_uuid=True), nullable=True, index=True)
    user_email = Column(String, nullable=True)
    ip_address = Column(String(45), nullable=True)  # IPv6 compatible
    user_agent = Column(Text, nullable=True)
    
    # Target Information
    resource_type = Column(String(50), nullable=True)  # user, filing, payment, etc.
    resource_id = Column(String, nullable=True, index=True)
    
    # Event Details
    action = Column(String(50), nullable=False)  # create, read, update, delete, login, etc.
    status = Column(String(20), nullable=False, default="success")  # success, failure, pending
    details = Column(JSONB, nullable=True)  # Additional context (JSON)
    
    # Security
    request_id = Column(String, nullable=True)  # For request tracing
    session_id = Column(String, nullable=True)
    
    # Integrity Check (prevents tampering)
    checksum = Column(String(64), nullable=True)  # SHA-256 hash of critical fields
    
    # Retention
    retention_days = Column(Integer, default=2555)  # 7 years (SOC 2 requirement)


class AuditLogger:
    """
    SOC 2 Compliant Audit Logger
    Provides tamper-proof, structured logging of security events
    """
    
    def __init__(self, db: Session, secret_key: str):
        self.db = db
        self.secret_key = secret_key
    
    def _generate_checksum(self, log_data: Dict[str, Any]) -> str:
        """
        Generate HMAC-SHA256 checksum for tamper detection
        """
        critical_fields = [
            str(log_data.get('timestamp', '')),
            str(log_data.get('event_type', '')),
            str(log_data.get('user_id', '')),
            str(log_data.get('resource_id', '')),
            str(log_data.get('action', '')),
            str(log_data.get('status', ''))
        ]
        
        data_to_hash = '|'.join(critical_fields)
        return hmac.new(
            self.secret_key.encode(),
            data_to_hash.encode(),
            hashlib.sha256
        ).hexdigest()
    
    def log_event(
        self,
        event_type: AuditEventType,
        action: str,
        user_id: Optional[str] = None,
        user_email: Optional[str] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None,
        resource_type: Optional[str] = None,
        resource_id: Optional[str] = None,
        status: str = "success",
        severity: str = "info",
        details: Optional[Dict[str, Any]] = None,
        request_id: Optional[str] = None,
        session_id: Optional[str] = None
    ):
        """
        Log a security event to the audit trail
        
        Args:
            event_type: Type of event (from AuditEventType enum)
            action: Action performed (create, read, update, delete, login, etc.)
            user_id: UUID of the user performing the action
            user_email: Email of the user
            ip_address: IP address of the client
            user_agent: User agent string
            resource_type: Type of resource affected (user, filing, payment)
            resource_id: ID of the resource
            status: Status of the action (success, failure, pending)
            severity: Severity level (info, warning, error, critical)
            details: Additional context as JSON
            request_id: Request ID for tracing
            session_id: Session ID
        """
        timestamp = datetime.utcnow()
        
        # Determine event category
        if event_type.value.startswith('user') or event_type.value.startswith('auth') or event_type.value.startswith('session'):
            event_category = 'auth'
        elif event_type.value.startswith('data') or event_type.value.startswith('filing') or event_type.value.startswith('pii'):
            event_category = 'data'
        elif event_type.value.startswith('system'):
            event_category = 'system'
        elif event_type.value.startswith('security'):
            event_category = 'security'
        elif event_type.value.startswith('payment'):
            event_category = 'payment'
        else:
            event_category = 'other'
        
        # Prepare log data
        log_data = {
            'timestamp': timestamp,
            'event_type': event_type.value,
            'event_category': event_category,
            'severity': severity,
            'user_id': user_id,
            'user_email': user_email,
            'ip_address': ip_address,
            'user_agent': user_agent,
            'resource_type': resource_type,
            'resource_id': resource_id,
            'action': action,
            'status': status,
            'details': details or {},
            'request_id': request_id,
            'session_id': session_id
        }
        
        # Generate checksum for integrity
        checksum = self._generate_checksum(log_data)
        
        # Create audit log entry
        audit_entry = AuditLog(
            timestamp=timestamp,
            event_type=event_type.value,
            event_category=event_category,
            severity=severity,
            user_id=user_id,
            user_email=user_email,
            ip_address=ip_address,
            user_agent=user_agent,
            resource_type=resource_type,
            resource_id=resource_id,
            action=action,
            status=status,
            details=details,
            request_id=request_id,
            session_id=session_id,
            checksum=checksum
        )
        
        try:
            self.db.add(audit_entry)
            self.db.commit()
            
            # Also log to file for redundancy
            audit_logger.info(
                json.dumps({
                    'audit_id': str(audit_entry.id),
                    'timestamp': timestamp.isoformat(),
                    'event_type': event_type.value,
                    'user_id': user_id,
                    'action': action,
                    'status': status,
                    'checksum': checksum
                })
            )
        except Exception as e:
            # Critical: audit logging should never fail silently
            audit_logger.error(f"CRITICAL: Failed to write audit log: {str(e)}")
            # Re-raise to ensure visibility
            raise
    
    def verify_integrity(self, audit_log: AuditLog) -> bool:
        """
        Verify the integrity of an audit log entry
        Returns True if the checksum matches, False if tampered
        """
        log_data = {
            'timestamp': audit_log.timestamp,
            'event_type': audit_log.event_type,
            'user_id': str(audit_log.user_id) if audit_log.user_id else None,
            'resource_id': audit_log.resource_id,
            'action': audit_log.action,
            'status': audit_log.status
        }
        
        expected_checksum = self._generate_checksum(log_data)
        return hmac.compare_digest(expected_checksum, audit_log.checksum or '')


# Helper functions for common audit events

def log_login_success(db: Session, user_id: str, user_email: str, ip_address: str, user_agent: str, secret_key: str):
    """Log successful login"""
    logger = AuditLogger(db, secret_key)
    logger.log_event(
        event_type=AuditEventType.USER_LOGIN,
        action="login",
        user_id=user_id,
        user_email=user_email,
        ip_address=ip_address,
        user_agent=user_agent,
        status="success",
        severity="info"
    )


def log_login_failure(db: Session, email: str, ip_address: str, user_agent: str, reason: str, secret_key: str):
    """Log failed login attempt"""
    logger = AuditLogger(db, secret_key)
    logger.log_event(
        event_type=AuditEventType.AUTH_FAILURE,
        action="login",
        user_email=email,
        ip_address=ip_address,
        user_agent=user_agent,
        status="failure",
        severity="warning",
        details={"reason": reason}
    )


def log_pii_access(db: Session, user_id: str, resource_type: str, resource_id: str, fields_accessed: list, secret_key: str):
    """Log access to PII data (PAN, Aadhaar, bank details)"""
    logger = AuditLogger(db, secret_key)
    logger.log_event(
        event_type=AuditEventType.PII_ACCESS,
        action="read",
        user_id=user_id,
        resource_type=resource_type,
        resource_id=resource_id,
        status="success",
        severity="info",
        details={"fields_accessed": fields_accessed}
    )


def log_filing_export(db: Session, user_id: str, filing_id: str, export_format: str, secret_key: str):
    """Log ITR JSON export"""
    logger = AuditLogger(db, secret_key)
    logger.log_event(
        event_type=AuditEventType.FILING_EXPORT,
        action="export",
        user_id=user_id,
        resource_type="filing",
        resource_id=filing_id,
        status="success",
        severity="info",
        details={"format": export_format}
    )


def log_security_alert(db: Session, alert_type: str, details: Dict[str, Any], ip_address: str, secret_key: str):
    """Log security alert (suspicious activity, rate limit, etc.)"""
    logger = AuditLogger(db, secret_key)
    logger.log_event(
        event_type=AuditEventType.SECURITY_ALERT,
        action="alert",
        ip_address=ip_address,
        status="pending",
        severity="critical",
        details={"alert_type": alert_type, **details}
    )

