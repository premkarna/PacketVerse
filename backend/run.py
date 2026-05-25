"""
PacketVerse Backend - Entry Point
Run this file to start the FastAPI server.
"""
import uvicorn
from app.core.logger import app_logger

if __name__ == "__main__":
    app_logger.info("Starting PacketVerse Backend Server...")
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
