"""Tests for app.services.encryption_service module."""
import pytest
from app.services.encryption_service import (
    get_encryption_explanation,
    get_encryption_flow,
    ENCRYPTION_EDUCATION,
)


class TestEncryptionEducation:
    def test_has_symmetric_key(self):
        assert "symmetric" in ENCRYPTION_EDUCATION

    def test_has_asymmetric_key(self):
        assert "asymmetric" in ENCRYPTION_EDUCATION

    def test_symmetric_has_algorithms(self):
        sym = ENCRYPTION_EDUCATION["symmetric"]
        assert "algorithms" in sym
        assert len(sym["algorithms"]) > 0

    def test_symmetric_fields(self):
        sym = ENCRYPTION_EDUCATION["symmetric"]
        assert "title" in sym
        assert "definition" in sym
        assert "how_it_works" in sym
        assert "strength" in sym
        assert "weakness" in sym
        assert "use_in_tls" in sym

    def test_asymmetric_fields(self):
        asym = ENCRYPTION_EDUCATION["asymmetric"]
        assert "title" in asym
        assert "definition" in asym
        assert "algorithms" in asym


class TestGetEncryptionExplanation:
    def test_returns_dict(self):
        result = get_encryption_explanation()
        assert isinstance(result, dict)

    def test_contains_types(self):
        result = get_encryption_explanation()
        assert "encryption_types" in result


class TestGetEncryptionFlow:
    def test_returns_dict(self):
        result = get_encryption_flow("google.com")
        assert isinstance(result, dict)

    def test_contains_domain(self):
        result = get_encryption_flow("example.com")
        assert result["domain"] == "example.com"

    def test_contains_flow_steps(self):
        result = get_encryption_flow("example.com")
        assert "flow_steps" in result
        assert len(result["flow_steps"]) > 0
