"""Tests for app.services.tcp_service module."""
import pytest
from app.services.tcp_service import (
    generate_tcp_handshake,
    TCP_HANDSHAKE_STEPS,
    TLS_HANDSHAKE_STEPS,
)


class TestTcpHandshakeSteps:
    def test_has_three_steps(self):
        assert len(TCP_HANDSHAKE_STEPS) == 3

    def test_step_order(self):
        flags = [s["flag"] for s in TCP_HANDSHAKE_STEPS]
        assert flags == ["SYN", "SYN-ACK", "ACK"]

    def test_step_fields(self):
        for step in TCP_HANDSHAKE_STEPS:
            assert "step" in step
            assert "flag" in step
            assert "direction" in step
            assert "description" in step
            assert "seq_number" in step
            assert "ack_number" in step

    def test_syn_ack_acknowledges_syn(self):
        syn = TCP_HANDSHAKE_STEPS[0]
        syn_ack = TCP_HANDSHAKE_STEPS[1]
        assert syn_ack["ack_number"] == syn["seq_number"] + 1


class TestTlsHandshakeSteps:
    def test_has_six_steps(self):
        assert len(TLS_HANDSHAKE_STEPS) == 6

    def test_starts_with_client_hello(self):
        assert TLS_HANDSHAKE_STEPS[0]["name"] == "ClientHello"

    def test_step_fields(self):
        for step in TLS_HANDSHAKE_STEPS:
            assert "step" in step
            assert "name" in step
            assert "direction" in step
            assert "description" in step


class TestGenerateTcpHandshake:
    def test_https_url(self):
        result = generate_tcp_handshake("https://google.com", "142.250.80.46")
        assert result["domain"] == "google.com"
        assert result["protocol"] == "HTTPS"
        assert result["port"] == 443
        assert result["tcp_handshake"] == TCP_HANDSHAKE_STEPS
        assert result["tls_handshake"] == TLS_HANDSHAKE_STEPS
        assert "handshake_summary" in result
        assert "tls_summary" in result

    def test_http_url_no_tls(self):
        result = generate_tcp_handshake("http://example.com", "93.184.216.34")
        assert result["protocol"] == "HTTP"
        assert result["port"] == 80
        assert result["tcp_handshake"] == TCP_HANDSHAKE_STEPS
        assert "tls_handshake" not in result

    def test_custom_port(self):
        result = generate_tcp_handshake("https://api.example.com", "1.2.3.4", port=8443)
        assert result["port"] == 8443

    def test_bare_domain(self):
        result = generate_tcp_handshake("example.com", "1.2.3.4")
        assert result["domain"] == "example.com"
        assert result["protocol"] == "HTTPS"
