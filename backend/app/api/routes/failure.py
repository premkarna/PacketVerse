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
from app.core.logger import app_logger

router = APIRouter(prefix="/failure", tags=["Failure Simulation"])


class URLRequest(BaseModel):
    """Request model containing a URL for failure simulation."""
    url: str


class CategoryRequest(BaseModel):
    """Request model for a specific failure category."""
    category_id: str


class ScenarioRequest(BaseModel):
    """Request model for a specific failure scenario."""
    category_id: str
    failure_id: str


class OSILayerRequest(BaseModel):
    """Request model for failures at a specific OSI layer."""
    osi_layer: int


class SeverityRequest(BaseModel):
    """Request model for failures at a specific severity level."""
    severity: str


@router.get("/categories")
async def list_failure_categories():
    """Get all failure categories with their scenarios."""
    try:
        return {"categories": get_all_failure_categories()}
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Error fetching failure categories: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch failure categories: {str(e)}")


@router.get("/category/{category_id}")
async def get_category(category_id: str):
    """Get a specific failure category by ID."""
    try:
        result = get_failure_category(category_id)
        if not result:
            raise HTTPException(status_code=404, detail=f"Category '{category_id}' not found")
        return result
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Error fetching category {category_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch failure category '{category_id}': {str(e)}")


@router.get("/category/{category_id}/scenario/{failure_id}")
async def get_scenario(category_id: str, failure_id: str):
    """Get a specific failure scenario within a category."""
    try:
        result = get_failure_scenario(category_id, failure_id)
        if not result:
            raise HTTPException(status_code=404, detail=f"Scenario '{failure_id}' not found in category '{category_id}'")
        return result
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Error fetching scenario {failure_id} from {category_id}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch failure scenario '{failure_id}': {str(e)}")


@router.get("/osi-layer/{osi_layer}")
async def get_by_osi_layer(osi_layer: int):
    """Get all failures at a specific OSI layer."""
    try:
        if osi_layer < 1 or osi_layer > 7:
            raise HTTPException(status_code=400, detail="OSI layer must be between 1 and 7")
        return {
            "osi_layer": osi_layer,
            "failures": get_osi_layer_failures(osi_layer)
        }
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Error fetching failures for OSI layer {osi_layer}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch OSI layer {osi_layer} failures: {str(e)}")


@router.get("/severity/{severity}")
async def get_by_severity(severity: str):
    """Get all failures at a specific severity level."""
    try:
        valid = ["info", "warning", "error", "critical"]
        if severity not in valid:
            raise HTTPException(status_code=400, detail=f"Severity must be one of: {', '.join(valid)}")
        return {
            "severity": severity,
            "failures": get_severity_failures(severity)
        }
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Error fetching failures for severity {severity}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch '{severity}' severity failures: {str(e)}")


@router.post("/simulate/packet-drop")
async def simulate_packet_drop_endpoint(request: URLRequest):
    """Simulate a packet drop scenario for a domain."""
    try:
        return simulate_packet_drop(request.url)
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Packet drop simulation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Packet drop simulation failed: {str(e)}")


@router.post("/explain")
async def explain_failure(request: URLRequest):
    """Generate a comprehensive failure simulation response for a URL."""
    try:
        return generate_failure_summary(request.url)
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Failure simulation error for {request.url}: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failure simulation failed: {str(e)}")
