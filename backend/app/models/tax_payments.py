"""Tax Payments model"""
from sqlalchemy import Column, DateTime, ForeignKey, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
from app.database import Base

class TaxPayments(Base):
    __tablename__ = "tax_payments"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filing_id = Column(UUID(as_uuid=True), ForeignKey("filings.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    # TDS on salary (Section 192)
    tds_salary = Column(Integer, default=0)
    
    # TDS on business income by section
    tds_194c_contractor = Column(Integer, default=0)
    tds_194j_professional = Column(Integer, default=0)
    tds_194h_commission = Column(Integer, default=0)
    tds_194i_rent = Column(Integer, default=0)
    tds_other = Column(Integer, default=0)
    
    # TCS (Tax Collected at Source)
    tcs = Column(Integer, default=0)
    
    # Advance tax (Quarterly)
    advance_tax_q1 = Column(Integer, default=0)  # June 15
    advance_tax_q2 = Column(Integer, default=0)  # September 15
    advance_tax_q3 = Column(Integer, default=0)  # December 15
    advance_tax_q4 = Column(Integer, default=0)  # March 15
    
    # Self-assessment tax
    self_assessment_tax = Column(Integer, default=0)
    
    # Additional data (JSON for dates, deductor details, etc.)
    extra_data = Column(JSON, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationship
    filing = relationship("Filing", back_populates="tax_payments")

