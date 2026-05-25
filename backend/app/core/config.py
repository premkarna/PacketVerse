# backend/app/core/config.py
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Packetverse API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Network Constraints
    NETWORK_TIMEOUT_SECONDS: int = 15
    MAX_TRACEROUTE_HOPS: int = 30
    DNS_TIMEOUT_SECONDS: int = 5
    DNS_CACHE_ENABLED: bool = False
    
    # Security (We will use this in security.py)
    API_SECRET_KEY: str = "super-secret-kasi-key-change-in-production"
    
    BACKEND_CORS_ORIGINS: list[str] = ["http://localhost:3000", "http://127.0.0.1:5500"]

    class Config:
        case_sensitive = True

settings = Settings()