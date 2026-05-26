"""
PacketVerse — Failure Simulation Models
Pydantic models for failure scenarios, packet drops, and network error simulation.
"""
from typing import Dict, Any, List, Optional
from pydantic import BaseModel


class FailureScenario(BaseModel):
    """A single failure scenario within a category."""
    id: str
    name: str
    icon: str
    severity: str
    osi_layer: int
    protocol: str
    description: str
    error_code: str
    browser_display: str
    systems_affected: List[str]
    real_world_impact: str
    retry_mechanism: str
    educational_explanation: str
    packet_flow: str
    retry_count: int
    recovery_time: str
    related_http_error: str


class FailureCategory(BaseModel):
    """A category of failures (e.g., DNS, TCP, TLS, etc.)."""
    id: str
    name: str
    icon: str
    failures: List[FailureScenario]


class PacketDropPhase(BaseModel):
    """A phase in the packet drop simulation."""
    phase: int
    name: str
    icon: str
    description: str
    packets_sent: int
    packets_lost: int
    latency_ms: int


class PacketDropSimulation(BaseModel):
    """Simulated packet drop scenario for a domain."""
    domain: str
    simulation_type: str
    description: str
    phases: List[PacketDropPhase]
    total_packets_sent: int
    total_packets_lost: int
    loss_percentage: float
    performance_impact: str
    educational_note: str


class FailureSimulationResponse(BaseModel):
    """Full failure simulation response for a URL."""
    url: str
    domain: str
    categories: List[Dict[str, Any]]
    total_failure_scenarios: int
    packet_drop_simulation: Dict[str, Any]
    summary: str


class SocketState(BaseModel):
    """TCP socket state during timeout simulation."""
    state: str
    description: str
    timer_active: str
    retransmissions: int


class TimeoutSimulation(BaseModel):
    """Timeout simulation for various protocols."""
    protocol: str
    description: str
    timeline_steps: List[Dict[str, Any]]
    total_time_ms: int
    retry_count: int
    socket_states: List[SocketState]
    educational_note: str
