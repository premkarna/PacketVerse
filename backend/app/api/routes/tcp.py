"""
PacketVerse - TCP 3-way Handshake API Route
Provides endpoints for TCP handshake and TLS handshake educational data.
Accepts a URL (or domain) and returns comprehensive handshake data.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from app.services.tcp_service import generate_tcp_handshake
from app.utils.validators import parse_url
from app.core.logger import app_logger

router = APIRouter()


class TCPRequest(BaseModel):
    """Request model for TCP handshake simulation."""
    url: str = Field(
        ...,
        description="The URL or domain to analyze, e.g., https://google.com",
        min_length=1,
        max_length=2048
    )


@router.post(
    "/handshake",
    summary="TCP 3-way handshake + TLS handshake educational data",
)
async def simulate_tcp_handshake(request: TCPRequest):
    """
    Generates educational TCP 3-way handshake data for the given URL/domain.
    For HTTPS URLs, also includes TLS 1.3 handshake step-by-step data.

    Returns:
    - TCP 3-way handshake (SYN, SYN-ACK, ACK)
    - TLS handshake (ClientHello through Finished) if HTTPS
    - Educational explanations for each step
    """
    try:
        app_logger.info(f"TCP handshake requested for: {request.url}")

        # Parse URL to extract domain and determine if HTTPS
        parsed = parse_url(request.url)
        if not parsed:
            raise HTTPException(status_code=400, detail=f"Invalid URL format: {request.url}")

        dest_ip = "127.0.0.1"  # Will be resolved if needed

        # Use the service to generate educational data
        result = generate_tcp_handshake(
            url=request.url,
            dest_ip=dest_ip,
        )

        return {
            "status": "success",
            "domain": result["domain"],
            "dest_ip": result["dest_ip"],
            "port": result["port"],
            "protocol": result["protocol"],
            "tcp_handshake": result["tcp_handshake"],
            "handshake_summary": result["handshake_summary"],
            "tls_handshake": result.get("tls_handshake"),
            "tls_summary": result.get("tls_summary"),
        }
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"TCP handshake error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"TCP handshake failed: {str(e)}")