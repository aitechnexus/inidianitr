"""Bank Account model"""
from sqlalchemy import Column, String, DateTime, ForeignKey, Enum, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
import enum
from app.database import Base

class AccountType(str, enum.Enum):
    SAVINGS = "Savings"
    CURRENT = "Current"

class BankAccount(Base):
    __tablename__ = "bank_accounts"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Account details
    account_number = Column(String, nullable=False)
    ifsc_code = Column(String(11), nullable=False)
    account_type = Column(Enum(AccountType), nullable=False)
    bank_name = Column(String, nullable=True)
    branch = Column(String, nullable=True)
    
    # Refund account
    is_primary_refund = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

