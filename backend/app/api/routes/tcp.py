"""
PacketVerse - TCP 3-way Handshake API Route
Provides endpoints for TCP handshake and TLS handshake educational data.
Accepts a URL (or domain) and returns comprehensive handshake data.
"""
from fastapi import APIRouter
from pydantic import BaseModel, Field
from app.services.tcp_service import generate_tcp_handshake
from app.utils.route_helpers import handle_route_errors, extract_domain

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
@handle_route_errors("TCP handshake")
async def simulate_tcp_handshake(request: TCPRequest):
    """
    Generates educational TCP 3-way handshake data for the given URL/domain.
    For HTTPS URLs, also includes TLS 1.3 handshake step-by-step data.
    """
    domain = extract_domain(request.url)
    dest_ip = "127.0.0.1"

    result = generate_tcp_handshake(url=request.url, dest_ip=dest_ip)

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
