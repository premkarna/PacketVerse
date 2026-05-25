# backend/app/api/routes/packets.py
from fastapi import APIRouter, HTTPException

router = APIRouter()

@router.get("/sample/{protocol}")
async def get_raw_packet_sample(protocol: str):
    """
    Returns a sample raw packet structure for specific protocols (TCP, UDP, ICMP).
    """
    protocol = protocol.upper()
    valid_protocols = ["TCP", "UDP", "ICMP"]
    
    if protocol not in valid_protocols:
        raise HTTPException(status_code=400, detail="Unsupported protocol requested.")
        
    try:
        # Mocking a raw ICMP (Ping/Traceroute) packet structure
        packet_data = {
            "protocol": protocol,
            "header_length": "20 bytes (IP) + 8 bytes (ICMP)",
            "ttl": 64,
            "payload_preview": "0x08 0x00 0x4d 0x5a 0x00 0x01..."
        }
        
        return {
            "status": "success",
            "packet_details": packet_data
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))