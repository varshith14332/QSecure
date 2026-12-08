import base64
import json
import os
import firebase_admin
from firebase_admin import credentials, firestore

# Initialize Firestore
db = None


def _load_certificate_from_env():
    raw_json = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", "").strip()
    if raw_json:
        if not raw_json.startswith("{"):
            raw_json = base64.b64decode(raw_json).decode("utf-8")
        return credentials.Certificate(json.loads(raw_json))

    cred_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
    if cred_path and os.path.exists(cred_path):
        return credentials.Certificate(cred_path)

    return None


def init_firebase():
    global db
    try:
        if not firebase_admin._apps:
            cert = _load_certificate_from_env()
            if cert is not None:
                firebase_admin.initialize_app(cert)
            else:
                # Use Application Default Credentials (ADC) for Cloud Run/GCP
                project_id = os.getenv("FIREBASE_PROJECT_ID", "q-secure")
                firebase_admin.initialize_app(options={"projectId": project_id})

        db = firestore.client()
        print("[Firebase] Firestore initialized successfully.")
    except Exception as e:
        print(f"[Firebase] Initialization failed: {e}")


# Initialize on module load (or call explicitly in main)
init_firebase()


def get_db():
    return db
