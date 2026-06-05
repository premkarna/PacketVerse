# backend/app/services/traceroute_service.py
import platform
import asyncio
import re
from typing import List, Dict, Any
from app.core.logger import app_logger
from app.core.config import settings

async def execute_traceroute(target_ip: str) -> Dict[str, Any]:
    """
    Executes a system-level traceroute asynchronously and parses the output.
    Works on both Windows and Linux/Mac.
    """
    os_name = platform.system().lower()
    app_logger.info(f"Starting traceroute to {target_ip} on {os_name}")
    
    # Determine the correct command based on the Operating System
    # -d / -n prevents slow reverse DNS lookups
    if os_name == "windows":
        cmd = ["tracert", "-d", "-h", str(settings.MAX_TRACEROUTE_HOPS), target_ip]
    else:
        cmd = ["traceroute", "-n", "-m", str(settings.MAX_TRACEROUTE_HOPS), target_ip]
        
    try:
        # Run the command asynchronously so the API doesn't freeze
        process = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        
        # Wait for the command to finish within our network timeout limit
        stdout, stderr = await asyncio.wait_for(
            process.communicate(), 
            timeout=settings.NETWORK_TIMEOUT_SECONDS * 2
        )
        
        if process.returncode != 0 and not stdout:
            error_msg = stderr.decode().strip()
            app_logger.error(f"Traceroute failed: {error_msg}")
            return {"target": target_ip, "hops": [], "error": error_msg or f"Traceroute exited with code {process.returncode}"}
            
        raw_output = stdout.decode('utf-8', errors='ignore')
        hops = _parse_traceroute_output(raw_output, os_name)
        
        return {
            "target": target_ip,
            "hops": hops,
            "error": None
        }
        
    except asyncio.TimeoutError:
        app_logger.warning(f"Traceroute timed out for {target_ip}")
        return {"target": target_ip, "hops": [], "error": "Traceroute timed out"}
    except Exception as e:
        app_logger.error(f"Unexpected error in traceroute: {str(e)}")
        return {"target": target_ip, "hops": [], "error": str(e)}

def _parse_traceroute_output(output: str, os_name: str) -> List[Dict[str, str]]:
    """
    Extracts hop numbers, times, and IP addresses from the raw terminal output.
    """
    hops = []
    lines = output.split('\n')
    
    # Regex pattern to find an IP address in the line
    ip_pattern = re.compile(r'\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b')
    
    for line in lines:
        line = line.strip()
        if not line or "*" in line and "Request timed out" not in line:
            continue
            
        ip_match = ip_pattern.search(line)
        if ip_match:
            hop_ip = ip_match.group()
            # Simple extraction for now: we get the IP and the raw line
            hops.append({
                "ip": hop_ip,
                "raw_data": line
            })
            
    return hops