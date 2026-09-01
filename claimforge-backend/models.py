from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uuid

# Models for the FastAPI backend
class Evidence(BaseModel):
    id: str
    type: str # 'photo' or 'video' or 'doc'
    file_url: str
    uploaded_at: datetime

class Claim(BaseModel):
    id: str
    policy_id: str
    claimant: str
    incident_type: str # 'property' or 'auto'
    incident_date: str
    location: str
    status: str
    evidence: List[Evidence] = []

class DamageAssessment(BaseModel):
    severity_score: int # 1 to 10
    affected_areas: List[str]
    reasoning: str
    confidence: float

class LineItem(BaseModel):
    description: str
    cost: float

class RepairEstimate(BaseModel):
    line_items: List[LineItem]
    total: float
    benchmark_source: str

class FraudFlag(BaseModel):
    risk_score: float # 0 to 1
    matched_patterns: List[str]
    reasoning: str

class SettlementRecommendation(BaseModel):
    claim_id: str
    recommended_amount: float
    supporting_evidence: List[str] = []
    adjuster_status: str # 'pending', 'approved', 'rejected'
    adjuster_notes: Optional[str] = None
    
# In-memory database
claims_db = {}
recommendations_db = {}
ai_results_db = {}
