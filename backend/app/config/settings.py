from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    PROJECT_NAME: str = "QSecure API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Security
    SECRET_KEY: str = "change_this_in_production_to_a_secure_random_string"
    ALGORITHM: str = "HS256"
    
    # CORS
    # CORS
    BACKEND_CORS_ORIGINS: list[str] = [
    "http://localhost:5173",          # Vite local dev
    "http://localhost:3000",          # Optional local dev
    "https://q-96aac.web.app",         # Firebase Hosting
    "https://q-96aac.firebaseapp.com",  # Firebase alternate domain
    "*"                                 # Allow all for debugging (Cloud Run sometimes strips headers if not explicit)
    ]


    class Config:
        case_sensitive = True
        env_file = ".env"

@lru_cache()
def get_settings():
    return Settings()
