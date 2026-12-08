from app.config.firebase_config import get_db


def get_firestore():
    db = get_db()
    if db is None:
        raise RuntimeError("Firestore client is not initialized")
    return db
