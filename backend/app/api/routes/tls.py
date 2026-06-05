"""
PacketVerse - TLS & Encryption API Routes
Provides endpoints for TLS handshake visualization, encryption education,
certificate explanation, HTTPS flow, and browser trust validation.
"""
from fastapi import APIRouter
from app.models.tls_model import TLSRequest
from app.services.tls_service import (
    generate_tls_explanation,
    get_tls_handshake_data,
    get_tls_versions_data,
    get_cipher_suites_data,
    get_certificate_data,
    get_https_vs_http_data,
    get_encryption_concepts,
    get_secure_packet_data,
)
from app.services.encryption_service import (
    get_encryption_explanation,
    get_encryption_flow,
)
from app.utils.route_helpers import handle_route_errors, extract_domain

router = APIRouter()


@router.post(
    "/explain",
    summary="Full TLS/HTTPS educational explanation for a URL",
)
@handle_route_errors("TLS explanation")
async def explain_tls(request: TLSRequest):
    """
    Generates a comprehensive TLS educational explanation for the given URL.
    Includes TLS handshake, certificate chain, encryption concepts, and secure packet flow.
    """
    domain = extract_domain(request.url)
    return generate_tls_explanation(url=request.url, domain=domain)


@router.get(
    "/handshake",
    summary="TLS handshake step-by-step educational data",
)
@handle_route_errors("TLS handshake")
async def get_handshake():
    """
    Returns the 6-step TLS handshake process with detailed educational explanations.
    """
    return get_tls_handshake_data()


@router.get(
    "/versions",
    summary="TLS version comparison and recommendations",
)
@handle_route_errors("TLS versions")
async def get_versions():
    """
    Returns all TLS versions (1.0 through 1.3) with security status,
    year introduced, and recommendations.
    """
    return get_tls_versions_data()


@router.get(
    "/ciphers",
    summary="Cipher suite explanations and recommendations",
)
@handle_route_errors("Cipher suites")
async def get_ciphers():
    """
    Returns detailed explanations of common TLS cipher suites.
    """
    return get_cipher_suites_data()


@router.get(
    "/certificate",
    summary="SSL/TLS certificate educational explanation",
)
@handle_route_errors("Certificate")
async def get_certificate():
    """
    Returns comprehensive certificate educational data including types,
    certificate chain, and revocation methods.
    """
    return get_certificate_data()


@router.get(
    "/comparison",
    summary="HTTP vs HTTPS comparison",
)
@handle_route_errors("HTTPS comparison")
async def get_comparison():
    """
    Returns a side-by-side comparison of HTTP and HTTPS protocols.
    """
    return get_https_vs_http_data()


@router.get(
    "/encryption",
    summary="Encryption concept explanations",
)
@handle_route_errors("Encryption")
async def get_encryption():
    """
    Returns comprehensive encryption educational data covering symmetric,
    asymmetric encryption, digital signatures, and forward secrecy.
    """
    return get_encryption_explanation()


@router.post(
    "/encryption/flow",
    summary="Encryption flow for a specific domain",
)
@handle_route_errors("Encryption flow")
async def get_encryption_flow_endpoint(request: TLSRequest):
    """
    Returns a step-by-step encryption flow visualization for the given URL.
    """
    domain = extract_domain(request.url)
    return get_encryption_flow(domain)


@router.post(
    "/secure-packet",
    summary="Secure packet transfer visualization data",
)
@handle_route_errors("Secure packet")
async def get_secure_packet(request: TLSRequest):
    """
    Returns data for the secure packet transfer visualization.
    """
    domain = extract_domain(request.url)
    return get_secure_packet_data(domain)
