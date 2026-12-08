from typing import Optional
from firebase_admin import firestore
from app.config.firebase import get_firestore


def log_session(
    key_length: int,
    qber: float,
    eve_present: bool,
    is_secure: bool,
    user_id: Optional[str] = None,
):
    try:
        db = get_firestore()
        doc = {
            "keyLength": key_length,
            "qber": qber,
            "evePresent": eve_present,
            "isSecure": is_secure,
            "createdAt": firestore.SERVER_TIMESTAMP,
        }
        if user_id:
            doc["userId"] = user_id
        ref = db.collection("sessions").add(doc)
        return ref[1].id
    except Exception as e:
        print(f"[Firestore] Skipping session log: {e}")
        return None


def log_attack(session_id: str, qber: float, user_id: Optional[str] = None):
    try:
        db = get_firestore()
        doc = {
            "sessionId": session_id,
            "qber": qber,
            "detectedAt": firestore.SERVER_TIMESTAMP,
        }
        if user_id:
            doc["userId"] = user_id
        db.collection("attacks").add(doc)
    except Exception as e:
        print(f"[Firestore] Skipping attack log: {e}")
