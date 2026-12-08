from fastapi import Header, HTTPException
from firebase_admin import auth as firebase_auth
from ..config import firebase_config  # noqa: F401 - ensures Firebase Admin is initialized


def verify_token(authorization: str = Header(...)):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid auth header")

    token = authorization.split(" ")[1]

    try:
        decoded = firebase_auth.verify_id_token(token, clock_skew_seconds=10)
        return decoded
    except Exception as e:
        print(f"[Auth] Token verification failed: {e}")
        raise HTTPException(status_code=401, detail="Invalid token")
