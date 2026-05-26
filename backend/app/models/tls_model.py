"""
PacketVerse - TLS & Encryption Models
Pydantic models for TLS handshake, encryption, and certificate educational data.
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Any


class TLSHandshakeStep(BaseModel):
    """A single step in the TLS handshake process."""
    step: int = Field(..., description="Step number 1-6")
    name: str = Field(..., description="Step name (e.g., ClientHello)")
    direction: str = Field(..., description="Message direction")
    icon: str = Field("🔒", description="Step icon")
    description: str = Field(..., description="What happens in this step")
    detail: str = Field("", description="Detailed educational explanation")
    protocol_version: str = Field("", description="TLS version used")
    key_material: str = Field("", description="Key material involved")
    educational_note: str = Field("", description="Educational tip")
    packet_size_bytes: int = Field(0, description="Approximate packet size")


class TLSVersion(BaseModel):
    """TLS version information."""
    version: str = Field(..., description="TLS version string")
    year: int = Field(..., description="Year introduced")
    security_level: str = Field(..., description="security level")
    recommended: bool = Field(..., description="Whether this version is recommended")
    description: str = Field(..., description="Version description")


class CipherSuite(BaseModel):
    """Cipher suite educational data."""
    name: str = Field(..., description="Cipher suite name")
    encryption: str = Field(..., description="Encryption algorithm")
    key_size: int = Field(..., description="Key size in bits")
    hash: str = Field(..., description="Hash algorithm")
    description: str = Field(..., description="Educational description")
    security_level: str = Field(..., description="Security level")


class CertificateField(BaseModel):
    """A field in an X.509 certificate."""
    field: str = Field(..., description="Field name")
    description: str = Field(..., description="What this field means")
    example: str = Field("", description="Example value")


class CertificateChainEntry(BaseModel):
    """An entry in the certificate chain."""
    depth: int = Field(..., description="Depth in chain (0 = leaf)")
    type: str = Field(..., description="Certificate type")
    description: str = Field(..., description="Description")
    trusted: bool = Field(True, description="Whether this cert is trusted")


class CertificateType(BaseModel):
    """Certificate validation type."""
    type: str = Field(..., description="Certificate type name")
    validation_level: str = Field(..., description="Validation level")
    description: str = Field(..., description="Description")
    use_case: str = Field(..., description="Typical use case")
    trust_level: str = Field(..., description="Trust level")


class HTTPSExplanation(BaseModel):
    """HTTP vs HTTPS comparison."""
    protocol: str = Field(..., description="Protocol name")
    port: int = Field(..., description="Default port")
    encryption: str = Field(..., description="Encryption status")
    padlock: str = Field(..., description="Padlock emoji")
    description: str = Field(..., description="Protocol description")


class EncryptionType(BaseModel):
    """Encryption type explanation."""
    type: str = Field(..., description="Encryption type identifier")
    name: str = Field(..., description="Display name")
    icon: str = Field(..., description="Icon")
    description: str = Field(..., description="Educational description")
    examples: List[str] = Field(default_factory=list, description="Example algorithms")
    use_in_tls: str = Field("", description="How used in TLS")
    analogy: str = Field("", description="Educational analogy")


class EncryptionFlowStep(BaseModel):
    """A step in the encryption flow."""
    step: int = Field(..., description="Step number")
    name: str = Field(..., description="Step name")
    type: str = Field(..., description="Type: symmetric, asymmetric, connection")
    icon: str = Field(..., description="Step icon")
    description: str = Field(..., description="What happens")


class SecurePacketStep(BaseModel):
    """A step in the secure packet transfer process."""
    step: int = Field(..., description="Step number")
    name: str = Field(..., description="Step name")
    icon: str = Field(..., description="Step icon")
    description: str = Field(..., description="What happens")
    state: str = Field(..., description="Encryption state")



class TLSRequest(BaseModel):
    """Request model for TLS explanation."""
    url: str = Field(
        ...,
        description="The URL to analyze, e.g., https://google.com",
        min_length=1,
        max_length=2048
    )


class TLSExplanationResponse(BaseModel):
    """Complete TLS explanation response."""
    url: str = Field(..., description="The analyzed URL")
    domain: str = Field(..., description="Extracted domain")
    is_https: bool = Field(True, description="Whether HTTPS is used")
    summary: str = Field(..., description="Educational summary")


class EncryptionExplanationResponse(BaseModel):
    """Encryption concept explanation response."""
    encryption_types: dict = Field(..., description="Encryption type explanations")
    comparison: dict = Field(..., description="Comparison table")
    summary: str = Field(..., description="Educational summary")


class TLSHandshakeResponse(BaseModel):
    """TLS handshake data response."""
    handshake_steps: List[TLSHandshakeStep] = Field(..., description="TLS handshake steps")
    total_steps: int = Field(..., description="Total number of steps")
    summary: str = Field(..., description="Handshake summary")
    round_trips: str = Field(..., description="Round trip comparison")


class TLSVersionsResponse(BaseModel):
    """TLS version comparison response."""
    versions: List[TLSVersion] = Field(..., description="All TLS versions")
    recommended: str = Field(..., description="Recommended version")
    minimum_acceptable: str = Field(..., description="Minimum acceptable version")


class CipherSuiteResponse(BaseModel):
    """Cipher suite data response."""
    cipher_suites: List[CipherSuite] = Field(..., description="Cipher suites")
    recommended: str = Field(..., description="Recommended cipher suite")
    summary: str = Field(..., description="Cipher suite explanation")


class CertificateResponse(BaseModel):
    """Certificate explanation response."""
    what_is_a_certificate: str = Field(..., description="Certificate definition")
    certificate_fields: List[CertificateField] = Field(..., description="Certificate fields")
    certificate_types: List[CertificateType] = Field(..., description="Certificate validation types")
    certificate_chain: List[CertificateChainEntry] = Field(..., description="Certificate chain")
    revocation_methods: list = Field(default_factory=list, description="Revocation methods")


class HTTPSComparisonResponse(BaseModel):
    """HTTP vs HTTPS comparison response."""
    http: HTTPSExplanation = Field(..., description="HTTP explanation")
    https: HTTPSExplanation = Field(..., description="HTTPS explanation")
