"""Form 26AS model - for uploaded TDS details"""
from sqlalchemy import Column, String, DateTime, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
from app.database import Base

class Form26AS(Base):
    __tablename__ = "form26as"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filing_id = Column(UUID(as_uuid=True), ForeignKey("filings.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    # TDS sections (stored as JSON)
    # Format: {"192": [...], "194C": [...], "194J": [...]}
    tds_sections = Column(JSON, nullable=True)
    
    # Advance tax details (quarterly)
    advance_tax = Column(JSON, nullable=True)
    
    # Self-assessment tax
    self_assessment_tax = Column(JSON, nullable=True)
    
    # Refunds received
    refunds = Column(JSON, nullable=True)
    
    # High-value transactions
    high_value_transactions = Column(JSON, nullable=True)
    
    # Uploaded file reference
    uploaded_file_url = Column(String, nullable=True)
    uploaded_file_name = Column(String, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationship
    filing = relationship("Filing", back_populates="form26as")

