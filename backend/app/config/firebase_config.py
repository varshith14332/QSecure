import firebase_admin
from firebase_admin import credentials, firestore
import os

# Initialize Firestore
db = None

def init_firebase():
    global db
    try:
        # Check for service account path in env
        cred_path = os.getenv("GOOGLE_APPLICATION_CREDENTIALS")
        
        if cred_path and os.path.exists(cred_path):
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
        else:
            # Use Application Default Credentials (ADC) for Cloud Run/GCP
            # Explicitly setting project ID helps avoid discovery issues
            firebase_admin.initialize_app(options={'projectId': 'q-96aac'})
            
        db = firestore.client()
        print("[Firebase] Firestore initialized successfully.")
    except Exception as e:
        print(f"[Firebase] Initialization failed: {e}")

# Initialize on module load (or call explicitly in main)
init_firebase()

def get_db():
    return db
