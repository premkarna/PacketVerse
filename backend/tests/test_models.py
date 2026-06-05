"""Tests for Pydantic models."""
import pytest
from pydantic import ValidationError
from app.models.dns_model import (
    DNSRequest,
    URLBreakdown,
    DNSResolverInfo,
    DNSResolutionStep,
    DNSResolutionResponse,
    DNSSummaryResponse,
)
from app.models.trace_model import (
    GeoLocation,
    TTLExplanation,
    FirewallAnalysis,
    HopDetail,
    TracerouteResponse,
)
from app.models.tls_model import TLSRequest, TLSVersion, CipherSuite
from app.models.failure_model import (
    FailureScenario,
    PacketDropPhase,
    PacketDropSimulation,
    SocketState,
)
from app.models.osi_model import (
    OSILayerDetail,
    OSIEncapsulationStep,
    TCPIPLayerDetail,
    TCPHandshakeStep,
    TLSHandshakeStep,
    JourneyHop,
)


class TestDNSRequest:
    def test_valid_request(self):
        req = DNSRequest(url="https://google.com")
        assert req.url == "https://google.com"

    def test_empty_url_rejected(self):
        with pytest.raises(ValidationError):
            DNSRequest(url="")

    def test_too_long_url_rejected(self):
        with pytest.raises(ValidationError):
            DNSRequest(url="x" * 2049)


class TestURLBreakdown:
    def test_valid(self):
        b = URLBreakdown(
            protocol="https",
            domain="google.com",
            port=443,
            path="/",
            query="",
            fragment="",
            full_url="https://google.com",
        )
        assert b.domain == "google.com"


class TestDNSResolverInfo:
    def test_valid(self):
        info = DNSResolverInfo(
            name="Google DNS",
            ip_address="8.8.8.8",
            type="recursive",
            description="Google public DNS",
        )
        assert info.ip_address == "8.8.8.8"


class TestDNSResolutionStep:
    def test_valid(self):
        step = DNSResolutionStep(
            step_number=1,
            step_name="Validation",
            description="Validating domain",
            queried_server="local",
            status="success",
        )
        assert step.step_number == 1

    def test_defaults(self):
        step = DNSResolutionStep(
            step_number=1,
            step_name="test",
            description="test",
            queried_server="test",
            status="success",
        )
        assert step.query_type == "A"
        assert step.duration_ms == 0.0
        assert step.educational_note == ""


class TestDNSSummaryResponse:
    def test_valid(self):
        resp = DNSSummaryResponse(
            domain="google.com",
            ip_addresses=["142.250.80.46"],
            query_time_ms=15.0,
        )
        assert resp.domain == "google.com"


class TestGeoLocation:
    def test_defaults(self):
        geo = GeoLocation()
        assert geo.country == "Unknown"
        assert geo.latitude == 0.0


class TestTTLExplanation:
    def test_valid(self):
        ttl = TTLExplanation(initial_ttl=64, current_ttl=60, explanation="Decremented by 4 hops")
        assert ttl.decrement == 1


class TestFirewallAnalysis:
    def test_valid(self):
        fw = FirewallAnalysis(
            likely_cause="ICMP filtered",
            icmp_policy="deny",
            technical_detail="Firewall drops ICMP",
        )
        assert fw.security_level == "Medium"


class TestHopDetail:
    def test_valid(self):
        hop = HopDetail(
            hop_number=1,
            ttl=TTLExplanation(initial_ttl=64, current_ttl=63, explanation="First hop"),
            status="success",
        )
        assert hop.is_destination is False
        assert hop.hop_type == "router"


class TestTLSRequest:
    def test_valid(self):
        req = TLSRequest(url="https://google.com")
        assert req.url == "https://google.com"

    def test_empty_rejected(self):
        with pytest.raises(ValidationError):
            TLSRequest(url="")


class TestTLSVersion:
    def test_valid(self):
        v = TLSVersion(
            version="TLS 1.3",
            year=2018,
            security_level="secure",
            recommended=True,
            description="Latest",
        )
        assert v.version == "TLS 1.3"


class TestCipherSuite:
    def test_valid(self):
        cs = CipherSuite(
            name="TLS_AES_256_GCM_SHA384",
            encryption="AES-256",
            key_size=256,
            hash="SHA-384",
            description="Strong",
            security_level="high",
        )
        assert cs.key_size == 256


class TestPacketDropPhase:
    def test_valid(self):
        p = PacketDropPhase(
            phase=1,
            name="Normal",
            icon="ok",
            description="Normal transmission",
            packets_sent=10,
            packets_lost=0,
            latency_ms=30,
        )
        assert p.packets_lost == 0


class TestSocketState:
    def test_valid(self):
        s = SocketState(
            state="ESTABLISHED",
            description="Active",
            timer_active="keepalive",
            retransmissions=0,
        )
        assert s.state == "ESTABLISHED"


class TestOSIModels:
    def test_osi_layer_detail(self):
        layer = OSILayerDetail(
            layer=7,
            name="Application",
            protocol="HTTP",
            pdu="Data",
            description="App layer",
            encapsulation_detail="HTTP data",
        )
        assert layer.layer == 7

    def test_encapsulation_step(self):
        step = OSIEncapsulationStep(
            step=1,
            layer_name="Application",
            pdu="Data",
            data_added="HTTP",
        )
        assert step.visual_representation == ""

    def test_tcp_ip_layer(self):
        layer = TCPIPLayerDetail(
            layer=4,
            name="Application",
            protocols="HTTP",
            pdu="Data",
            osi_equivalent="L5-7",
            description="Top layer",
        )
        assert layer.layer == 4

    def test_tcp_handshake_step(self):
        step = TCPHandshakeStep(
            step=1,
            flag="SYN",
            direction="Client -> Server",
            description="SYN sent",
        )
        assert step.seq_number == 0

    def test_tls_handshake_step(self):
        step = TLSHandshakeStep(
            step=1,
            name="ClientHello",
            direction="Client -> Server",
            description="Hello",
        )
        assert step.protocol_version == ""

    def test_journey_hop(self):
        hop = JourneyHop(
            hop=1,
            name="Browser",
            description="URL parsed",
            type="browser",
        )
        assert hop.icon == "\U0001f4cd"
        assert hop.type == "browser"
