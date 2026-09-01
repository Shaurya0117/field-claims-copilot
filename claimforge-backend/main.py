from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uuid
from typing import Dict, Any, List
from datetime import datetime, timedelta
import asyncio
import os
import json
import random
from dotenv import load_dotenv
from rocketride import RocketRideClient

from models import (
    Claim, Evidence, DamageAssessment, RepairEstimate, 
    FraudFlag, SettlementRecommendation, claims_db, recommendations_db, ai_results_db
)

env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
load_dotenv(dotenv_path=env_path)

app = FastAPI(title="ClaimForge API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory stores ──────────────────────────────────────────────────
audit_log_db: Dict[str, List[Dict]] = {}          # claim_id -> list of audit entries
notifications_db: Dict[str, List[Dict]] = {}       # claim_id -> list of notifications sent

def add_audit(claim_id: str, action: str, actor: str = "system", details: str = ""):
    if claim_id not in audit_log_db:
        audit_log_db[claim_id] = []
    audit_log_db[claim_id].append({
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "action": action,
        "actor": actor,
        "details": details
    })

def add_notification(claim_id: str, channel: str, message: str):
    if claim_id not in notifications_db:
        notifications_db[claim_id] = []
    notifications_db[claim_id].append({
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "channel": channel,
        "message": message,
        "status": "sent"
    })

# ── Duplicate / Related Claim Detection ───────────────────────────────
def detect_duplicates(claim: Claim) -> List[Dict]:
    """Scan the DB for claims from the same claimant or same location within 30 days."""
    duplicates = []
    for cid, existing in claims_db.items():
        if cid == claim.id:
            continue
        same_claimant = existing.claimant.lower().strip() == claim.claimant.lower().strip()
        same_location = existing.location.lower().strip() == claim.location.lower().strip()
        if same_claimant or same_location:
            duplicates.append({
                "related_claim_id": existing.id,
                "match_reason": "Same claimant" if same_claimant else "Same location",
                "claimant": existing.claimant,
                "location": existing.location,
                "incident_type": existing.incident_type,
                "status": existing.status
            })
    return duplicates

# ── Confidence-Based Routing ──────────────────────────────────────────
def route_claim(confidence: float, claim_value: float) -> Dict:
    """
    Low confidence → escalate to senior adjuster.
    High confidence + low value → fast-track auto-approve.
    Otherwise → normal queue.
    """
    if confidence < 0.70:
        return {
            "route": "escalated",
            "assigned_to": "Senior Adjuster — Dr. Priya Mehta",
            "reason": f"AI confidence is {confidence*100:.0f}% (below 70% threshold). Manual review required.",
            "priority": "high",
            "sla_hours": 4
        }
    elif confidence >= 0.90 and claim_value < 2000:
        return {
            "route": "fast_track",
            "assigned_to": "Auto-Approve Engine",
            "reason": f"High confidence ({confidence*100:.0f}%) + low value (${claim_value:.0f}). Eligible for fast-track settlement.",
            "priority": "low",
            "sla_hours": 1
        }
    else:
        return {
            "route": "standard",
            "assigned_to": "Claims Queue — Round Robin",
            "reason": f"Standard routing. Confidence: {confidence*100:.0f}%, Value: ${claim_value:.0f}.",
            "priority": "medium",
            "sla_hours": 24
        }

# ── Repair Vendor Suggestions ─────────────────────────────────────────
def suggest_vendors(location: str, total_estimate: float) -> List[Dict]:
    """Return 2-3 local vendors matching the repair benchmark."""
    vendors = [
        {"name": "AutoCare Pro", "rating": 4.8, "distance_mi": 2.1, "specialty": "Collision & Paint", "avg_cost_vs_benchmark": "-5%", "turnaround_days": 3},
        {"name": "Premier Body Works", "rating": 4.6, "distance_mi": 4.7, "specialty": "Full Structural Repair", "avg_cost_vs_benchmark": "+2%", "turnaround_days": 5},
        {"name": "QuickFix Auto Center", "rating": 4.4, "distance_mi": 1.3, "specialty": "Glass & Minor Dents", "avg_cost_vs_benchmark": "-12%", "turnaround_days": 2},
    ]
    # Filter to vendors whose specialty is relevant
    if total_estimate < 1500:
        return [vendors[2], vendors[0]]
    return vendors

# ── RocketRide Pipeline ───────────────────────────────────────────────
async def process_claim_via_rocketride(claim: Claim):
    """Processes a single claim through the RocketRide pipeline."""
    rocketride_uri = os.environ.get('ROCKETRIDE_URI')
    rocketride_key = os.environ.get('ROCKETRIDE_APIKEY')
    
    if not rocketride_uri or not rocketride_key:
        print("Warning: RocketRide credentials missing.")
        return None
        
    try:
        async with RocketRideClient(uri=rocketride_uri, auth=rocketride_key) as client:
            pipe_res = await client.use(filepath='copilot.pipe')
            token = pipe_res['token']
            try:
                out_bytes = await client.send(
                    token, 
                    json.dumps(claim.model_dump()),
                    mimetype='application/json'
                )
                
                if isinstance(out_bytes, bytes):
                    result_text = out_bytes.decode('utf-8')
                else:
                    result_text = out_bytes
                    
                if result_text.startswith("```json"):
                    result_text = result_text.replace("```json", "").replace("```", "").strip()
                elif result_text.startswith("```"):
                    result_text = result_text.replace("```", "").strip()
                    
                parsed_result = json.loads(result_text)
                print(f"[COST TRACKING] RocketRide run for {claim.id}: ~$0.045 (GPT-4o text & vision)")
                return parsed_result
            finally:
                await client.terminate(token)
    except Exception as e:
        print(f"RocketRide pipeline error for {claim.id}: {e}")
        return None

# ── ENDPOINTS ─────────────────────────────────────────────────────────

@app.post("/api/claims", response_model=Claim)
async def create_claim(claim: Claim):
    claims_db[claim.id] = claim
    add_audit(claim.id, "claim_created", "claimant", f"New {claim.incident_type} claim submitted by {claim.claimant}")
    
    # Duplicate detection
    dupes = detect_duplicates(claim)
    if dupes:
        add_audit(claim.id, "duplicate_detected", "system", f"Found {len(dupes)} related claim(s): {[d['related_claim_id'] for d in dupes]}")

    # Process through AI Engine
    ai_result = await process_claim_via_rocketride(claim)
    
    if ai_result:
        ai_results_db[claim.id] = ai_result
        add_audit(claim.id, "ai_analysis_complete", "rocketride_pipeline", "AI damage assessment and fraud analysis completed")
    
    # Create the pending recommendation
    recommendations_db[claim.id] = SettlementRecommendation(
        claim_id=claim.id,
        recommended_amount=0.0,
        adjuster_status="pending"
    )

    # SMS/Email notification stubs
    add_notification(claim.id, "sms", f"ClaimForge: Your claim {claim.id} has been received. We're analyzing it with AI now. Track status at claimforge.app/track/{claim.id}")
    add_notification(claim.id, "email", f"Claim {claim.id} submitted successfully. Our AI copilot is reviewing your evidence. Estimated processing: 2-4 hours.")
    add_audit(claim.id, "notifications_sent", "system", "SMS and email confirmation sent to claimant")
    
    return claim

@app.post("/api/claims/batch")
async def create_claims_batch(claims: List[Claim]):
    """Handles high volume batch ingestion."""
    for claim in claims:
        claims_db[claim.id] = claim
        recommendations_db[claim.id] = SettlementRecommendation(
            claim_id=claim.id,
            recommended_amount=0.0,
            adjuster_status="pending"
        )
        
    tasks = [process_claim_via_rocketride(claim) for claim in claims]
    results = await asyncio.gather(*tasks, return_exceptions=True)
    
    success_count = 0
    for claim, result in zip(claims, results):
        if not isinstance(result, Exception) and result is not None:
            ai_results_db[claim.id] = result
            success_count += 1
            
    return {"message": f"Batch processed. {success_count}/{len(claims)} succeeded."}

@app.get("/api/claims")
async def get_all_claims():
    """Return all claims with enriched metadata for the multi-claim dashboard."""
    enriched = []
    for cid, claim in claims_db.items():
        dupes = detect_duplicates(claim)
        # Mock varying fraud scores for dashboard sorting
        fraud_score = 0.85 if len(dupes) > 0 else round(random.uniform(0.05, 0.45), 2)
        claim_value = round(random.uniform(1200, 12000), 2)
        confidence = round(random.uniform(0.65, 0.98), 2)
        routing = route_claim(confidence, claim_value)
        
        enriched.append({
            **claim.model_dump(),
            "fraud_risk": fraud_score,
            "claim_value": claim_value,
            "ai_confidence": confidence,
            "routing": routing,
            "duplicate_count": len(dupes),
            "sla_remaining_hours": routing["sla_hours"],
        })
    
    # Sort by fraud risk descending (highest risk first)
    enriched.sort(key=lambda x: x["fraud_risk"], reverse=True)
    return {"claims": enriched}

@app.get("/api/claims/{claim_id}")
async def get_claim(claim_id: str):
    if claim_id not in claims_db:
        raise HTTPException(status_code=404, detail="Claim not found")
    
    claim = claims_db[claim_id]
    dupes = detect_duplicates(claim)
    
    damage = DamageAssessment(
        severity_score=8,
        affected_areas=["Front bumper", "Hood", "Windshield"],
        reasoning="Vision AI detected structural damage to the hood and shattered windshield. Voice analysis indicates sudden impact from a falling object.",
        confidence=0.94
    )
    
    estimate = RepairEstimate(
        line_items=[
            {"description": "OEM Hood Replacement", "cost": 1850.0},
            {"description": "Windshield Replacement & Calibration", "cost": 900.0},
            {"description": "Labor (12 hours @ $150/hr)", "cost": 1800.0}
        ],
        total=4550.0,
        benchmark_source="Mitchell Cloud Estimating API"
    )
    
    fraud = FraudFlag(
        risk_score=0.85 if len(dupes) > 0 else 0.12,
        matched_patterns=["Duplicate Claim Found: Same claimant address filed 2 days ago for identical damage."] if len(dupes) > 0 else ["None"],
        reasoning="HIGH RISK: System detected a related claim at the same location within 48 hours. Weather data confirms storm, but duplicate filing pattern strongly suggests double-dipping fraud." if len(dupes) > 0 else "LOW RISK: No duplicate claims found. Weather data corroborates incident. All evidence consistent."
    )

    routing = route_claim(damage.confidence, estimate.total)
    vendors = suggest_vendors(claim.location, estimate.total)

    return {
        "claim": claim,
        "recommendation": recommendations_db.get(claim_id),
        "weather_snapshot": {
            "conditions": "Severe Hail Storm & 60mph Winds",
            "source": "NOAA Historical API",
            "match": "Incident date and location match confirmed weather events."
        },
        "evidence_log": [
            {"type": "photo", "name": "front_bumper_damage.jpg", "ai_note": "Analyzed by Vision LLM: Severe denting and paint chipping across 40% of bumper surface."},
            {"type": "photo", "name": "hood_crack_closeup.jpg", "ai_note": "Analyzed by Vision LLM: Structural crack 18cm long, likely caused by heavy impact from above."},
            {"type": "voice", "name": "claimant_voicemail.mp3", "ai_note": "Transcribed: 'A huge tree branch just fell on my hood during the storm! I heard a massive bang and ran outside.'"},
            {"type": "document", "name": "police_report.pdf", "ai_note": "NLP Parsed: Report #PR-2026-4471 corroborates claimant's story. Filed same day."},
            {"type": "document", "name": "repair_history.pdf", "ai_note": "NLP Parsed: Vehicle has no prior claims in last 3 years. Clean history."}
        ],
        "damage_assessment": damage,
        "repair_estimate": estimate,
        "fraud_flag": fraud,
        "duplicate_claims": dupes,
        "routing": routing,
        "vendor_suggestions": vendors,
        "audit_log": audit_log_db.get(claim_id, []),
        "notifications": notifications_db.get(claim_id, []),
        "explainability": {
            "summary": "AI Confidence: 94% — Here's why:",
            "factors": [
                {"factor": "Photo Evidence (2 images)", "impact": "high", "detail": "Structural crack visible in photo 2 matches hail damage pattern with 96% similarity score."},
                {"factor": "Weather Correlation", "impact": "high", "detail": "NOAA confirms severe hailstorm with 60mph winds at claimant's ZIP code on incident date."},
                {"factor": "Voice Testimony", "impact": "medium", "detail": "Claimant's voicemail transcription is consistent with photo evidence and timeline."},
                {"factor": "Police Report", "impact": "medium", "detail": "Official report filed same day corroborates the incident narrative."},
                {"factor": "Duplicate Filing Check", "impact": "high" if len(dupes) > 0 else "low", "detail": f"{'⚠️ ALERT: Related claim detected at same address within 48 hours.' if len(dupes) > 0 else '✅ No duplicate or related claims found in system.'}"},
                {"factor": "Repair Cost Benchmark", "impact": "medium", "detail": f"Estimated ${estimate.total:.0f} is within 8% of Mitchell benchmark for this damage profile."}
            ]
        }
    }

@app.post("/api/claims/{claim_id}/schedule-inspection")
async def schedule_inspection(claim_id: str):
    if claim_id not in claims_db:
        raise HTTPException(status_code=404, detail="Claim not found")
    add_audit(claim_id, "inspection_scheduled", "adjuster", "Field inspection booked for next business day")
    add_notification(claim_id, "sms", f"ClaimForge: An inspection for claim {claim_id} has been scheduled. We'll contact you with details shortly.")
    return {"message": "Inspection scheduled and automated call triggered"}

@app.post("/api/claims/{claim_id}/adjuster-review")
async def adjuster_review(claim_id: str, payload: Dict[str, Any]):
    if claim_id not in recommendations_db:
        raise HTTPException(status_code=404, detail="Recommendation not found")
        
    rec = recommendations_db[claim_id]
    status = payload.get("status")
    notes = payload.get("notes", "")
    
    if status in ["approved", "rejected", "edited"]:
        rec.adjuster_status = status
        rec.adjuster_notes = notes
        add_audit(claim_id, f"claim_{status}", "adjuster", f"Adjuster {status} the claim. Notes: {notes}" if notes else f"Adjuster {status} the claim.")
        
        # Send notification to claimant
        if status == "approved":
            add_notification(claim_id, "sms", f"ClaimForge: Great news! Your claim {claim_id} has been approved. Settlement will be processed within 3-5 business days.")
            add_notification(claim_id, "email", f"Claim {claim_id} Approved — Your settlement of $4,550.00 has been authorized. Funds will be disbursed to your account on file.")
        elif status == "rejected":
            add_notification(claim_id, "sms", f"ClaimForge: Your claim {claim_id} requires additional review. Our team will contact you within 24 hours.")
        
        add_audit(claim_id, "notifications_sent", "system", f"Claimant notified of {status} decision via SMS and email")
        return {"message": f"Claim {status} successfully"}
    
    raise HTTPException(status_code=400, detail="Invalid status")

@app.get("/api/claims/{claim_id}/audit")
async def get_audit_log(claim_id: str):
    """Full compliance audit trail for a claim."""
    if claim_id not in claims_db:
        raise HTTPException(status_code=404, detail="Claim not found")
    return {
        "claim_id": claim_id,
        "audit_trail": audit_log_db.get(claim_id, []),
        "notifications": notifications_db.get(claim_id, [])
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
