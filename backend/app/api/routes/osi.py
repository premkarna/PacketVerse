# backend/app/api/routes/osi.py
from fastapi import APIRouter, Request
from pydantic import BaseModel
from app.services.osi_service import generate_osi_breakdown
from app.utils.route_helpers import handle_route_errors

router = APIRouter()

class OSIRequest(BaseModel):
    url: str
    dest_ip: str
    method: str = "GET"

@router.post("/breakdown")
@handle_route_errors("OSI breakdown")
async def get_osi_breakdown(request: OSIRequest, client_req: Request):
    """
    Takes a URL and Destination IP, and returns the 7-layer encapsulation data.
    """
    source_ip = client_req.client.host if client_req.client else "192.168.1.1"

    result = generate_osi_breakdown(
        url=request.url,
        source_ip=source_ip,
        dest_ip=request.dest_ip,
        method=request.method
    )

    return {
        "status": "success",
        "data": result
    }
