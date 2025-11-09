"""Income Details model"""
from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
from app.database import Base

class IncomeDetails(Base):
    __tablename__ = "income_details"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filing_id = Column(UUID(as_uuid=True), ForeignKey("filings.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    # Salary income
    salary_gross = Column(Integer, default=0)
    salary_allowances = Column(Integer, default=0)
    salary_hra = Column(Integer, default=0)
    salary_perquisites = Column(Integer, default=0)
    salary_profits_in_lieu = Column(Integer, default=0)
    
    # House property
    house_property_rental = Column(Integer, default=0)
    house_property_loan_interest = Column(Integer, default=0)
    house_property_municipal_taxes = Column(Integer, default=0)
    
    # Business/Professional income
    business_gross_receipts = Column(Integer, default=0)
    business_expenses = Column(Integer, default=0)
    business_net_profit = Column(Integer, default=0)
    business_presumptive_income = Column(Integer, default=0)
    
    # Capital gains
    capital_gains_stcg_equity = Column(Integer, default=0)
    capital_gains_stcg_other = Column(Integer, default=0)
    capital_gains_ltcg_equity = Column(Integer, default=0)
    capital_gains_ltcg_other = Column(Integer, default=0)
    capital_gains_exemptions = Column(Integer, default=0)
    
    # Other sources
    other_sources_interest_savings = Column(Integer, default=0)
    other_sources_interest_deposits = Column(Integer, default=0)
    other_sources_dividend = Column(Integer, default=0)
    other_sources_other = Column(Integer, default=0)
    
    # GST (separate from income tax)
    gst_output = Column(Integer, default=0)
    gst_input = Column(Integer, default=0)
    
    # Additional data (JSON for flexibility)
    extra_data = Column(JSON, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationship
    filing = relationship("Filing", back_populates="income_details")

