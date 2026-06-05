"""Tests for app.utils.validators module."""
import pytest
from app.utils.validators import validate_domain, validate_url, parse_url


class TestValidateDomain:
    def test_valid_standard_domain(self):
        assert validate_domain("google.com") is True

    def test_valid_subdomain(self):
        assert validate_domain("api.github.com") is True

    def test_valid_deep_subdomain(self):
        assert validate_domain("a.b.c.example.com") is True

    def test_valid_domain_trailing_dot(self):
        assert validate_domain("google.com.") is True

    def test_valid_ip_address(self):
        assert validate_domain("192.168.1.1") is True

    def test_valid_ip_address_zero(self):
        assert validate_domain("0.0.0.0") is True

    def test_invalid_ip_octet_out_of_range(self):
        assert validate_domain("999.999.999.999") is False

    def test_empty_string(self):
        assert validate_domain("") is False

    def test_none_like_empty(self):
        assert validate_domain("") is False

    def test_too_long_domain(self):
        assert validate_domain("a" * 254) is False

    def test_single_label(self):
        assert validate_domain("localhost") is False

    def test_domain_with_hyphen(self):
        assert validate_domain("my-site.com") is True

    def test_domain_starting_with_hyphen(self):
        assert validate_domain("-invalid.com") is False

    def test_max_length_domain(self):
        label = "a" * 63
        domain = f"{label}.com"
        assert validate_domain(domain) is True


class TestValidateUrl:
    def test_valid_https_url(self):
        assert validate_url("https://google.com") is True

    def test_valid_http_url(self):
        assert validate_url("http://example.com/path") is True

    def test_valid_url_with_port(self):
        assert validate_url("http://localhost:8080") is True

    def test_valid_url_with_query(self):
        assert validate_url("https://google.com/search?q=test") is True

    def test_valid_url_with_fragment(self):
        assert validate_url("https://example.com/page#section") is True

    def test_empty_url(self):
        assert validate_url("") is False

    def test_too_long_url(self):
        assert validate_url("https://" + "a" * 2050) is False

    def test_bare_domain(self):
        assert validate_url("google.com") is True


class TestParseUrl:
    def test_full_https_url(self):
        result = parse_url("https://google.com/search?q=hello#top")
        assert result is not None
        assert result["protocol"] == "https"
        assert result["domain"] == "google.com"
        assert result["port"] == 443
        assert result["path"] == "/search"
        assert result["query"] == "q=hello"
        assert result["fragment"] == "top"

    def test_http_url_default_port(self):
        result = parse_url("http://example.com")
        assert result is not None
        assert result["protocol"] == "http"
        assert result["port"] == 80

    def test_ftp_url_default_port(self):
        result = parse_url("ftp://files.example.com/data")
        assert result is not None
        assert result["protocol"] == "ftp"
        assert result["port"] == 21

    def test_url_with_explicit_port(self):
        result = parse_url("http://localhost:3000/api")
        assert result is not None
        assert result["port"] == 3000

    def test_bare_domain_gets_https(self):
        result = parse_url("google.com")
        assert result is not None
        assert result["protocol"] == "https"
        assert result["domain"] == "google.com"
        assert result["port"] == 443

    def test_url_domain_lowercased(self):
        result = parse_url("https://GOOGLE.COM")
        assert result is not None
        assert result["domain"] == "google.com"

    def test_default_path_slash(self):
        result = parse_url("https://example.com")
        assert result is not None
        assert result["path"] == "/"

    def test_empty_query_and_fragment(self):
        result = parse_url("https://example.com/page")
        assert result is not None
        assert result["query"] == ""
        assert result["fragment"] == ""

    def test_full_url_field_present(self):
        result = parse_url("https://google.com")
        assert "full_url" in result
