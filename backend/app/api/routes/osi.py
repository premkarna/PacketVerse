# backend/app/api/routes/osi.py
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from app.services.osi_service import generate_osi_breakdown
from app.core.logger import app_logger

router = APIRouter()

class OSIRequest(BaseModel):
    url: str
    dest_ip: str
    method: str = "GET"

@router.post("/breakdown")
async def get_osi_breakdown(request: OSIRequest, client_req: Request):
    """
    Takes a URL and Destination IP, and returns the 7-layer encapsulation data.
    """
    try:
        app_logger.info(f"API generating OSI breakdown for {request.url}")
        
        # Dynamically grab the client's source IP
        source_ip = client_req.client.host if client_req.client else "192.168.1.1"
        
        # Call the formatting service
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
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"OSI Route error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"OSI breakdown failed: {str(e)}")