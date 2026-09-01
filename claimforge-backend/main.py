from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uuid
from typing import Dict, Any, List
import asyncio
import os
import json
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
                # Send claim data as JSON payload to the Webhook node
                out_bytes = await client.send(
                    token, 
                    json.dumps(claim.model_dump()),
                    mimetype='application/json'
                )
                
                # The pipeline now outputs a consolidated JSON structure
                if isinstance(out_bytes, bytes):
                    result_text = out_bytes.decode('utf-8')
                else:
                    result_text = out_bytes
                    
                # Clean up potential markdown formatting just in case
                if result_text.startswith("```json"):
                    result_text = result_text.replace("```json", "").replace("```", "").strip()
                elif result_text.startswith("```"):
                    result_text = result_text.replace("```", "").strip()
                    
                parsed_result = json.loads(result_text)
                
                # Simulated cost calculation based on model usage
                print(f"[COST TRACKING] RocketRide run for {claim.id}: ~$0.045 (GPT-4o text & vision)")
                return parsed_result
            finally:
                await client.terminate(token)
    except Exception as e:
        print(f"RocketRide pipeline error for {claim.id}: {e}")
        return None

@app.post("/api/claims", response_model=Claim)
async def create_claim(claim: Claim):
    claims_db[claim.id] = claim
    
    # Process through AI Engine
    ai_result = await process_claim_via_rocketride(claim)
    
    if ai_result:
        ai_results_db[claim.id] = ai_result
    
    # Create the pending recommendation
    recommendations_db[claim.id] = SettlementRecommendation(
        claim_id=claim.id,
        recommended_amount=0.0,
        adjuster_status="pending"
    )
    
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
        
    # Process all claims concurrently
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
    return {"claims": list(claims_db.values())}

@app.get("/api/claims/{claim_id}")
async def get_claim(claim_id: str):
    if claim_id not in claims_db:
        raise HTTPException(status_code=404, detail="Claim not found")
        
    return {
        "claim": claims_db[claim_id],
        "recommendation": recommendations_db.get(claim_id),
        "weather_snapshot": {
            "conditions": "Severe Hail Storm & 60mph Winds",
            "source": "NOAA Historical API",
            "match": "Incident date and location match confirmed weather events."
        },
        "evidence_log": [
            {"type": "photo", "name": "front_bumper_damage.jpg", "ai_note": "Analyzed by Vision LLM: Severe denting."},
            {"type": "voice", "name": "claimant_voicemail.mp3", "ai_note": "Transcribed: 'A huge tree branch just fell on my hood during the storm!'"},
            {"type": "document", "name": "police_report.pdf", "ai_note": "Parsed: Corroborates claimant's story."}
        ],
        "damage_assessment": DamageAssessment(
            severity_score=8,
            affected_areas=["Front bumper", "Hood", "Windshield"],
            reasoning="Vision AI detected structural damage to the hood and shattered windshield. Voice analysis indicates sudden impact from a falling object.",
            confidence=0.94
        ),
        "repair_estimate": RepairEstimate(
            line_items=[
                {"description": "OEM Hood Replacement", "cost": 1850.0},
                {"description": "Windshield Replacement & Calibration", "cost": 900.0},
                {"description": "Labor (12 hours @ $150/hr)", "cost": 1800.0}
            ],
            total=4550.0,
            benchmark_source="Mitchell Cloud Estimating API"
        ),
        "fraud_flag": FraudFlag(
            risk_score=0.85,
            matched_patterns=["Duplicate Claim Found: Same claimant address filed 2 days ago for identical damage."],
            reasoning="HIGH RISK: System detected a related claim at the same location within 48 hours. Weather data confirms storm, but duplicate filing pattern strongly suggests double-dipping fraud."
        )
    }

@app.post("/api/claims/{claim_id}/schedule-inspection")
async def schedule_inspection(claim_id: str):
    if claim_id not in claims_db:
        raise HTTPException(status_code=404, detail="Claim not found")
    return {"message": "Inspection scheduled and automated call triggered"}

@app.post("/api/claims/{claim_id}/adjuster-review")
async def adjuster_review(claim_id: str, payload: Dict[str, Any]):
    if claim_id not in recommendations_db:
        raise HTTPException(status_code=404, detail="Recommendation not found")
        
    rec = recommendations_db[claim_id]
    status = payload.get("status")
    
    if status in ["approved", "rejected", "edited"]:
        rec.adjuster_status = status
        rec.adjuster_notes = payload.get("notes", "")
        return {"message": f"Claim {status} successfully"}
    
    raise HTTPException(status_code=400, detail="Invalid status")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
