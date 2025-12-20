from fastapi import APIRouter, HTTPException, Depends
from ..quantum.bb84 import BB84Protocol
from ..security.key_manager import key_manager
from ..security.encryption import AESCipher
from .schemas import (
    SimulationRequest, SimulationResponse, 
    EncryptionRequest, EncryptionResponse, 
    DecryptionRequest, DecryptionResponse,
    StatusResponse,
    AnalysisRequest, AnalysisResponse,
    AnalyticsMetrics, QBERPoint
)
from .logger import Logger
from ..security.firestore_logger import log_session, log_attack
from ..intelligence.analyzer import SecurityAnalyzer
import binascii
from typing import List

from ..security.auth import verify_token
from firebase_admin import firestore
from ..config.firebase_config import get_db

router = APIRouter()

@router.get("/analytics/me", response_model=AnalyticsMetrics)
def get_analytics(user=Depends(verify_token)):
    uid = user["uid"]
    db = get_db()
    
    if not db:
        raise HTTPException(status_code=503, detail="Database unavailable")
        
    docs = db.collection("sessions").where("userId", "==", uid).stream()
    
    total = 0
    secure = 0
    compromised = 0
    eve = 0
    total_qber = 0.0
    
    for doc in docs:
        data = doc.to_dict()
        total += 1
        if data.get("isSecure"):
            secure += 1
        else:
            compromised += 1
            
        if data.get("evePresent"):
            eve += 1
            
        total_qber += data.get("qber", 0.0)
        
    avg_qber = total_qber / total if total > 0 else 0.0
    
    return AnalyticsMetrics(
        totalSessions=total,
        secureSessions=secure,
        compromisedSessions=compromised,
        eveDetected=eve,
        averageQBER=avg_qber
    )

@router.get("/analytics/qber", response_model=List[QBERPoint])
def get_qber_timeline(user=Depends(verify_token)):
    uid = user["uid"]
    db = get_db()
    
    if not db:
        raise HTTPException(status_code=503, detail="Database unavailable")
        
    # Get last 50 sessions for timeline
    docs = (
        db.collection("sessions")
        .where("userId", "==", uid)
        .order_by("createdAt", direction=firestore.Query.ASCENDING) # Ascending for chart
        .limit(50)
        .stream()
    )
    
    points = []
    for doc in docs:
        data = doc.to_dict()
        created_at = data.get("createdAt")
        # Firestore timestamp to millis
        ts = int(created_at.timestamp() * 1000) if created_at else 0
        
        points.append(QBERPoint(
            time=ts,
            qber=data.get("qber", 0.0)
        ))
        
    return points

@router.post("/start-session")
def start_session(user=Depends(verify_token)):
    user_id = user["uid"]
    db = get_db()
    
    if not db:
        raise HTTPException(status_code=503, detail="Database unavailable")

    # existing session logic (mocked/implied by previous context, writing to 'sessions' collection)
    # The previous log_session function does this similarly, but this is a specific user-triggered start
    
    doc_ref = db.collection("sessions").add({
        "userId": user_id,
        "isSecure": True,
        "evePresent": False,
        "qber": 0,
        "keyLength": 100,
        "createdAt": firestore.SERVER_TIMESTAMP
    })
    
    return {"message": "Session started"}

@router.get("/sessions/me")
def my_sessions(user=Depends(verify_token)):
    uid = user["uid"]
    db = get_db()
    
    if not db:
        raise HTTPException(status_code=503, detail="Database unavailable")

    docs = (
        db.collection("sessions")
        .where("userId", "==", uid)
        .order_by("createdAt", direction=firestore.Query.DESCENDING)
        .limit(20)
        .stream()
    )

    sessions = []
    for doc in docs:
        data = doc.to_dict()
        data["id"] = doc.id
        sessions.append(data)

    return sessions

@router.post("/simulate", response_model=SimulationResponse)
async def run_simulation(request: SimulationRequest):
    protocol = BB84Protocol(
        key_length=request.key_length,
        eve_present=request.eve_present
    )
    result = protocol.run()

    # 🔥 Firestore logging
    session_id = log_session(
        key_length=request.key_length,
        qber=result.qber,
        eve_present=request.eve_present,
        is_secure=result.is_secure
    )

    if not result.is_secure and session_id:
        log_attack(session_id=session_id, qber=result.qber)

    # Key Manager logic (unchanged)
    if result.is_secure:
        key_manager.set_key(result.alice_key)
        key_sample = "".join(map(str, result.alice_key[:20])) + "..."
    else:
        key_manager.discard_key()
        key_sample = None

    return SimulationResponse(
        success=True,
        qber=result.qber,
        is_secure=result.is_secure,
        message=result.description,
        key_sample=key_sample
    )



@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_security(request: AnalysisRequest):
    report = SecurityAnalyzer.generate_report(
        qber=request.qber,
        is_secure=request.is_secure,
        eve_present=request.eve_present
    )
    return AnalysisResponse(report=report)

@router.get("/status", response_model=StatusResponse)
async def get_status():
    return StatusResponse(
        key_available=key_manager.is_valid,
        key_timestamp=key_manager.key_timestamp
    )

@router.post("/encrypt", response_model=EncryptionResponse)
async def encrypt_message(request: EncryptionRequest):
    key_bytes = key_manager.get_key_bytes()
    if not key_bytes:
        raise HTTPException(status_code=403, detail="No secure key established. Run simulation first.")
    
    ciphertext, iv = AESCipher.encrypt(key_bytes, request.message)
    
    # Return as hex
    return EncryptionResponse(
        ciphertext=binascii.hexlify(ciphertext).decode(),
        iv=binascii.hexlify(iv).decode(),
        auth_tag="" 
    )

@router.post("/decrypt", response_model=DecryptionResponse)
async def decrypt_message(request: DecryptionRequest):
    key_bytes = key_manager.get_key_bytes()
    if not key_bytes:
        raise HTTPException(status_code=403, detail="No secure key established.")
    
    try:
        ct_bytes = binascii.unhexlify(request.ciphertext)
        iv_bytes = binascii.unhexlify(request.iv)
        
        plaintext = AESCipher.decrypt(key_bytes, ct_bytes, iv_bytes)
        return DecryptionResponse(message=plaintext)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Decryption failed: {str(e)}")
