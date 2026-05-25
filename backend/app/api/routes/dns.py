"""
PacketVerse - DNS Resolution API Route
Provides endpoints for DNS resolution with full educational step-by-step data.
"""
from fastapi import APIRouter, HTTPException
from app.models.dns_model import DNSRequest, DNSResolutionResponse, DNSSummaryResponse
from app.services.dns_service import resolve_domain_full, resolve_domain_simple
from app.utils.validators import parse_url
from app.core.logger import app_logger

router = APIRouter()


@router.post(
    "/resolve",
    response_model=DNSResolutionResponse,
    summary="Full DNS resolution with educational step-by-step trace",
)
async def resolve_dns(request: DNSRequest):
    """
    Performs a complete DNS resolution tracing the chain from root servers
    through TLD and authoritative nameservers, returning educational data
    for each step. Accepts full URLs or bare domains.
    """
    try:
        app_logger.info(f"DNS resolution requested for: {request.url}")
        result = await resolve_domain_full(request.url)

        if result["error"]:
            app_logger.warning(f"DNS errors for {request.url}: {result['error']}")

        return DNSResolutionResponse(
            url_breakdown=result["url_breakdown"],
            domain_valid=result["domain_valid"],
            resolution_steps=result["resolution_steps"],
            final_ip_addresses=result["final_ip_addresses"],
            total_query_time_ms=result["total_query_time_ms"],
            error=result["error"],
            dns_servers_used=result["dns_servers_used"],
        )
    except Exception as e:
        app_logger.error(f"DNS resolution failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"DNS resolution failed: {str(e)}")


@router.post(
    "/resolve/simple",
    response_model=DNSSummaryResponse,
    summary="Quick DNS lookup (summary only)",
)
async def resolve_dns_simple(request: DNSRequest):
    """
    Quick DNS lookup returning just resolved IP addresses and query time.
    Does not include the full educational step-by-step trace.
    """
    try:
        app_logger.info(f"Simple DNS lookup requested for: {request.url}")

        # Extract domain from URL
        parsed = parse_url(request.url)
        domain = parsed["domain"] if parsed else request.url

        result = await resolve_domain_simple(domain)

        if result["error"]:
            raise HTTPException(status_code=404, detail=result["error"])

        return DNSSummaryResponse(
            domain=result["domain"],
            ip_addresses=result["ip_addresses"],
            query_time_ms=result["query_time_ms"],
            error=result["error"],
        )
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Simple DNS lookup failed: {str(e)}")
        raise HTTPException(status_code=500, detail=f"DNS lookup failed: {str(e)}")