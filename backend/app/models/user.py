"""User model"""
from sqlalchemy import Column, String, DateTime, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
import enum
from app.database import Base

class ResidentialStatus(str, enum.Enum):
    RESIDENT = "Resident"
    NON_RESIDENT = "Non-Resident"
    RNOR = "Resident but Not Ordinarily Resident"

class Gender(str, enum.Enum):
    MALE = "Male"
    FEMALE = "Female"
    OTHER = "Other"

class User(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    
    # Personal details
    pan = Column(String(10), nullable=True)
    aadhaar_masked = Column(String(16), nullable=True)  # Masked for security
    dob = Column(DateTime, nullable=True)
    gender = Column(Enum(Gender), nullable=True)
    mobile = Column(String(10), nullable=True)
    residential_status = Column(Enum(ResidentialStatus), default=ResidentialStatus.RESIDENT)
    
    # Address
    address_line1 = Column(String, nullable=True)
    address_line2 = Column(String, nullable=True)
    city = Column(String, nullable=True)
    state = Column(String, nullable=True)
    pincode = Column(String(6), nullable=True)
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), server_default=func.now())

