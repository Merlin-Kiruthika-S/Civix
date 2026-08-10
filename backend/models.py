import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    role = Column(String(50), default="citizen") # citizen, municipal_officer
    password_hash = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    reports = relationship("Report", back_populates="user")


class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True)
    code = Column(String(50), nullable=False, unique=True)
    description = Column(Text, nullable=True)

    issues = relationship("Issue", back_populates="department")
    tickets = relationship("Ticket", back_populates="department")


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    image_url = Column(String(255), nullable=False)
    image_hash = Column(String(64), nullable=True) # SHA256 / Perceptual Hash
    text_description = Column(Text, nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    location_name = Column(String(255), default="Unknown Location")
    ward = Column(String(50), default="Central Ward")
    
    # Authenticity metadata
    authenticity_status = Column(String(50), default="Genuine") # Genuine, Suspicious, Duplicate
    authenticity_confidence = Column(Integer, default=95)
    authenticity_reason = Column(Text, nullable=True)
    
    # AI Metadata
    ai_provider = Column(String(50), default="Local Demo Fallback") # Gemini Free Tier | Local Demo Fallback
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="reports")
    issues = relationship("Issue", back_populates="report", cascade="all, delete-orphan")


class Issue(Base):
    __tablename__ = "issues"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"), nullable=False)
    issue_type = Column(String(100), nullable=False) # Pothole, Garbage, Broken Streetlight, Water Leakage, Drainage Problem, Road Damage, Exposed Electrical Wire
    description = Column(Text, nullable=False)
    severity = Column(Integer, nullable=False) # 1-10
    priority = Column(String(50), nullable=False) # Emergency, High, Standard
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=False)
    confidence = Column(Integer, default=90)
    reason = Column(Text, nullable=False)
    
    report = relationship("Report", back_populates="issues")
    department = relationship("Department", back_populates="issues")
    ticket = relationship("Ticket", back_populates="issue", uselist=False, cascade="all, delete-orphan")


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    issue_id = Column(Integer, ForeignKey("issues.id"), nullable=False, unique=True)
    ticket_number = Column(String(50), unique=True, index=True, nullable=False)
    status = Column(String(50), default="Received") # Received, AI Verified, Assigned, In Progress, Resolved
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=False)
    assigned_to = Column(String(100), default="Unassigned")
    is_duplicate = Column(Boolean, default=False)
    master_ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=True)
    confirmations_count = Column(Integer, default=1)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    issue = relationship("Issue", back_populates="ticket")
    department = relationship("Department", back_populates="tickets")
    repair_verification = relationship("RepairVerification", back_populates="ticket", uselist=False)


class DuplicateGroup(Base):
    __tablename__ = "duplicate_groups"

    id = Column(Integer, primary_key=True, index=True)
    master_ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=False)
    report_count = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


class RepairVerification(Base):
    __tablename__ = "repair_verifications"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=False, unique=True)
    before_image_url = Column(String(255), nullable=False)
    after_image_url = Column(String(255), nullable=False)
    verification_status = Column(String(50), default="NEEDS_REVIEW") # VERIFIED, REJECTED, NEEDS_REVIEW
    match_score = Column(Float, default=15.0) # 0-100 score
    same_issue = Column(Boolean, default=False)
    same_location_context = Column(Boolean, default=False)
    repair_evidence = Column(Boolean, default=False)
    confidence = Column(Float, default=90.0)
    ai_provider = Column(String(100), default="Gemini Multimodal AI")
    notes = Column(Text, nullable=True)
    verified_at = Column(DateTime, default=datetime.datetime.utcnow)

    ticket = relationship("Ticket", back_populates="repair_verification")
