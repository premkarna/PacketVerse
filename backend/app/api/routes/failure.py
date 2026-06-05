"""
PacketVerse — Failure Simulation & Error Visualization API Routes
Provides educational APIs for network failure scenarios, packet drops,
timeout simulations, and firewall block visualizations.
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.failure_service import (
    get_all_failure_categories,
    get_failure_category,
    get_failure_scenario,
    get_osi_layer_failures,
    get_severity_failures,
    simulate_packet_drop,
    generate_failure_summary,
)
from app.utils.route_helpers import handle_route_errors

router = APIRouter(prefix="/failure", tags=["Failure Simulation"])


class URLRequest(BaseModel):
    """Request model containing a URL for failure simulation."""
    url: str


@router.get("/categories")
@handle_route_errors("Failure categories")
async def list_failure_categories():
    """Get all failure categories with their scenarios."""
    return {"categories": get_all_failure_categories()}


@router.get("/category/{category_id}")
@handle_route_errors("Failure category")
async def get_category(category_id: str):
    """Get a specific failure category by ID."""
    result = get_failure_category(category_id)
    if not result:
        raise HTTPException(status_code=404, detail=f"Category '{category_id}' not found")
    return result


@router.get("/category/{category_id}/scenario/{failure_id}")
@handle_route_errors("Failure scenario")
async def get_scenario(category_id: str, failure_id: str):
    """Get a specific failure scenario within a category."""
    result = get_failure_scenario(category_id, failure_id)
    if not result:
        raise HTTPException(status_code=404, detail=f"Scenario '{failure_id}' not found in category '{category_id}'")
    return result


@router.get("/osi-layer/{osi_layer}")
@handle_route_errors("OSI layer failures")
async def get_by_osi_layer(osi_layer: int):
    """Get all failures at a specific OSI layer."""
    if osi_layer < 1 or osi_layer > 7:
        raise HTTPException(status_code=400, detail="OSI layer must be between 1 and 7")
    return {
        "osi_layer": osi_layer,
        "failures": get_osi_layer_failures(osi_layer)
    }


@router.get("/severity/{severity}")
@handle_route_errors("Severity failures")
async def get_by_severity(severity: str):
    """Get all failures at a specific severity level."""
    valid = ["info", "warning", "error", "critical"]
    if severity not in valid:
        raise HTTPException(status_code=400, detail=f"Severity must be one of: {', '.join(valid)}")
    return {
        "severity": severity,
        "failures": get_severity_failures(severity)
    }


@router.post("/simulate/packet-drop")
@handle_route_errors("Packet drop simulation")
async def simulate_packet_drop_endpoint(request: URLRequest):
    """Simulate a packet drop scenario for a domain."""
    return simulate_packet_drop(request.url)


@router.post("/explain")
@handle_route_errors("Failure simulation")
async def explain_failure(request: URLRequest):
    """Generate a comprehensive failure simulation response for a URL."""
    return generate_failure_summary(request.url)
