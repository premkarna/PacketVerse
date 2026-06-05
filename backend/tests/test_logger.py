"""Tests for app.core.logger module."""
import logging
from app.core.logger import get_logger, app_logger


class TestGetLogger:
    def test_returns_logger(self):
        logger = get_logger("test_module")
        assert isinstance(logger, logging.Logger)
        assert logger.name == "test_module"

    def test_logger_has_handler(self):
        logger = get_logger("test_handler_module")
        assert len(logger.handlers) >= 1

    def test_logger_level_is_debug(self):
        logger = get_logger("test_level_module")
        assert logger.level == logging.DEBUG

    def test_no_duplicate_handlers(self):
        get_logger("dedup_module")
        get_logger("dedup_module")
        logger = logging.getLogger("dedup_module")
        assert len(logger.handlers) == 1

    def test_app_logger_exists(self):
        assert app_logger is not None
        assert app_logger.name == "packetverse"
