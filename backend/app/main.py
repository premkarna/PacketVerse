# backend/app/main.py
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.core.logger import app_logger

# Import ALL our routers
from app.api.routes import dns, traceroute, osi, tcp, packets, tls, failure

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    app_logger.error(f"Unhandled error on {request.method} {request.url.path}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"},
    )

# Register the routes with clean prefixes
app.include_router(dns.router, prefix="/api/v1/dns", tags=["DNS Resolution"])
app.include_router(traceroute.router, prefix="/api/v1/trace", tags=["Traceroute Engine"])
app.include_router(osi.router, prefix="/api/v1/osi", tags=["OSI Model Breakdown"])

# TCP and Packet routes
app.include_router(tcp.router, prefix="/api/v1/tcp", tags=["TCP Handshake"])
app.include_router(packets.router, prefix="/api/v1/packets", tags=["Raw Packets"])

# TLS/HTTPS/Encryption routes
app.include_router(tls.router, prefix="/api/v1/tls", tags=["TLS & Encryption"])

# Failure Simulation routes
app.include_router(failure.router, prefix="/api/v1/failure", tags=["Failure Simulation"])

@app.get("/")
def root():
    return {
        "status": "online", 
        "project": settings.PROJECT_NAME,
        "message": "All routes wired. The Packetverse backend is fully armed and operational, boss."
    }