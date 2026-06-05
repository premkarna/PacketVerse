"""
PacketVerse - TLS & Encryption API Routes
Provides endpoints for TLS handshake visualization, encryption education,
certificate explanation, HTTPS flow, and browser trust validation.
"""
from fastapi import APIRouter, HTTPException
from app.models.tls_model import TLSRequest, TLSExplanationResponse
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
from app.utils.validators import parse_url
from app.core.logger import app_logger

router = APIRouter()


@router.post(
    "/explain",
    summary="Full TLS/HTTPS educational explanation for a URL",
)
async def explain_tls(request: TLSRequest):
    """
    Generates a comprehensive TLS educational explanation for the given URL.
    Includes TLS handshake, certificate chain, encryption concepts, and secure packet flow.
    """
    try:
        app_logger.info(f"TLS explanation requested for: {request.url}")
        parsed = parse_url(request.url)
        if not parsed:
            raise HTTPException(status_code=400, detail=f"Invalid URL format: {request.url}")
        domain = parsed["domain"]

        result = generate_tls_explanation(
            url=request.url,
            domain=domain,
        )
        return result
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"TLS explanation failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"TLS explanation failed: {str(e)}")


@router.get(
    "/handshake",
    summary="TLS handshake step-by-step educational data",
)
async def get_handshake():
    """
    Returns the 6-step TLS handshake process with detailed educational explanations.
    Covers ClientHello → ServerHello + Certificate → Certificate Verification →
    Key Exchange → Change Cipher Spec + Finished (Client) → Change Cipher Spec + Finished (Server).
    """
    try:
        return get_tls_handshake_data()
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"TLS handshake endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"TLS handshake data failed: {str(e)}")


@router.get(
    "/versions",
    summary="TLS version comparison and recommendations",
)
async def get_versions():
    """
    Returns all TLS versions (1.0 through 1.3) with security status,
    year introduced, and recommendations. Explains why TLS 1.2+ is required.
    """
    try:
        return get_tls_versions_data()
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"TLS versions endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"TLS versions data failed: {str(e)}")


@router.get(
    "/ciphers",
    summary="Cipher suite explanations and recommendations",
)
async def get_ciphers():
    """
    Returns detailed explanations of common TLS cipher suites including
    AES-256-GCM, ChaCha20-Poly1305, and ECDHE variants.
    Explains what each part of the cipher suite name means.
    """
    try:
        return get_cipher_suites_data()
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Cipher suites endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Cipher suites data failed: {str(e)}")


@router.get(
    "/certificate",
    summary="SSL/TLS certificate educational explanation",
)
async def get_certificate():
    """
    Returns comprehensive certificate educational data including:
    - What is a certificate?
    - Certificate fields and their meanings
    - DV/OV/EV certificate types
    - Certificate chain (leaf → intermediate → root)
    - Certificate revocation methods (CRL, OCSP, OCSP Stapling)
    """
    try:
        return get_certificate_data()
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Certificate endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Certificate data failed: {str(e)}")


@router.get(
    "/comparison",
    summary="HTTP vs HTTPS comparison",
)
async def get_comparison():
    """
    Returns a side-by-side comparison of HTTP and HTTPS protocols including
    encryption, integrity, authentication, privacy, and security risks.
    """
    try:
        return get_https_vs_http_data()
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"HTTPS comparison endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"HTTPS comparison data failed: {str(e)}")


@router.get(
    "/encryption",
    summary="Encryption concept explanations",
)
async def get_encryption():
    """
    Returns comprehensive encryption educational data:
    - Symmetric encryption (AES, ChaCha20)
    - Asymmetric encryption (RSA, ECDSA, EdDSA)
    - Digital signatures
    - Forward secrecy
    - Hash functions (SHA-256, SHA-384)
    - Comparison table
    """
    try:
        return get_encryption_explanation()
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Encryption endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Encryption data failed: {str(e)}")


@router.post(
    "/encryption/flow",
    summary="Encryption flow for a specific domain",
)
async def get_encryption_flow_endpoint(request: TLSRequest):
    """
    Returns a step-by-step encryption flow visualization for the given URL.
    Shows how asymmetric and symmetric encryption work together.
    """
    try:
        parsed = parse_url(request.url)
        if not parsed:
            raise HTTPException(status_code=400, detail=f"Invalid URL format: {request.url}")
        domain = parsed["domain"]
        return get_encryption_flow(domain)
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Encryption flow endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Encryption flow failed: {str(e)}")


@router.post(
    "/secure-packet",
    summary="Secure packet transfer visualization data",
)
async def get_secure_packet(request: TLSRequest):
    """
    Returns data for the secure packet transfer visualization.
    Shows how plaintext HTTP data is encrypted into TLS records
    and transmitted securely over the network.
    """
    try:
        parsed = parse_url(request.url)
        if not parsed:
            raise HTTPException(status_code=400, detail=f"Invalid URL format: {request.url}")
        domain = parsed["domain"]
        return get_secure_packet_data(domain)
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Secure packet endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Secure packet data failed: {str(e)}")
