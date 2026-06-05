"""Tests for app.core.security module."""
import pytest
from fastapi import HTTPException
from app.core.security import verify_api_key
from app.core.config import settings


@pytest.mark.asyncio
class TestVerifyApiKey:
    async def test_valid_key(self):
        result = await verify_api_key(settings.API_SECRET_KEY)
        assert result == settings.API_SECRET_KEY

    async def test_missing_key_raises_403(self):
        with pytest.raises(HTTPException) as exc_info:
            await verify_api_key(None)
        assert exc_info.value.status_code == 403
        assert "Missing" in exc_info.value.detail

    async def test_invalid_key_raises_403(self):
        with pytest.raises(HTTPException) as exc_info:
            await verify_api_key("wrong-key")
        assert exc_info.value.status_code == 403
        assert "Invalid" in exc_info.value.detail
