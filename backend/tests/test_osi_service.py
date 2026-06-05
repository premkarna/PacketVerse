"""Tests for app.services.osi_service module."""
import pytest
from app.services.osi_service import (
    generate_osi_breakdown,
    generate_tcp_ip_breakdown,
    OSI_LAYER_DETAILS,
    ENCAPSULATION_STEPS,
    DECAPSULATION_STEPS,
)


class TestOsiLayerDetails:
    def test_has_seven_layers(self):
        assert len(OSI_LAYER_DETAILS) == 7

    def test_layer_fields(self):
        for num, layer in OSI_LAYER_DETAILS.items():
            assert "layer" in layer
            assert "name" in layer
            assert "protocol" in layer
            assert "pdu" in layer
            assert "description" in layer
            assert "encapsulation_detail" in layer
            assert "key_headers" in layer
            assert "devices" in layer

    def test_layer_7_is_application(self):
        assert OSI_LAYER_DETAILS[7]["name"] == "Application Layer"

    def test_layer_1_is_physical(self):
        assert OSI_LAYER_DETAILS[1]["name"] == "Physical Layer"


class TestEncapsulationDecapsulation:
    def test_encapsulation_has_seven_steps(self):
        assert len(ENCAPSULATION_STEPS) == 7

    def test_decapsulation_has_seven_steps(self):
        assert len(DECAPSULATION_STEPS) == 7

    def test_encapsulation_step_fields(self):
        for step in ENCAPSULATION_STEPS:
            assert "step" in step
            assert "layer_name" in step
            assert "pdu" in step
            assert "data_added" in step
            assert "visual_representation" in step


class TestGenerateOsiBreakdown:
    def test_https_url(self):
        result = generate_osi_breakdown("https://google.com", "142.250.80.46")
        assert result["domain"] == "google.com"
        assert result["protocol"] == "HTTPS"
        assert result["is_secure"] is True
        assert result["port"] == 443
        assert len(result["osi_layers"]) == 7
        assert result["encapsulation_steps"] == ENCAPSULATION_STEPS
        assert result["decapsulation_steps"] == DECAPSULATION_STEPS
        assert "summary" in result

    def test_http_url(self):
        result = generate_osi_breakdown("http://example.com", "93.184.216.34")
        assert result["protocol"] == "HTTP"
        assert result["is_secure"] is False
        assert result["port"] == 80

    def test_source_ip_passed(self):
        result = generate_osi_breakdown(
            "https://google.com", "1.2.3.4", source_ip="10.0.0.5"
        )
        assert result["source_ip"] == "10.0.0.5"

    def test_osi_layers_sorted_descending(self):
        result = generate_osi_breakdown("https://example.com", "1.2.3.4")
        layers = result["osi_layers"]
        assert layers[0]["layer"] == 7
        assert layers[-1]["layer"] == 1


class TestGenerateTcpIpBreakdown:
    def test_basic(self):
        result = generate_tcp_ip_breakdown("google.com")
        assert result["domain"] == "google.com"
        assert len(result["tcp_ip_layers"]) == 4

    def test_layer_fields(self):
        result = generate_tcp_ip_breakdown("example.com")
        for layer in result["tcp_ip_layers"]:
            assert "layer" in layer
            assert "name" in layer
            assert "protocols" in layer
            assert "pdu" in layer
            assert "osi_equivalent" in layer
            assert "description" in layer
