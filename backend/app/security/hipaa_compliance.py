"""
HIPAA Compliance Module for Health-Related Tax Data
Implements HIPAA Security Rule safeguards for Protected Health Information (PHI)

Note: This application handles health insurance premiums and medical expense deductions
which may contain health-related information requiring HIPAA-level protection.
"""
from datetime import datetime, timedelta
from typing import Optional, Dict, List, Any
from sqlalchemy.orm import Session
from sqlalchemy import Column, String, DateTime, Text, Boolean, Integer
from sqlalchemy.dialects.postgresql import UUID, JSONB
import uuid
import hashlib
import secrets

from app.database import Base
from app.security.audit_logger import AuditLogger, AuditEventType
from app.security.encryption import PIIEncryption


class HIPAADataClassification:
    """
    HIPAA Data Classification for Tax Filing Context
    """
    PHI_FIELDS = [
        # Direct health identifiers that may appear in tax deductions
        'medical_expenses_diagnosis',
        'medical_expenses_provider',
        'health_insurance_provider',
        'disability_details',
        'medical_treatment_details',
        'prescription_details',
        'health_condition',
        
        # Indirect identifiers (combined with health data = PHI)
        'pan',  # When combined with health data
        'aadhaar',  # When combined with health data
        'name',  # When combined with health data
        'dob',  # When combined with health data
        'address',  # When combined with health data
    ]
    
    SENSITIVE_HEALTH_DEDUCTIONS = [
        'sec_80d_self',  # Health insurance premium
        'sec_80d_parents',  # Parents' health insurance
        'sec_80d_preventive_checkup',  # Preventive health checkup
        'sec_80u_disability',  # Disability deduction
        'sec_80dd_disability_dependent',  # Disabled dependent
        'sec_80ddb_medical_treatment',  # Specified diseases treatment
    ]


class BreachNotification(Base):
    """
    HIPAA Breach Notification Log
    Required under HIPAA Breach Notification Rule (45 CFR §§ 164.400-414)
    """
    __tablename__ = "hipaa_breach_notifications"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    
    # Breach Details
    breach_date = Column(DateTime(timezone=True), nullable=False)
    discovery_date = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    breach_type = Column(String(50), nullable=False)  # unauthorized_access, data_loss, theft, etc.
    
    # Affected Data
    affected_users_count = Column(Integer, default=0)
    affected_phi_types = Column(JSONB)  # List of PHI types affected
    
    # Breach Description
    description = Column(Text, nullable=False)
    root_cause = Column(Text)
    
    # Risk Assessment
    risk_level = Column(String(20), nullable=False)  # low, medium, high, critical
    risk_assessment = Column(Text)
    
    # Notification Status
    users_notified = Column(Boolean, default=False)
    users_notified_at = Column(DateTime(timezone=True))
    hhs_notified = Column(Boolean, default=False)  # HHS = Health & Human Services (US)
    hhs_notified_at = Column(DateTime(timezone=True))
    media_notified = Column(Boolean, default=False)  # Required if >500 individuals affected
    media_notified_at = Column(DateTime(timezone=True))
    
    # Remediation
    remediation_steps = Column(Text)
    remediation_completed = Column(Boolean, default=False)
    remediation_completed_at = Column(DateTime(timezone=True))
    
    # Reporting
    incident_report_id = Column(String)
    reported_by = Column(UUID(as_uuid=True))
    
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at = Column(DateTime(timezone=True), onupdate=datetime.utcnow)


class PHIAccessLog(Base):
    """
    HIPAA-compliant access log for Protected Health Information
    Required for Accounting of Disclosures (45 CFR § 164.528)
    """
    __tablename__ = "phi_access_log"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    timestamp = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    
    # Who accessed
    user_id = Column(UUID(as_uuid=True), nullable=False, index=True)
    user_email = Column(String)
    user_role = Column(String)
    
    # What was accessed
    resource_type = Column(String(50), nullable=False)  # filing, deduction, medical_expense
    resource_id = Column(String, nullable=False, index=True)
    phi_fields_accessed = Column(JSONB)  # List of PHI fields accessed
    
    # Purpose of access
    purpose = Column(String(100), nullable=False)  # treatment, payment, operations, research, etc.
    justification = Column(Text)
    
    # How accessed
    access_method = Column(String(50))  # read, modify, export, print
    ip_address = Column(String(45))
    user_agent = Column(Text)
    
    # Authorization
    authorized_by = Column(UUID(as_uuid=True))  # For disclosures requiring authorization
    authorization_id = Column(String)
    
    # Disclosure tracking (if shared with third party)
    disclosed_to = Column(String)  # Third party name (if applicable)
    disclosure_purpose = Column(String)


class UserConsent(Base):
    """
    HIPAA Authorization and Consent Management
    Required for uses/disclosures beyond Treatment, Payment, Operations (TPO)
    """
    __tablename__ = "user_consents"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), nullable=False, index=True)
    
    # Consent Details
    consent_type = Column(String(50), nullable=False)  # hipaa_authorization, data_processing, marketing
    consent_version = Column(String(20))  # Track which version of consent was accepted
    
    # Scope
    phi_types_covered = Column(JSONB)  # What PHI this consent covers
    purpose = Column(Text, nullable=False)  # Purpose of use/disclosure
    
    # Third Party Disclosure
    disclose_to_third_parties = Column(Boolean, default=False)
    third_party_list = Column(JSONB)  # List of authorized third parties
    
    # Dates
    consent_given_at = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    effective_from = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    expires_at = Column(DateTime(timezone=True))  # Optional expiration
    
    # Status
    is_active = Column(Boolean, default=True)
    revoked = Column(Boolean, default=False)
    revoked_at = Column(DateTime(timezone=True))
    revoked_reason = Column(Text)
    
    # Signature (digital)
    digital_signature = Column(String)  # Hash of consent + user details
    ip_address = Column(String(45))
    user_agent = Column(Text)


class HIPAACompliance:
    """
    HIPAA Compliance Manager
    Implements HIPAA Security Rule safeguards
    """
    
    def __init__(self, db: Session, encryption_key: str, audit_secret: str):
        self.db = db
        self.encryption = PIIEncryption(encryption_key)
        self.audit_logger = AuditLogger(db, audit_secret)
    
    # ========================================
    # PHI Identification and Protection
    # ========================================
    
    @staticmethod
    def is_phi_field(field_name: str) -> bool:
        """Check if a field contains PHI"""
        return field_name in HIPAADataClassification.PHI_FIELDS
    
    @staticmethod
    def is_health_deduction(field_name: str) -> bool:
        """Check if a deduction is health-related"""
        return field_name in HIPAADataClassification.SENSITIVE_HEALTH_DEDUCTIONS
    
    def encrypt_phi(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Encrypt PHI fields in data dictionary
        HIPAA requires encryption at rest (164.312(a)(2)(iv))
        """
        encrypted_data = data.copy()
        
        for field in HIPAADataClassification.PHI_FIELDS:
            if field in encrypted_data and encrypted_data[field]:
                try:
                    encrypted_data[field] = self.encryption.encrypt(str(encrypted_data[field]))
                except Exception as e:
                    # Log encryption failure
                    self.audit_logger.log_event(
                        event_type=AuditEventType.SECURITY_ALERT,
                        action="phi_encryption_failed",
                        status="failure",
                        severity="critical",
                        details={"field": field, "error": str(e)}
                    )
                    raise
        
        return encrypted_data
    
    def decrypt_phi(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Decrypt PHI fields"""
        decrypted_data = data.copy()
        
        for field in HIPAADataClassification.PHI_FIELDS:
            if field in decrypted_data and decrypted_data[field]:
                try:
                    decrypted_data[field] = self.encryption.decrypt(decrypted_data[field])
                except Exception as e:
                    # Log decryption failure
                    self.audit_logger.log_event(
                        event_type=AuditEventType.SECURITY_ALERT,
                        action="phi_decryption_failed",
                        status="failure",
                        severity="critical",
                        details={"field": field, "error": str(e)}
                    )
                    raise
        
        return decrypted_data
    
    # ========================================
    # Access Control and Logging
    # ========================================
    
    def log_phi_access(
        self,
        user_id: str,
        user_email: str,
        resource_type: str,
        resource_id: str,
        phi_fields: List[str],
        purpose: str,
        access_method: str = "read",
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None
    ):
        """
        Log PHI access for HIPAA compliance
        Required for Accounting of Disclosures (45 CFR § 164.528)
        """
        # Create PHI access log entry
        phi_log = PHIAccessLog(
            user_id=user_id,
            user_email=user_email,
            resource_type=resource_type,
            resource_id=resource_id,
            phi_fields_accessed=phi_fields,
            purpose=purpose,
            access_method=access_method,
            ip_address=ip_address,
            user_agent=user_agent
        )
        
        self.db.add(phi_log)
        self.db.commit()
        
        # Also log to audit trail
        self.audit_logger.log_event(
            event_type=AuditEventType.PII_ACCESS,
            action=access_method,
            user_id=user_id,
            user_email=user_email,
            resource_type=resource_type,
            resource_id=resource_id,
            ip_address=ip_address,
            user_agent=user_agent,
            status="success",
            severity="info",
            details={
                "phi_fields": phi_fields,
                "purpose": purpose,
                "hipaa_compliant": True
            }
        )
    
    def get_user_phi_access_history(
        self,
        user_id: str,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None
    ) -> List[PHIAccessLog]:
        """
        Get PHI access history for a user
        Required for patient's right to accounting of disclosures
        """
        query = self.db.query(PHIAccessLog).filter(PHIAccessLog.user_id == user_id)
        
        if start_date:
            query = query.filter(PHIAccessLog.timestamp >= start_date)
        
        if end_date:
            query = query.filter(PHIAccessLog.timestamp <= end_date)
        
        return query.order_by(PHIAccessLog.timestamp.desc()).all()
    
    # ========================================
    # Consent Management
    # ========================================
    
    def create_consent(
        self,
        user_id: str,
        consent_type: str,
        purpose: str,
        phi_types: List[str],
        ip_address: str,
        user_agent: str,
        expires_at: Optional[datetime] = None
    ) -> UserConsent:
        """
        Create user consent for PHI use/disclosure
        Required for uses beyond TPO (Treatment, Payment, Operations)
        """
        # Generate digital signature
        signature_data = f"{user_id}|{consent_type}|{purpose}|{datetime.utcnow().isoformat()}"
        digital_signature = hashlib.sha256(signature_data.encode()).hexdigest()
        
        consent = UserConsent(
            user_id=user_id,
            consent_type=consent_type,
            purpose=purpose,
            phi_types_covered=phi_types,
            digital_signature=digital_signature,
            ip_address=ip_address,
            user_agent=user_agent,
            expires_at=expires_at
        )
        
        self.db.add(consent)
        self.db.commit()
        self.db.refresh(consent)
        
        # Log consent creation
        self.audit_logger.log_event(
            event_type=AuditEventType.USER_REGISTER,  # Using closest event type
            action="consent_created",
            user_id=user_id,
            resource_type="consent",
            resource_id=str(consent.id),
            status="success",
            severity="info",
            details={
                "consent_type": consent_type,
                "purpose": purpose,
                "phi_types": phi_types
            }
        )
        
        return consent
    
    def revoke_consent(self, consent_id: str, user_id: str, reason: str):
        """
        Revoke user consent
        HIPAA requires ability to revoke authorization
        """
        consent = self.db.query(UserConsent).filter(
            UserConsent.id == consent_id,
            UserConsent.user_id == user_id
        ).first()
        
        if consent:
            consent.is_active = False
            consent.revoked = True
            consent.revoked_at = datetime.utcnow()
            consent.revoked_reason = reason
            self.db.commit()
            
            # Log consent revocation
            self.audit_logger.log_event(
                event_type=AuditEventType.USER_LOGOUT,  # Using closest event type
                action="consent_revoked",
                user_id=user_id,
                resource_type="consent",
                resource_id=consent_id,
                status="success",
                severity="info",
                details={"reason": reason}
            )
    
    def check_consent(self, user_id: str, consent_type: str, purpose: str) -> bool:
        """Check if valid consent exists for a specific purpose"""
        consent = self.db.query(UserConsent).filter(
            UserConsent.user_id == user_id,
            UserConsent.consent_type == consent_type,
            UserConsent.purpose == purpose,
            UserConsent.is_active == True,
            UserConsent.revoked == False
        ).first()
        
        if not consent:
            return False
        
        # Check expiration
        if consent.expires_at and datetime.utcnow() > consent.expires_at:
            return False
        
        return True
    
    # ========================================
    # Breach Notification
    # ========================================
    
    def report_breach(
        self,
        breach_date: datetime,
        breach_type: str,
        description: str,
        affected_users_count: int,
        affected_phi_types: List[str],
        risk_level: str,
        reported_by: str
    ) -> BreachNotification:
        """
        Report a PHI breach
        HIPAA requires breach notification within 60 days
        """
        breach = BreachNotification(
            breach_date=breach_date,
            breach_type=breach_type,
            description=description,
            affected_users_count=affected_users_count,
            affected_phi_types=affected_phi_types,
            risk_level=risk_level,
            reported_by=reported_by
        )
        
        self.db.add(breach)
        self.db.commit()
        self.db.refresh(breach)
        
        # Log breach in audit trail
        self.audit_logger.log_event(
            event_type=AuditEventType.DATA_BREACH_ATTEMPT,
            action="breach_reported",
            resource_type="breach",
            resource_id=str(breach.id),
            status="pending",
            severity="critical",
            details={
                "breach_type": breach_type,
                "affected_users": affected_users_count,
                "risk_level": risk_level
            }
        )
        
        # Trigger notifications based on severity
        if affected_users_count > 500:
            # Requires media notification
            self._trigger_media_notification(breach)
        
        return breach
    
    def _trigger_media_notification(self, breach: BreachNotification):
        """Trigger media notification for large breaches (>500 individuals)"""
        # This would integrate with your notification system
        pass
    
    # ========================================
    # User Rights (HIPAA Privacy Rule)
    # ========================================
    
    def export_user_phi(self, user_id: str) -> Dict[str, Any]:
        """
        Export all PHI for a user
        Supports right of access (45 CFR § 164.524)
        """
        # This would gather all PHI from various tables
        # and return it in a structured format
        
        # Log the export
        self.log_phi_access(
            user_id=user_id,
            user_email="system",
            resource_type="user_data",
            resource_id=user_id,
            phi_fields=["all"],
            purpose="patient_access_request",
            access_method="export"
        )
        
        return {
            "user_id": user_id,
            "export_date": datetime.utcnow().isoformat(),
            "phi_data": {}  # Would include all PHI
        }
    
    def minimum_necessary_filter(self, data: Dict[str, Any], purpose: str) -> Dict[str, Any]:
        """
        Apply minimum necessary rule
        HIPAA requires limiting PHI to minimum necessary for purpose
        """
        # Define what fields are necessary for each purpose
        necessary_fields = {
            "tax_calculation": ["income", "deductions"],
            "identity_verification": ["name", "pan", "aadhaar"],
            "health_deduction_verification": ["sec_80d_self", "sec_80d_parents"]
        }
        
        if purpose not in necessary_fields:
            # Default to all fields if purpose not defined
            return data
        
        # Filter to only necessary fields
        filtered_data = {
            k: v for k, v in data.items()
            if k in necessary_fields[purpose]
        }
        
        return filtered_data


# Helper functions

def generate_hipaa_compliant_id() -> str:
    """Generate HIPAA-compliant unique identifier"""
    return str(uuid.uuid4())


def sanitize_phi_for_logging(data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Remove PHI from data before logging
    HIPAA prohibits PHI in system logs unless encrypted
    """
    sanitized = data.copy()
    
    for field in HIPAADataClassification.PHI_FIELDS:
        if field in sanitized:
            sanitized[field] = "***REDACTED***"
    
    return sanitized

