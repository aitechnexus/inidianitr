"""Filing Verification model"""
from sqlalchemy import Column, String, DateTime, ForeignKey, Enum, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
import enum
from app.database import Base

class VerificationCapacity(str, enum.Enum):
    SELF = "Self"
    REPRESENTATIVE = "Representative"

class FilingVerification(Base):
    __tablename__ = "filing_verification"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filing_id = Column(UUID(as_uuid=True), ForeignKey("filings.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    # Declaration
    declaration_accepted = Column(Boolean, default=False)
    
    # Capacity
    capacity = Column(Enum(VerificationCapacity), default=VerificationCapacity.SELF)
    
    # Representative details (if applicable)
    representative_name = Column(String, nullable=True)
    representative_pan = Column(String(10), nullable=True)
    
    # Place and date
    place_of_filing = Column(String, nullable=True)
    verification_date = Column(DateTime, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationship
    filing = relationship("Filing", back_populates="verification")

