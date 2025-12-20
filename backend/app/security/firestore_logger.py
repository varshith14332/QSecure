from datetime import datetime
from app.config.firebase import get_firestore

def log_session(key_length: int, qber: float, eve_present: bool, is_secure: bool):
    try:
        db = get_firestore()
    except Exception as e:
        print(f"[Firestore] Skipping session log (no credentials): {e}")
        return None

    doc = {
        "keyLength": key_length,
        "qber": qber,
        "evePresent": eve_present,
        "isSecure": is_secure,
        "createdAt": datetime.utcnow(),
    }
    ref = db.collection("sessions").add(doc)
    return ref[1].id


def log_attack(session_id: str, qber: float):
    try:
        db = get_firestore()
    except Exception as e:
        print(f"[Firestore] Skipping attack log (no credentials): {e}")
        return

    doc = {
        "sessionId": session_id,
        "qber": qber,
        "detectedAt": datetime.utcnow(),
    }
    db.collection("attacks").add(doc)
