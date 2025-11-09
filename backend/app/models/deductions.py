"""Deductions model"""
from sqlalchemy import Column, DateTime, ForeignKey, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
from app.database import Base

class Deductions(Base):
    __tablename__ = "deductions"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filing_id = Column(UUID(as_uuid=True), ForeignKey("filings.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    # Section 80C (max 1,50,000)
    sec_80c_lic = Column(Integer, default=0)
    sec_80c_ppf = Column(Integer, default=0)
    sec_80c_elss = Column(Integer, default=0)
    sec_80c_nsc = Column(Integer, default=0)
    sec_80c_home_loan_principal = Column(Integer, default=0)
    sec_80c_tuition_fees = Column(Integer, default=0)
    sec_80c_other = Column(Integer, default=0)
    
    # Section 80CCC (Pension fund)
    sec_80ccc = Column(Integer, default=0)
    
    # Section 80CCD(1) - NPS employee contribution
    sec_80ccd_1 = Column(Integer, default=0)
    
    # Section 80CCD(1B) - Additional NPS (max 50,000)
    sec_80ccd_1b = Column(Integer, default=0)
    
    # Section 80CCD(2) - NPS employer contribution
    sec_80ccd_2 = Column(Integer, default=0)
    
    # Section 80D - Medical insurance
    sec_80d_self = Column(Integer, default=0)
    sec_80d_parents = Column(Integer, default=0)
    sec_80d_parents_senior = Column(Integer, default=0)
    
    # Section 80DD - Disabled dependent
    sec_80dd = Column(Integer, default=0)
    
    # Section 80DDB - Medical treatment
    sec_80ddb = Column(Integer, default=0)
    
    # Section 80E - Education loan interest
    sec_80e = Column(Integer, default=0)
    
    # Section 80G - Donations
    sec_80g_100_percent = Column(Integer, default=0)
    sec_80g_50_percent = Column(Integer, default=0)
    
    # Section 80GG - Rent paid (if no HRA)
    sec_80gg = Column(Integer, default=0)
    
    # Section 80TTA - Interest on savings (max 10,000)
    sec_80tta = Column(Integer, default=0)
    
    # Section 80TTB - Interest for senior citizens (max 50,000)
    sec_80ttb = Column(Integer, default=0)
    
    # Section 80U - Self disabled
    sec_80u = Column(Integer, default=0)
    
    # Additional deductions (JSON for flexibility)
    other_deductions = Column(JSON, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationship
    filing = relationship("Filing", back_populates="deductions")

