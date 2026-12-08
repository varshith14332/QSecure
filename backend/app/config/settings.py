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
    BACKEND_CORS_ORIGINS: list[str] = [
        "http://localhost:5173",            # Vite local dev
        "http://127.0.0.1:5173",            # Vite local dev (IPv4)
        "http://localhost:3000",            # Optional local dev
        "https://q-secure.vercel.app",      # Vercel production frontend
        "https://q-secure.web.app",         # Firebase Hosting
        "https://q-secure.firebaseapp.com", # Firebase alternate domain
        "https://q-cdc64.web.app",          # Firebase Hosting (authDomain alias)
        "https://q-cdc64.firebaseapp.com",  # Firebase authDomain
    ]
    BACKEND_CORS_ORIGIN_REGEX: str = r"https://q-secure.*\.vercel\.app"

    class Config:
        case_sensitive = True
        env_file = ".env"


@lru_cache()
def get_settings():
    return Settings()
