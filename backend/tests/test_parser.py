"""Tests for app.utils.parser module."""
import pytest
from app.utils.parser import (
    extract_domain_from_url,
    extract_protocol,
    format_dns_query_time,
    build_http_request_summary,
    parse_raw_packet_hex,
    get_dns_server_type,
)


class TestExtractDomainFromUrl:
    def test_https_url(self):
        assert extract_domain_from_url("https://google.com") == "google.com"

    def test_url_with_path(self):
        assert extract_domain_from_url("https://www.google.com/search?q=test") == "www.google.com"

    def test_bare_domain(self):
        assert extract_domain_from_url("example.com") == "example.com"

    def test_http_url(self):
        assert extract_domain_from_url("http://api.github.com/repos") == "api.github.com"


class TestExtractProtocol:
    def test_https(self):
        assert extract_protocol("https://google.com") == "https"

    def test_http(self):
        assert extract_protocol("http://example.com") == "http"

    def test_ftp(self):
        assert extract_protocol("ftp://files.example.com") == "ftp"

    def test_no_protocol_defaults_to_https(self):
        assert extract_protocol("google.com") == "https"


class TestFormatDnsQueryTime:
    def test_milliseconds(self):
        result = format_dns_query_time(0.05)
        assert "50.00 ms" == result

    def test_sub_millisecond(self):
        result = format_dns_query_time(0.0005)
        assert "500.00" in result
        assert "\u00b5s" in result  # microsecond symbol

    def test_one_second(self):
        result = format_dns_query_time(1.0)
        assert "1000.00 ms" == result


class TestBuildHttpRequestSummary:
    def test_default_headers(self):
        result = build_http_request_summary("GET", "/index.html", "example.com")
        assert result["method"] == "GET"
        assert result["path"] == "/index.html"
        assert result["host"] == "example.com"
        assert "request_line" in result
        assert "GET /index.html HTTP/1.1" in result["request_line"]
        assert "raw_request" in result

    def test_custom_headers(self):
        custom = {"Authorization": "Bearer token123"}
        result = build_http_request_summary("POST", "/api/data", "api.com", headers=custom)
        assert result["method"] == "POST"
        assert "Authorization" in result["headers"]

    def test_raw_request_contains_host(self):
        result = build_http_request_summary("GET", "/", "myhost.com")
        assert "Host: myhost.com" in result["raw_request"]


class TestParseRawPacketHex:
    def test_basic_hex(self):
        result = parse_raw_packet_hex("48 65 6c 6c 6f")
        assert result["total_bytes"] == 5
        assert len(result["hex_bytes"]) == 5
        assert "Hello" in result["ascii"]

    def test_no_spaces(self):
        result = parse_raw_packet_hex("4865")
        assert result["total_bytes"] == 2
        assert result["hex_bytes"] == ["48", "65"]

    def test_non_printable_ascii(self):
        result = parse_raw_packet_hex("00 01 02")
        assert "." in result["ascii"]

    def test_long_hex_truncated_ascii(self):
        hex_data = " ".join(["41"] * 100)
        result = parse_raw_packet_hex(hex_data)
        assert result["total_bytes"] == 100
        assert len(result["ascii"]) == 50


class TestGetDnsServerType:
    def test_root_server(self):
        result = get_dns_server_type("198.41.0.4")
        assert "Root Server" in result

    def test_google_dns(self):
        result = get_dns_server_type("8.8.8.8")
        assert "Google" in result

    def test_cloudflare_dns(self):
        result = get_dns_server_type("1.1.1.1")
        assert "Cloudflare" in result

    def test_quad9_dns(self):
        result = get_dns_server_type("9.9.9.9")
        assert "Quad9" in result

    def test_opendns(self):
        result = get_dns_server_type("208.67.222.222")
        assert "OpenDNS" in result

    def test_unknown_server(self):
        result = get_dns_server_type("10.0.0.1")
        assert "Authoritative" in result or "Other" in result
