from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class IssueDetectedSchema(BaseModel):
    issue_type: str
    description: str
    severity: int = Field(..., ge=1, le=10)
    priority: str # Emergency, High, Standard
    department: str # Public Works, Sanitation, Electrical, Water Department, Drainage
    confidence: int = Field(..., ge=0, le=100)
    reason: str

class AuthenticityCheckResult(BaseModel):
    status: str # Genuine, Suspicious, Duplicate
    confidence: int
    reason: str

class DuplicateCheckResult(BaseModel):
    is_duplicate: bool
    master_ticket_id: Optional[int] = None
    master_ticket_number: Optional[str] = None
    distance_meters: Optional[float] = None
    confirmations_count: int = 1
    reason: str

class AIAnalysisResult(BaseModel):
    ai_provider: str # Gemini Free Tier | Local Demo Fallback
    authenticity: AuthenticityCheckResult
    duplicate_check: DuplicateCheckResult
    issues: List[IssueDetectedSchema]

class ReportCreateSchema(BaseModel):
    image_url: str
    text_description: Optional[str] = ""
    latitude: float
    longitude: float
    location_name: Optional[str] = "Unknown Location"
    ward: Optional[str] = "Central Ward"
    ai_provider: str
    authenticity_status: str
    authenticity_confidence: int
    authenticity_reason: str
    issues: List[IssueDetectedSchema]

class IssueResponseSchema(BaseModel):
    id: int
    issue_type: str
    description: str
    severity: int
    priority: str
    department_id: int
    department_name: Optional[str] = None
    confidence: int
    reason: str
    ticket_id: Optional[int] = None
    ticket_number: Optional[str] = None
    status: Optional[str] = "Received"

    class Config:
        from_attributes = True

class ReportResponseSchema(BaseModel):
    id: int
    image_url: str
    text_description: Optional[str]
    latitude: float
    longitude: float
    location_name: str
    ward: str
    authenticity_status: str
    authenticity_confidence: int
    authenticity_reason: Optional[str]
    ai_provider: str
    created_at: datetime
    issues: List[IssueResponseSchema] = []

    class Config:
        from_attributes = True

class TicketResponseSchema(BaseModel):
    id: int
    ticket_number: str
    issue_id: int
    issue_type: str
    description: str
    severity: int
    priority: str
    department_id: int
    department_name: str
    status: str
    assigned_to: str
    is_duplicate: bool
    master_ticket_id: Optional[int]
    confirmations_count: int
    image_url: str
    latitude: float
    longitude: float
    location_name: str
    ward: str
    reason: str
    ai_provider: str
    created_at: datetime
    updated_at: datetime
    after_image_url: Optional[str] = None
    verification_status: Optional[str] = None
    match_score: Optional[float] = None
    same_issue: Optional[bool] = None
    same_location_context: Optional[bool] = None
    repair_evidence: Optional[bool] = None
    verification_confidence: Optional[float] = None
    verification_ai_provider: Optional[str] = None

class TicketStatusUpdateSchema(BaseModel):
    status: str

class RepairProofSchema(BaseModel):
    after_image_url: str
    notes: Optional[str] = ""

class RepairVerificationResponseSchema(BaseModel):
    ticket_id: int
    verification_status: str # VERIFIED | REJECTED | NEEDS_REVIEW
    match_score: float
    same_issue: bool = False
    same_location_context: bool = False
    repair_evidence: bool = False
    confidence: float = 0.0
    ai_provider: str = "Gemini Multimodal AI"
    before_image_url: str
    after_image_url: str
    explanation: str

class DashboardStatsSchema(BaseModel):
    total_complaints: int
    emergency_complaints: int
    high_priority_complaints: int
    standard_complaints: int
    pending_complaints: int
    resolved_complaints: int
    authenticity_rate: float
    avg_resolution_hours: float

class UserResponseSchema(BaseModel):
    id: int
    name: str
    email: str
    role: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class LoginRequestSchema(BaseModel):
    email: str
    password: str

class RegisterRequestSchema(BaseModel):
    name: str
    email: str
    password: str
    role: Optional[str] = "citizen"

class AuthTokenResponseSchema(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponseSchema

