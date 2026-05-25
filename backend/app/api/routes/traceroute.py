# backend/app/api/routes/traceroute.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.traceroute_service import execute_traceroute
from app.core.logger import app_logger

router = APIRouter()

class TraceRequest(BaseModel):
    target_ip: str

@router.post("/start")
async def start_traceroute(request: TraceRequest):
    """
    Initiates the hop-by-hop traceroute to the destination IP.
    """
    try:
        app_logger.info(f"API received traceroute request for {request.target_ip}")
        
        # Call the asynchronous background service
        result = await execute_traceroute(request.target_ip)
        
        if result.get("error"):
            # If the OS command fails, let the frontend know
            raise HTTPException(status_code=500, detail=result["error"])
            
        return {
            "status": "success",
            "target": result["target"],
            "hops": result["hops"]
        }
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Route exception: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")