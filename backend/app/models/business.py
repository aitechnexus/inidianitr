"""Business Profile model"""
from sqlalchemy import Column, String, DateTime, ForeignKey, Enum, Integer, Boolean, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
import enum
from app.database import Base

class EntityType(str, enum.Enum):
    INDIVIDUAL = "Individual"
    SOLE_PROPRIETORSHIP = "Sole Proprietorship"
    PARTNERSHIP = "Partnership"
    LLP = "LLP"
    PRIVATE_LIMITED = "Private Limited"
    HUF = "HUF"

class PresumptiveScheme(str, enum.Enum):
    SECTION_44AD = "44AD"
    SECTION_44ADA = "44ADA"
    SECTION_44AE = "44AE"
    NONE = "None"

class BusinessProfile(Base):
    __tablename__ = "business_profiles"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filing_id = Column(UUID(as_uuid=True), ForeignKey("filings.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    # Business details
    entity_type = Column(Enum(EntityType), nullable=False)
    nature_of_business = Column(String, nullable=True)
    nature_of_business_code = Column(String, nullable=True)  # ITD code
    turnover = Column(Integer, nullable=True)  # Annual turnover in INR
    
    # Presumptive taxation
    is_presumptive = Column(Boolean, default=False)
    presumptive_scheme = Column(Enum(PresumptiveScheme), default=PresumptiveScheme.NONE)
    presumptive_rate = Column(Integer, nullable=True)  # 6, 8, or 50 (percentage)
    
    # Books of accounts
    books_maintained = Column(Boolean, default=False)
    audit_applicable = Column(Boolean, default=False)
    
    # Additional data
    extra_data = Column(JSON, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationship
    filing = relationship("Filing", back_populates="business_profile")

