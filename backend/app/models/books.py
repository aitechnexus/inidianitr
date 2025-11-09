"""Books of Accounts model"""
from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import uuid
from app.database import Base

class BooksOfAccounts(Base):
    __tablename__ = "books_of_accounts"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filing_id = Column(UUID(as_uuid=True), ForeignKey("filings.id", ondelete="CASCADE"), nullable=False, unique=True)
    
    # Sales register (stored as JSON)
    sales_register = Column(JSON, nullable=True)
    total_sales = Column(Integer, default=0)
    
    # Purchase register (stored as JSON)
    purchase_register = Column(JSON, nullable=True)
    total_purchases = Column(Integer, default=0)
    
    # Expense ledger (stored as JSON)
    expense_ledger = Column(JSON, nullable=True)
    total_expenses = Column(Integer, default=0)
    
    # Profit & Loss statement (calculated)
    profit_loss = Column(JSON, nullable=True)
    gross_profit = Column(Integer, default=0)
    net_profit = Column(Integer, default=0)
    
    # Balance sheet (stored as JSON)
    balance_sheet = Column(JSON, nullable=True)
    
    # Uploaded files references
    uploaded_files_urls = Column(JSON, nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())
    
    # Relationship
    filing = relationship("Filing", back_populates="books")

