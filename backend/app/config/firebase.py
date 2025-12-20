import firebase_admin
from firebase_admin import credentials, firestore
import os

_app = None
_db = None

def get_firestore():
    global _app, _db

    if _db:
        return _db

    if not firebase_admin._apps:
        firebase_admin.initialize_app()

    _db = firestore.client()
    return _db
