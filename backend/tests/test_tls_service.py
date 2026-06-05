"""Tests for app.services.tls_service module."""
import pytest
from app.services.tls_service import (
    get_tls_handshake_data,
    get_tls_versions_data,
    get_cipher_suites_data,
    get_certificate_data,
    get_https_vs_http_data,
    get_encryption_concepts,
    get_secure_packet_data,
    generate_tls_explanation,
    TLS_VERSIONS,
    CIPHER_SUITES,
    TLS_HANDSHAKE_STEPS_DETAILED,
)


class TestTlsVersions:
    def test_has_four_versions(self):
        assert len(TLS_VERSIONS) == 4

    def test_version_fields(self):
        for v in TLS_VERSIONS:
            assert "version" in v
            assert "year" in v
            assert "status" in v
            assert "security_level" in v
            assert "recommended" in v

    def test_tls_13_is_latest(self):
        latest = [v for v in TLS_VERSIONS if v["version"] == "TLS 1.3"]
        assert len(latest) == 1
        assert latest[0]["status"] == "latest"
        assert latest[0]["recommended"] is True


class TestCipherSuites:
    def test_not_empty(self):
        assert len(CIPHER_SUITES) > 0

    def test_cipher_suite_fields(self):
        for cs in CIPHER_SUITES:
            assert "name" in cs
            assert "encryption" in cs
            assert "key_size" in cs
            assert "hash" in cs
            assert "security_level" in cs


class TestGetTlsHandshakeData:
    def test_returns_dict(self):
        result = get_tls_handshake_data()
        assert isinstance(result, dict)

    def test_has_handshake_steps(self):
        result = get_tls_handshake_data()
        assert "handshake_steps" in result
        assert len(result["handshake_steps"]) == len(TLS_HANDSHAKE_STEPS_DETAILED)

    def test_has_summary(self):
        result = get_tls_handshake_data()
        assert "summary" in result


class TestGetTlsVersionsData:
    def test_returns_versions(self):
        result = get_tls_versions_data()
        assert "versions" in result
        assert result["recommended"] == "TLS 1.3"


class TestGetCipherSuitesData:
    def test_returns_cipher_suites(self):
        result = get_cipher_suites_data()
        assert "cipher_suites" in result
        assert result["recommended"] == "TLS_AES_256_GCM_SHA384"


class TestGetCertificateData:
    def test_returns_dict(self):
        result = get_certificate_data()
        assert isinstance(result, dict)


class TestGetHttpsVsHttpData:
    def test_returns_dict(self):
        result = get_https_vs_http_data()
        assert isinstance(result, dict)


class TestGetEncryptionConcepts:
    def test_returns_dict(self):
        result = get_encryption_concepts()
        assert isinstance(result, dict)
        assert "encryption_types" in result

    def test_encryption_types_not_empty(self):
        result = get_encryption_concepts()
        assert len(result["encryption_types"]) > 0


class TestGetSecurePacketData:
    def test_returns_dict(self):
        result = get_secure_packet_data("google.com")
        assert isinstance(result, dict)

    def test_has_domain(self):
        result = get_secure_packet_data("example.com")
        assert result["domain"] == "example.com"


class TestGenerateTlsExplanation:
    def test_returns_dict(self):
        result = generate_tls_explanation("https://google.com", domain="google.com")
        assert isinstance(result, dict)

    def test_has_url(self):
        result = generate_tls_explanation("https://google.com", domain="google.com")
        assert result["url"] == "https://google.com"
