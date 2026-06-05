"""
PacketVerse - Route Handler Utilities
Shared decorators and helpers to eliminate duplicated error-handling boilerplate
across API route handlers.
"""
import functools
from typing import Callable, Optional

from fastapi import HTTPException

from app.core.logger import app_logger
from app.utils.validators import parse_url


def handle_route_errors(context: str):
    """
    Decorator that wraps an async route handler with standardized error handling.

    Catches any unhandled exception, logs it, and raises an HTTPException(500).
    Re-raises HTTPException instances so that 4xx responses pass through untouched.

    Args:
        context: A short label for log messages (e.g. "TLS explanation", "DNS resolution").
    """
    def decorator(func: Callable):
        @functools.wraps(func)
        async def wrapper(*args, **kwargs):
            try:
                return await func(*args, **kwargs)
            except HTTPException:
                raise
            except Exception as e:
                app_logger.error(f"{context} error: {str(e)}")
                raise HTTPException(status_code=500, detail=f"{context} failed: {str(e)}")
        return wrapper
    return decorator


def extract_domain(url: str) -> str:
    """
    Extract the domain from a URL string, falling back to the raw input
    if parsing fails. This pattern was repeated in tcp.py, tls.py, and dns.py.
    """
    parsed = parse_url(url)
    return parsed["domain"] if parsed else url
