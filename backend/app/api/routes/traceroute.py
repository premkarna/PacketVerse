# backend/app/api/routes/traceroute.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.traceroute_service import execute_traceroute
from app.utils.route_helpers import handle_route_errors

router = APIRouter()

class TraceRequest(BaseModel):
    target_ip: str

@router.post("/start")
@handle_route_errors("Traceroute")
async def start_traceroute(request: TraceRequest):
    """
    Initiates the hop-by-hop traceroute to the destination IP.
    """
    result = await execute_traceroute(request.target_ip)

    if result.get("error"):
        raise HTTPException(status_code=500, detail=result["error"])

    return {
        "status": "success",
        "target": result["target"],
        "hops": result["hops"]
    }
