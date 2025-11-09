"""Filing model"""
from sqlalchemy import Column, String, DateTime, ForeignKey, Enum, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
import enum
from app.database import Base

class ITRForm(str, enum.Enum):
    ITR1 = "ITR1"
    ITR2 = "ITR2"
    ITR3 = "ITR3"
    ITR4 = "ITR4"

class TaxRegime(str, enum.Enum):
    OLD = "old"
    NEW = "new"

class FilingStatus(str, enum.Enum):
    DRAFT = "draft"
    CALCULATED = "calculated"
    PAID = "paid"
    READY_FOR_EXPORT = "ready_for_export"
    EXPORTED = "exported"

class FilingMode(str, enum.Enum):
    QUESTIONNAIRE = "questionnaire"
    UPLOAD = "upload"
    HYBRID = "hybrid"

class Filing(Base):
    __tablename__ = "filings"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Filing details
    ay = Column(String, nullable=False)  # Assessment Year e.g., "2024-25"
    form = Column(Enum(ITRForm), nullable=False)
    regime = Column(Enum(TaxRegime), nullable=False)
    status = Column(Enum(FilingStatus), default=FilingStatus.DRAFT)
    filing_mode = Column(Enum(FilingMode), default=FilingMode.QUESTIONNAIRE)
    
    # Data storage
    payload_json = Column(JSON, nullable=True)  # All input data
    calc_result_json = Column(JSON, nullable=True)  # Tax calculation result
    
    # Provider info
    provider = Column(String, nullable=True)
    provider_ref = Column(String, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationships
    business_profile = relationship("BusinessProfile", back_populates="filing", uselist=False)
    income_details = relationship("IncomeDetails", back_populates="filing", uselist=False)
    deductions = relationship("Deductions", back_populates="filing", uselist=False)
    tax_payments = relationship("TaxPayments", back_populates="filing", uselist=False)
    verification = relationship("FilingVerification", back_populates="filing", uselist=False)
    form26as = relationship("Form26AS", back_populates="filing", uselist=False)
    ais = relationship("AIS", back_populates="filing", uselist=False)
    books = relationship("BooksOfAccounts", back_populates="filing", uselist=False)

