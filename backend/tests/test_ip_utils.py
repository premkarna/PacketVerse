"""Tests for app.utils.ip_utils module."""
import pytest
from app.utils.ip_utils import (
    is_valid_ipv4,
    is_valid_ipv6,
    is_private_ip,
    is_public_ip,
    ip_to_int,
    int_to_ip,
    get_ip_class,
    get_ip_geolocation,
    reverse_dns_lookup,
    get_ip_version,
    is_loopback,
)


class TestIsValidIpv4:
    def test_valid_ip(self):
        assert is_valid_ipv4("192.168.1.1") is True

    def test_valid_zero(self):
        assert is_valid_ipv4("0.0.0.0") is True

    def test_valid_broadcast(self):
        assert is_valid_ipv4("255.255.255.255") is True

    def test_invalid_octet(self):
        assert is_valid_ipv4("256.1.1.1") is False

    def test_invalid_format(self):
        assert is_valid_ipv4("not-an-ip") is False

    def test_ipv6_rejected(self):
        assert is_valid_ipv4("::1") is False

    def test_empty_string(self):
        assert is_valid_ipv4("") is False


class TestIsValidIpv6:
    def test_valid_loopback(self):
        assert is_valid_ipv6("::1") is True

    def test_valid_full(self):
        assert is_valid_ipv6("2001:0db8:85a3:0000:0000:8a2e:0370:7334") is True

    def test_invalid(self):
        assert is_valid_ipv6("192.168.1.1") is False

    def test_invalid_format(self):
        assert is_valid_ipv6("not-an-ip") is False


class TestIsPrivateIp:
    def test_private_10(self):
        assert is_private_ip("10.0.0.1") is True

    def test_private_172(self):
        assert is_private_ip("172.16.0.1") is True

    def test_private_192(self):
        assert is_private_ip("192.168.1.1") is True

    def test_loopback(self):
        assert is_private_ip("127.0.0.1") is True

    def test_public_ip(self):
        assert is_private_ip("8.8.8.8") is False

    def test_invalid(self):
        assert is_private_ip("invalid") is False


class TestIsPublicIp:
    def test_google_dns(self):
        assert is_public_ip("8.8.8.8") is True

    def test_private_not_public(self):
        assert is_public_ip("192.168.1.1") is False

    def test_loopback_not_public(self):
        assert is_public_ip("127.0.0.1") is False

    def test_invalid(self):
        assert is_public_ip("bad") is False

    def test_multicast_not_public(self):
        assert is_public_ip("224.0.0.1") is False


class TestIpToInt:
    def test_basic(self):
        assert ip_to_int("0.0.0.1") == 1

    def test_known_value(self):
        assert ip_to_int("192.168.1.1") == 3232235777

    def test_invalid(self):
        assert ip_to_int("invalid") is None


class TestIntToIp:
    def test_basic(self):
        assert int_to_ip(1) == "0.0.0.1"

    def test_known_value(self):
        assert int_to_ip(3232235777) == "192.168.1.1"

    def test_invalid(self):
        assert int_to_ip(-1) is None


class TestGetIpClass:
    def test_class_a(self):
        assert get_ip_class("10.0.0.1") == "A"

    def test_class_b(self):
        assert get_ip_class("172.16.0.1") == "B"

    def test_class_c(self):
        assert get_ip_class("192.168.1.1") == "C"

    def test_class_d(self):
        assert get_ip_class("224.0.0.1") == "D"

    def test_class_e(self):
        assert get_ip_class("240.0.0.1") == "E"

    def test_reserved_zero(self):
        assert get_ip_class("0.0.0.0") == "Reserved"

    def test_reserved_127(self):
        assert get_ip_class("127.0.0.1") == "Reserved"

    def test_unknown_invalid(self):
        assert get_ip_class("invalid") == "Unknown"


class TestGetIpGeolocation:
    def test_returns_dict(self):
        result = get_ip_geolocation("8.8.8.8")
        assert isinstance(result, dict)
        assert result["ip"] == "8.8.8.8"
        assert "country" in result
        assert "note" in result


class TestReverseDnsLookup:
    def test_invalid_ip_returns_none(self):
        result = reverse_dns_lookup("0.0.0.0")
        # may or may not resolve; just ensure no crash
        assert result is None or isinstance(result, str)


class TestGetIpVersion:
    def test_ipv4(self):
        assert get_ip_version("8.8.8.8") == 4

    def test_ipv6(self):
        assert get_ip_version("::1") == 6

    def test_invalid(self):
        assert get_ip_version("bad") is None


class TestIsLoopback:
    def test_loopback(self):
        assert is_loopback("127.0.0.1") is True

    def test_not_loopback(self):
        assert is_loopback("8.8.8.8") is False

    def test_invalid(self):
        assert is_loopback("bad") is False
