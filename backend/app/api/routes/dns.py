"""
PacketVerse - DNS Resolution API Route
Provides endpoints for DNS resolution with full educational step-by-step data.
"""
from fastapi import APIRouter, HTTPException
from app.models.dns_model import DNSRequest, DNSResolutionResponse, DNSSummaryResponse
from app.services.dns_service import resolve_domain_full, resolve_domain_simple
from app.utils.validators import parse_url
from app.utils.route_helpers import handle_route_errors, extract_domain

router = APIRouter()


@router.post(
    "/resolve",
    response_model=DNSResolutionResponse,
    summary="Full DNS resolution with educational step-by-step trace",
)
@handle_route_errors("DNS resolution")
async def resolve_dns(request: DNSRequest):
    """
    Performs a complete DNS resolution tracing the chain from root servers
    through TLD and authoritative nameservers, returning educational data
    for each step. Accepts full URLs or bare domains.
    """
    result = await resolve_domain_full(request.url)

    if result["error"]:
        from app.core.logger import app_logger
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


@router.post(
    "/resolve/simple",
    response_model=DNSSummaryResponse,
    summary="Quick DNS lookup (summary only)",
)
@handle_route_errors("DNS lookup")
async def resolve_dns_simple(request: DNSRequest):
    """
    Quick DNS lookup returning just resolved IP addresses and query time.
    Does not include the full educational step-by-step trace.
    """
    domain = extract_domain(request.url)
    result = await resolve_domain_simple(domain)

    if result["error"]:
        raise HTTPException(status_code=404, detail=result["error"])

    return DNSSummaryResponse(
        domain=result["domain"],
        ip_addresses=result["ip_addresses"],
        query_time_ms=result["query_time_ms"],
        error=result["error"],
    )
