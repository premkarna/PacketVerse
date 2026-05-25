"""
PacketVerse - Traceroute Models
Pydantic models for real traceroute execution and educational hop visualization.
Includes GeoIP data, firewall/timeout classification, and TTL explanations.
"""
from pydantic import BaseModel, Field
from typing import List, Optional


class GeoLocation(BaseModel):
    """Geographic location information for a hop."""
    country: str = Field("Unknown", description="Country name")
    city: str = Field("Unknown", description="City name")
    isp: str = Field("Unknown", description="Internet Service Provider / Organization")
    asn: str = Field("Unknown", description="Autonomous System Number")
    latitude: float = Field(0.0, description="Latitude coordinate")
    longitude: float = Field(0.0, description="Longitude coordinate")
    flag: str = Field("🌍", description="Country flag emoji")


class TTLExplanation(BaseModel):
    """Educational TTL info for a single hop."""
    initial_ttl: int = Field(..., description="TTL value when the packet was sent")
    current_ttl: int = Field(..., description="TTL value at this hop")
    decrement: int = Field(1, description="How much TTL decreased")
    explanation: str = Field(..., description="Educational explanation of TTL at this hop")


class FirewallAnalysis(BaseModel):
    """Firewall analysis for a hop that didn't respond."""
    likely_cause: str = Field(..., description="Why the hop might not have responded")
    icmp_policy: str = Field(..., description="ICMP policy of this router/network")
    security_level: str = Field("Medium", description="Estimated security level")
    technical_detail: str = Field(..., description="Technical explanation of filtering")


class HopDetail(BaseModel):
    """A single hop in the traceroute."""
    hop_number: int = Field(..., description="Hop sequence number")
    ip_address: Optional[str] = Field(None, description="IP address of the router/hop")
    hostname: Optional[str] = Field(None, description="Reverse DNS hostname if available")
    latency_ms: Optional[float] = Field(None, description="Round-trip latency in milliseconds")
    ttl: TTLExplanation = Field(..., description="TTL educational data")
    status: str = Field(..., description="success, timeout, filtered, firewall_blocked, destination_reached")
    is_destination: bool = Field(False, description="Whether this hop is the final destination")
    geo: GeoLocation = Field(default_factory=GeoLocation, description="Geographic location data")
    firewall_analysis: Optional[FirewallAnalysis] = Field(None, description="Firewall analysis if filtered/blocked")
    educational_note: str = Field("", description="Educational explanation for this hop")
    hop_type: str = Field("router", description="router, backbone, cdn, firewall, isp, destination")


class TracerouteResponse(BaseModel):
    """Complete traceroute response with educational data."""
    target_domain: str = Field(..., description="The domain that was traced")
    target_ip: str = Field(..., description="The resolved IP address that was traced")
    hops: List[HopDetail] = Field(..., description="Ordered list of traceroute hops")
    total_hops: int = Field(0, description="Number of successful hops")
    total_timeout_hops: int = Field(0, description="Number of hops that timed out")
    total_filtered_hops: int = Field(0, description="Number of hops that were filtered/blocked")
    total_time_ms: float = Field(0.0, description="Total traceroute execution time")
    protocol: str = Field("ICMP", description="Protocol used for traceroute")
    max_ttl: int = Field(30, description="Maximum TTL used")
    source_ip: str = Field("192.168.1.100", description="Source IP used for traceroute")
    summary: str = Field(..., description="Educational summary of the traceroute results")
    educational_overview: str = Field(..., description="General educational explanation of traceroute")


class TracerouteOverview(BaseModel):
    """Lightweight overview/summary of a traceroute."""
    target_domain: str = Field(..., description="The domain that was traced")
    target_ip: str = Field(..., description="The IP that was traced")
    total_hops: int = Field(0, description="Total number of hops detected")
    timeouts: int = Field(0, description="Number of timed-out hops")
    filtered: int = Field(0, description="Number of filtered/blocked hops")
    total_time_ms: float = Field(0.0, description="Execution time in milliseconds")
    summary: str = Field(..., description="Brief summary of the results")
