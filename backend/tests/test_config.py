"""Tests for app.core.config module."""
import pytest
from app.core.config import Settings, settings


class TestSettings:
    def test_project_name_default(self):
        assert settings.PROJECT_NAME == "Packetverse API"

    def test_version_default(self):
        assert settings.VERSION == "1.0.0"

    def test_api_prefix(self):
        assert settings.API_V1_STR == "/api/v1"

    def test_network_timeout(self):
        assert settings.NETWORK_TIMEOUT_SECONDS == 15

    def test_max_traceroute_hops(self):
        assert settings.MAX_TRACEROUTE_HOPS == 30

    def test_dns_timeout(self):
        assert settings.DNS_TIMEOUT_SECONDS == 5

    def test_dns_cache_disabled_by_default(self):
        assert settings.DNS_CACHE_ENABLED is False

    def test_cors_origins(self):
        assert isinstance(settings.BACKEND_CORS_ORIGINS, list)
        assert len(settings.BACKEND_CORS_ORIGINS) >= 1

    def test_case_sensitive_config(self):
        s = Settings()
        assert s.PROJECT_NAME == "Packetverse API"
