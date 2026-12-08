from fastapi import APIRouter, HTTPException, Depends, Header
from ..quantum.bb84 import BB84Protocol
from ..security.key_manager import key_manager
from ..security.encryption import AESCipher
from .schemas import (
    SimulationRequest, SimulationResponse,
    RecordSessionRequest,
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
from datetime import datetime
from typing import Any, Dict, List, Optional

from ..security.auth import verify_token
from firebase_admin import firestore
from ..config.firebase_config import get_db

router = APIRouter()


def _extract_timestamp_seconds(data: Dict[str, Any]) -> float:
    """Extract a numeric epoch-seconds timestamp from Firestore session fields."""
    ts = data.get("createdAt") or data.get("timestamp")
    if ts is None:
        return 0.0
    if hasattr(ts, "timestamp"):
        return float(ts.timestamp())
    if isinstance(ts, (int, float)):
        return float(ts) / 1000.0 if ts > 1e11 else float(ts)
    if isinstance(ts, str):
        try:
            return datetime.fromisoformat(ts.replace("Z", "+00:00")).timestamp()
        except ValueError:
            return 0.0
    if isinstance(ts, dict):
        sec = ts.get("_seconds") or ts.get("seconds")
        if isinstance(sec, (int, float)):
            return float(sec)
    return 0.0


def _serialize_session(doc) -> Dict[str, Any]:
    """Convert a Firestore session document into a JSON-safe dictionary."""
    data = doc.to_dict() or {}
    data["id"] = doc.id
    ts = data.get("createdAt") or data.get("timestamp")
    if hasattr(ts, "isoformat"):
        data["createdAt"] = ts.isoformat()
    elif ts is not None and "createdAt" not in data:
        data["createdAt"] = ts
    if hasattr(data.get("timestamp"), "isoformat"):
        data["timestamp"] = data["timestamp"].isoformat()
    return data


def _optional_user_id(authorization: Optional[str] = Header(default=None)) -> Optional[str]:
    if not authorization:
        return None
    try:
        decoded = verify_token(authorization=authorization)
        return decoded.get("uid")
    except HTTPException:
        return None


@router.get("/analytics/me", response_model=AnalyticsMetrics)
def get_analytics(user=Depends(verify_token)):
    uid = user["uid"]
    db = get_db()

    if not db:
        raise HTTPException(status_code=503, detail="Database unavailable")

    try:
        docs = db.collection("sessions").where("userId", "==", uid).stream()
        total = 0
        secure = 0
        compromised = 0
        eve = 0
        total_qber = 0.0

        for doc in docs:
            data = doc.to_dict() or {}
            total += 1
            if data.get("isSecure"):
                secure += 1
            else:
                compromised += 1

            if data.get("evePresent"):
                eve += 1

            total_qber += data.get("qber", 0.0)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to query analytics: {str(e)}")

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

    try:
        # Query without composite order_by index requirement and sort in Python
        docs = db.collection("sessions").where("userId", "==", uid).stream()
        records = [doc.to_dict() or {} for doc in docs]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to query QBER timeline: {str(e)}")

    records.sort(key=_extract_timestamp_seconds)
    recent_records = records[-50:]

    return [
        QBERPoint(
            time=int(_extract_timestamp_seconds(data) * 1000),
            qber=data.get("qber", 0.0)
        )
        for data in recent_records
    ]


@router.post("/start-session")
def start_session(user=Depends(verify_token)):
    user_id = user["uid"]
    db = get_db()

    if not db:
        raise HTTPException(status_code=503, detail="Database unavailable")

    try:
        db.collection("sessions").add({
            "userId": user_id,
            "isSecure": True,
            "evePresent": False,
            "qber": 0,
            "keyLength": 100,
            "createdAt": firestore.SERVER_TIMESTAMP
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to start session: {str(e)}")

    return {"message": "Session started"}


@router.post("/sessions/record")
def record_session(request: RecordSessionRequest, user=Depends(verify_token)):
    uid = user["uid"]
    db = get_db()

    if not db:
        raise HTTPException(status_code=503, detail="Database unavailable")

    try:
        _, doc_ref = db.collection("sessions").add({
            "userId": uid,
            "keyLength": request.key_length,
            "qber": request.qber,
            "isSecure": request.is_secure,
            "evePresent": request.eve_present,
            "createdAt": firestore.SERVER_TIMESTAMP,
        })
        if request.eve_present or not request.is_secure:
            db.collection("attacks").add({
                "userId": uid,
                "sessionId": doc_ref.id,
                "qber": request.qber,
                "detectedAt": firestore.SERVER_TIMESTAMP,
            })
        return {"id": doc_ref.id, "message": "Session recorded"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to record session: {str(e)}")


@router.get("/sessions/me")
def my_sessions(user=Depends(verify_token)):
    uid = user["uid"]
    db = get_db()

    if not db:
        raise HTTPException(status_code=503, detail="Database unavailable")

    try:
        # Query without composite order_by index requirement and sort in Python
        docs = db.collection("sessions").where("userId", "==", uid).stream()
        sessions = [_serialize_session(doc) for doc in docs]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load sessions: {str(e)}")

    sessions.sort(key=_extract_timestamp_seconds, reverse=True)
    return sessions[:20]


@router.post("/simulate", response_model=SimulationResponse)
async def run_simulation(
    request: SimulationRequest,
    user_id: Optional[str] = Depends(_optional_user_id),
):
    protocol = BB84Protocol(
        key_length=request.key_length,
        eve_present=request.eve_present
    )
    result = protocol.run()

    # Firestore logging
    session_id = log_session(
        key_length=request.key_length,
        qber=result.qber,
        eve_present=request.eve_present,
        is_secure=result.is_secure,
        user_id=user_id,
    )

    if not result.is_secure and session_id:
        log_attack(session_id=session_id, qber=result.qber, user_id=user_id)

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
