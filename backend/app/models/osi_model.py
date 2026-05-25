"""
PacketVerse - OSI / TCP/IP / Packet Journey Models
Pydantic models for educational networking visualizations.
"""
from pydantic import BaseModel, Field
from typing import List, Optional


class OSILayerDetail(BaseModel):
    """A single OSI model layer with educational data."""
    layer: int = Field(..., description="Layer number (1-7)")
    name: str = Field(..., description="Layer name (e.g., Application)")
    protocol: str = Field(..., description="Key protocol at this layer")
    pdu: str = Field(..., description="Protocol Data Unit (Data, Segment, Packet, Frame, Bits)")
    description: str = Field(..., description="Educational description of this layer's role")
    encapsulation_detail: str = Field(..., description="What headers/data get added at this layer")
    key_headers: List[str] = Field(default_factory=list, description="Key header fields added at this layer")
    devices: List[str] = Field(default_factory=list, description="Devices operating at this layer")


class OSIEncapsulationStep(BaseModel):
    """A single step in the encapsulation/decapsulation process."""
    step: int = Field(..., description="Step number in encapsulation order")
    layer_name: str = Field(..., description="Layer name")
    pdu: str = Field(..., description="Protocol Data Unit after this step")
    data_added: str = Field(..., description="What data/headers are added at this step")
    visual_representation: str = Field("", description="Text-based visual of the packet after this layer")


class OSIBreakdownResponse(BaseModel):
    """Full OSI model breakdown response."""
    url: str = Field(..., description="The URL that was analyzed")
    domain: str = Field(..., description="Extracted domain name")
    dest_ip: str = Field("", description="Resolved destination IP address")
    source_ip: str = Field("192.168.1.100 (simulated)", description="Simulated source IP")
    protocol: str = Field("HTTPS", description="Protocol used")
    osi_layers: List[OSILayerDetail] = Field(..., description="All 7 OSI layers")
    encapsulation_steps: List[OSIEncapsulationStep] = Field(
        default_factory=list, description="Encapsulation process from layer 7 to 1"
    )
    decapsulation_steps: List[OSIEncapsulationStep] = Field(
        default_factory=list, description="Decapsulation process from layer 1 to 7"
    )


class TCPIPLayerDetail(BaseModel):
    """A single TCP/IP model layer."""
    layer: int = Field(..., description="Layer number (1-4)")
    name: str = Field(..., description="Layer name (e.g., Application)")
    protocols: str = Field(..., description="Protocols at this layer")
    pdu: str = Field(..., description="Protocol Data Unit")
    osi_equivalent: str = Field(..., description="Equivalent OSI model layers")
    description: str = Field(..., description="Educational description")


class TCPIPModelResponse(BaseModel):
    """TCP/IP model layer breakdown."""
    domain: str = Field(..., description="Domain being analyzed")
    tcp_ip_layers: List[TCPIPLayerDetail] = Field(..., description="All 4 TCP/IP layers")


class TCPHandshakeStep(BaseModel):
    """A single step in the TCP 3-way handshake."""
    step: int = Field(..., description="Step number 1-3")
    flag: str = Field(..., description="TCP flag (SYN, SYN-ACK, ACK)")
    direction: str = Field(..., description="Direction of packet flow")
    description: str = Field(..., description="What happens in this step")
    seq_number: int = Field(0, description="Sequence number")
    ack_number: int = Field(0, description="Acknowledgment number")
    flag_details: str = Field("", description="Detailed flag information")


class TLSHandshakeStep(BaseModel):
    """A single step in the TLS handshake."""
    step: int = Field(..., description="Step number")
    name: str = Field(..., description="Step name (e.g., ClientHello)")
    direction: str = Field(..., description="Direction")
    description: str = Field(..., description="What happens")
    protocol_version: str = Field("", description="TLS version used")


class TCPHandshakeResponse(BaseModel):
    """Complete TCP handshake + TLS handshake response."""
    domain: str = Field(..., description="Target domain")
    dest_ip: str = Field(..., description="Target IP address")
    port: int = Field(443, description="Target port")
    tcp_handshake: List[TCPHandshakeStep] = Field(..., description="TCP 3-way handshake steps")
    tls_handshake: Optional[List[TLSHandshakeStep]] = Field(None, description="TLS handshake steps (if HTTPS)")


class JourneyHop(BaseModel):
    """A single hop in the packet journey."""
    hop: int = Field(..., description="Hop number")
    name: str = Field(..., description="Name of this hop/location")
    icon: str = Field("📍", description="Icon representing this hop")
    description: str = Field(..., description="What happens at this hop")
    detail: str = Field("", description="Detailed explanation")
    type: str = Field(..., description="Type: browser, dns, tcp, tls, router, fw, nat, isp, backbone, cdn, server")


class FirewallRule(BaseModel):
    """Educational firewall rule explanation."""
    rule_number: int = Field(..., description="Rule number")
    description: str = Field(..., description="What this rule does")
    action: str = Field(..., description="ALLOW or DENY")
    source: str = Field("*", description="Source address match")
    destination: str = Field("*", description="Destination address match")
    port: str = Field("*", description="Port match")
    protocol: str = Field("*", description="Protocol match")
    reason: str = Field(..., description="Why this rule exists")


class NATTranslation(BaseModel):
    """NAT address translation record."""
    type: str = Field(..., description="NAT type: SNAT, DNAT, or Masquerade")
    original_source: str = Field(..., description="Original source IP:port")
    translated_source: str = Field("", description="Translated source IP:port")
    original_destination: str = Field(..., description="Original dest IP:port")
    translated_destination: str = Field("", description="Translated dest IP:port")
    description: str = Field(..., description="Educational explanation of this translation")


class PacketJourneyResponse(BaseModel):
    """Complete packet journey from browser to server and back."""
    url: str = Field(..., description="URL being traced")
    domain: str = Field(..., description="Domain being accessed")
    dest_ip: str = Field(..., description="Destination IP address")
    protocol: str = Field("HTTPS", description="Protocol used")
    total_hops: int = Field(0, description="Total journey hops")
    journey_steps: List[JourneyHop] = Field(..., description="All journey steps in order")
    firewall_rules_egress: Optional[List[FirewallRule]] = Field(None, description="Firewall rules (outbound)")
    firewall_rules_ingress: Optional[List[FirewallRule]] = Field(None, description="Firewall rules (inbound)")
    nat_translation: Optional[NATTranslation] = Field(None, description="NAT translation details")
    ttl_explanation: str = Field("", description="TTL concept explanation")
    mtu_explanation: str = Field("", description="MTU/fragmentation explanation")


class ProtocolInfo(BaseModel):
    """Educational protocol reference information."""
    name: str = Field(..., description="Protocol name (e.g., HTTP, TCP)")
    layer: str = Field(..., description="OSI layer it belongs to")
    port: Optional[int] = Field(None, description="Default port (if applicable)")
    description: str = Field(..., description="What the protocol does")
    use_case: str = Field(..., description="Primary use case")
    is_encrypted: bool = Field(False, description="Whether the protocol encrypts data")


class PortInfo(BaseModel):
    """Port reference information."""
    port: int = Field(..., description="Port number")
    service: str = Field(..., description="Service name")
    protocol: str = Field("TCP", description="Transport protocol")
    description: str = Field(..., description="What this port is used for")
    category: str = Field("Well-Known", description="Port category: Well-Known, Registered, Dynamic")
