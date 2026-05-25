"""
PacketVerse - DNS Models
Pydantic models for DNS request/response with full educational step-by-step data.
"""
from pydantic import BaseModel, Field
from typing import List, Optional


class DNSRequest(BaseModel):
    """Request model for DNS resolution."""
    url: str = Field(
        ...,
        description="The URL or domain name to resolve, e.g., https://google.com or google.com",
        min_length=1,
        max_length=2048
    )


class URLBreakdown(BaseModel):
    """Parsed components of a URL for educational display."""
    protocol: str = Field(..., description="Protocol (http, https, ftp)")
    domain: str = Field(..., description="Domain name extracted from URL")
    port: int = Field(..., description="Port number (80 for HTTP, 443 for HTTPS)")
    path: str = Field(..., description="URL path after domain")
    query: str = Field(..., description="Query string parameters")
    fragment: str = Field(..., description="URL fragment after #")
    full_url: str = Field(..., description="The original full URL")


class DNSResolverInfo(BaseModel):
    """Information about a DNS resolver encountered during resolution."""
    name: str = Field(..., description="Display name of the resolver/server")
    ip_address: str = Field(..., description="IP address of the DNS server")
    type: str = Field(..., description="Type: root, tld, authoritative, recursive")
    description: str = Field(..., description="Educational description of this server role")


class DNSResolutionStep(BaseModel):
    """A single step in the DNS resolution process for educational display."""
    step_number: int = Field(..., description="Step sequence number")
    step_name: str = Field(..., description="Name of this step")
    description: str = Field(..., description="What happens in this step")
    queried_server: str = Field(..., description="The DNS server queried")
    query_type: str = Field("A", description="DNS record type queried")
    response_data: Optional[List[str]] = Field(None, description="Data returned by this step")
    duration_ms: float = Field(0.0, description="Time taken for this step in milliseconds")
    status: str = Field(..., description="success, error, or cached")
    educational_note: str = Field("", description="Additional educational explanation")


class DNSResolutionResponse(BaseModel):
    """Main response model containing full DNS resolution data."""
    url_breakdown: URLBreakdown = Field(..., description="Parsed URL components")
    domain_valid: bool = Field(..., description="Whether the domain name is valid")
    resolution_steps: List[DNSResolutionStep] = Field(
        ...,
        description="Ordered list of resolution steps for educational display"
    )
    final_ip_addresses: List[str] = Field(
        default_factory=list,
        description="Final resolved IP addresses"
    )
    total_query_time_ms: float = Field(0.0, description="Total resolution time in milliseconds")
    error: Optional[str] = Field(None, description="Error message if resolution failed")
    dns_servers_used: List[DNSResolverInfo] = Field(
        default_factory=list,
        description="All DNS servers queried during resolution"
    )


class DNSSummaryResponse(BaseModel):
    """Lightweight summary response for quick DNS lookups."""
    domain: str = Field(..., description="The domain that was resolved")
    ip_addresses: List[str] = Field(..., description="Resolved IP addresses")
    query_time_ms: float = Field(0.0, description="DNS query time in milliseconds")
    error: Optional[str] = Field(None, description="Error message if resolution failed")
