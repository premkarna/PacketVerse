"""Tests for app.services.packet_service module."""
import pytest
from app.services.packet_service import generate_packet_journey


class TestGeneratePacketJourney:
    def test_basic_https(self):
        result = generate_packet_journey(
            "https://google.com", "142.250.80.46"
        )
        assert result["domain"] == "google.com"
        assert result["dest_ip"] == "142.250.80.46"
        assert result["protocol"] == "HTTPS"
        assert result["is_secure"] is True
        assert result["port"] == 443
        assert "journey_steps" in result
        assert len(result["journey_steps"]) > 0

    def test_http_url(self):
        result = generate_packet_journey(
            "http://example.com", "93.184.216.34"
        )
        assert result["protocol"] == "HTTP"
        assert result["is_secure"] is False
        assert result["port"] == 80

    def test_custom_source_ip(self):
        result = generate_packet_journey(
            "https://example.com", "1.2.3.4", source_ip="10.0.0.5"
        )
        assert result["source_ip"] == "10.0.0.5"

    def test_has_firewall_rules(self):
        result = generate_packet_journey(
            "https://example.com", "1.2.3.4"
        )
        assert "firewall_rules_egress" in result
        assert "firewall_rules_ingress" in result

    def test_has_nat_translation(self):
        result = generate_packet_journey(
            "https://example.com", "1.2.3.4"
        )
        assert "nat_translation" in result

    def test_has_ttl_explanation(self):
        result = generate_packet_journey(
            "https://example.com", "1.2.3.4"
        )
        assert "ttl_explanation" in result

    def test_has_mtu_explanation(self):
        result = generate_packet_journey(
            "https://example.com", "1.2.3.4"
        )
        assert "mtu_explanation" in result

    def test_journey_summary(self):
        result = generate_packet_journey(
            "https://example.com", "1.2.3.4"
        )
        assert "journey_summary" in result
        assert "example.com" in result["journey_summary"]

    def test_total_hops_matches_steps(self):
        result = generate_packet_journey(
            "https://example.com", "1.2.3.4"
        )
        assert result["total_hops"] == len(result["journey_steps"])
