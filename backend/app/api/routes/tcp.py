# backend/app/api/routes/tcp.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

class TCPRequest(BaseModel):
    target_ip: str
    port: int = 443

@router.post("/handshake")
async def simulate_tcp_handshake(request: TCPRequest):
    """
    Simulates or tracks the TCP 3-way handshake to the destination port.
    """
    try:
        return {
            "status": "success",
            "target_ip": request.target_ip,
            "port": request.port,
            "handshake_steps": [
                {"step": 1, "flag": "SYN", "direction": "Client -> Server", "desc": "Client asks to synchronize."},
                {"step": 2, "flag": "SYN-ACK", "direction": "Server -> Client", "desc": "Server acknowledges and synchronizes."},
                {"step": 3, "flag": "ACK", "direction": "Client -> Server", "desc": "Client acknowledges. Connection established."}
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))