from datetime import datetime
from ..config.firebase_config import get_db

class Logger:
    @staticmethod
    def log_session(
        key_length: int,
        eve_present: bool,
        qber: float,
        is_secure: bool
    ) -> str | None:
        db = get_db()
        if not db:
            return None

        try:
            doc_ref = db.collection("sessions").document()
            doc_ref.set({
                "createdAt": datetime.utcnow(),
                "keyLength": key_length,
                "evePresent": eve_present,
                "qber": qber,
                "isSecure": is_secure,
                "status": "SECURE" if is_secure else "COMPROMISED"
            })
            return doc_ref.id
        except Exception as e:
            print(f"[Logger] Failed to write session: {e}")
            return None

    @staticmethod
    def log_attack(session_id: str, qber: float):
        db = get_db()
        if not db:
            return

        try:
            db.collection("attacks").add({
                "sessionId": session_id,
                "qber": qber,
                "detectedAt": datetime.utcnow()
            })
        except Exception as e:
            print(f"[Logger] Failed to write attack: {e}")
