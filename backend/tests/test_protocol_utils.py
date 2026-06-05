"""Tests for app.utils.protocol_utils module."""
import pytest
from app.utils.protocol_utils import (
    get_port_info,
    get_dns_record_type_info,
    get_http_status_info,
    WELL_KNOWN_PORTS,
    DNS_RECORD_TYPES,
    OSI_LAYERS,
    TCP_IP_LAYERS,
    HTTP_STATUS_CODES,
)


class TestGetPortInfo:
    def test_well_known_port_http(self):
        result = get_port_info(80)
        assert result["service"] == "HTTP"
        assert result["category"] == "Well-Known"

    def test_well_known_port_https(self):
        result = get_port_info(443)
        assert result["service"] == "HTTPS"

    def test_well_known_port_ssh(self):
        result = get_port_info(22)
        assert result["service"] == "SSH"

    def test_system_reserved_port(self):
        result = get_port_info(999)
        assert result["category"] == "System"
        assert result["service"] == "System/Reserved"

    def test_registered_port(self):
        result = get_port_info(9000)
        assert result["category"] == "Registered"

    def test_dynamic_port(self):
        result = get_port_info(50000)
        assert result["category"] == "Dynamic"

    def test_port_field_present(self):
        result = get_port_info(80)
        assert result["port"] == 80


class TestGetDnsRecordTypeInfo:
    def test_a_record(self):
        result = get_dns_record_type_info("A")
        assert result["type"] == "A"
        assert "description" in result
        assert "purpose" in result

    def test_aaaa_record(self):
        result = get_dns_record_type_info("AAAA")
        assert result["type"] == "AAAA"

    def test_cname_record(self):
        result = get_dns_record_type_info("CNAME")
        assert result["type"] == "CNAME"

    def test_mx_record(self):
        result = get_dns_record_type_info("MX")
        assert result["type"] == "MX"

    def test_lowercase_input(self):
        result = get_dns_record_type_info("a")
        assert result["type"] == "A"

    def test_unknown_record_type(self):
        result = get_dns_record_type_info("XYZ")
        assert result["type"] == "XYZ"
        assert result["description"] == "Unknown record type"


class TestGetHttpStatusInfo:
    def test_200_ok(self):
        result = get_http_status_info(200)
        assert result["code"] == 200
        assert result["name"] == "OK"

    def test_404_not_found(self):
        result = get_http_status_info(404)
        assert result["name"] == "Not Found"

    def test_500_internal_server_error(self):
        result = get_http_status_info(500)
        assert result["name"] == "Internal Server Error"

    def test_unknown_code_falls_back_to_category(self):
        result = get_http_status_info(418)
        assert result["code"] == 418
        assert result["name"] == "Client Error"

    def test_completely_unknown_code(self):
        result = get_http_status_info(999)
        assert result["name"] == "Unknown"

    def test_301_redirect(self):
        result = get_http_status_info(301)
        assert result["name"] == "Moved Permanently"


class TestDataConstants:
    def test_osi_layers_has_seven(self):
        assert len(OSI_LAYERS) == 7
        for i in range(1, 8):
            assert i in OSI_LAYERS

    def test_osi_layer_fields(self):
        for layer_num, layer in OSI_LAYERS.items():
            assert "name" in layer
            assert "protocols" in layer
            assert "pdu" in layer
            assert "description" in layer

    def test_tcp_ip_layers_has_four(self):
        assert len(TCP_IP_LAYERS) == 4
        for i in range(1, 5):
            assert i in TCP_IP_LAYERS

    def test_well_known_ports_not_empty(self):
        assert len(WELL_KNOWN_PORTS) > 0
        assert 80 in WELL_KNOWN_PORTS
        assert 443 in WELL_KNOWN_PORTS

    def test_dns_record_types_not_empty(self):
        assert len(DNS_RECORD_TYPES) > 0
        assert "A" in DNS_RECORD_TYPES
        assert "AAAA" in DNS_RECORD_TYPES
