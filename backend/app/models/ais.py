"""AIS (Annual Information Statement) model"""
from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
from app.database import Base

class AIS(Base):
    __tablename__ = "ais"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filing_id = Column(UUID(as_uuid=True), ForeignKey("filings.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    # Business receipts (reported by customers)
    business_receipts = Column(Integer, default=0)
    business_receipts_details = Column(JSON, nullable=True)
    
    # Professional fees
    professional_fees = Column(Integer, default=0)
    professional_fees_details = Column(JSON, nullable=True)
    
    # Interest income
    interest_income_savings = Column(Integer, default=0)
    interest_income_deposits = Column(Integer, default=0)
    interest_income_details = Column(JSON, nullable=True)
    
    # Dividend income
    dividend_income = Column(Integer, default=0)
    dividend_income_details = Column(JSON, nullable=True)
    
    # GST turnover
    gst_turnover = Column(Integer, default=0)
    gst_details = Column(JSON, nullable=True)
    
    # Cash deposits
    cash_deposits = Column(Integer, default=0)
    cash_deposits_details = Column(JSON, nullable=True)
    
    # Other transactions
    other_transactions = Column(JSON, nullable=True)
    
    # Uploaded file reference
    uploaded_file_url = Column(String, nullable=True)
    uploaded_file_name = Column(String, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationship
    filing = relationship("Filing", back_populates="ais")

