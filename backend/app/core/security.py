# backend/app/core/security.py
from fastapi import Security, HTTPException, status
from fastapi.security import APIKeyHeader
from app.core.config import settings

# We expect the frontend to send an HTTP header called "X-API-Key"
api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)

async def verify_api_key(api_key_header: str = Security(api_key_header)):
    """
    Validates the API key provided in the request headers.
    Use this as a dependency in your routes to lock them down.
    """
    if api_key_header is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access Denied. Missing API Key.",
        )
        
    if api_key_header != settings.API_SECRET_KEY:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access Denied. Invalid API Key.",
        )
        
    return api_key_header