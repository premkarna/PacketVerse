"""
PacketVerse - Parser Utilities
Parsing functions for URLs, headers, packets, and networking data.
"""
from typing import Optional
from app.utils.validators import parse_url


def extract_domain_from_url(url: str) -> Optional[str]:
    """
    Extract just the domain name from a full URL.
    Example: 'https://www.google.com/search?q=hello' -> 'www.google.com'
    """
    parsed = parse_url(url)
    if parsed:
        return parsed['domain']
    return None


def extract_protocol(url: str) -> str:
    """
    Extract the protocol from a URL.
    Defaults to 'https' if not specified.
    """
    if url.startswith('http://'):
        return 'http'
    elif url.startswith('https://'):
        return 'https'
    elif url.startswith('ftp://'):
        return 'ftp'
    return 'https'


def format_dns_query_time(seconds: float) -> str:
    """Format a DNS query time in milliseconds for display."""
    ms = seconds * 1000
    if ms < 1:
        return f"{ms * 1000:.2f} µs"
    return f"{ms:.2f} ms"


def build_http_request_summary(method: str, path: str, host: str, headers: dict = None) -> dict:
    """
    Build a human-readable HTTP request summary for educational display.
    """
    if headers is None:
        headers = {
            "User-Agent": "PacketVerse/1.0",
            "Accept": "text/html,application/json",
            "Accept-Language": "en-US,en;q=0.5",
        }

    request_line = f"{method} {path} HTTP/1.1"
    header_lines = "\n".join([f"{k}: {v}" for k, v in headers.items()])

    return {
        "request_line": request_line,
        "headers": headers,
        "host": host,
        "raw_request": f"{request_line}\n{header_lines}\nHost: {host}\n\n",
        "method": method,
        "path": path
    }


def parse_raw_packet_hex(hex_data: str) -> dict:
    """
    Parse a hex dump string into structured packet fields for educational display.
    This helps visualize what a raw network packet looks like.
    """
    # Remove spaces and normalize
    hex_str = hex_data.replace(' ', '').replace('\n', '')
    bytes_list = [hex_str[i:i+2] for i in range(0, len(hex_str), 2)]

    return {
        "total_bytes": len(bytes_list),
        "hex_bytes": bytes_list,
        "ascii": ''.join(
            chr(int(b, 16)) if 32 <= int(b, 16) <= 126 else '.'
            for b in bytes_list[:50]  # First 50 bytes max for display
        )
    }


def get_dns_server_type(ip: str) -> str:
    """
    Identify well-known DNS server IPs and return their type/role.
    Used for educational display in the DNS resolution flow.
    """
    # Known root server identifiers
    root_servers = {
        "198.41.0.4": "a.root-servers.net (Verisign)",
        "170.247.170.2": "b.root-servers.net (ISI)",
        "192.33.4.12": "c.root-servers.net (Cogent)",
        "199.7.91.13": "d.root-servers.net (UMD)",
        "192.203.230.10": "e.root-servers.net (NASA)",
        "192.5.5.241": "f.root-servers.net (ISC)",
        "192.112.36.4": "g.root-servers.net (DoD)",
        "198.97.190.53": "h.root-servers.net (Army)",
        "192.36.148.17": "i.root-servers.net (Netnod)",
        "192.58.128.30": "j.root-servers.net (Verisign)",
        "193.0.14.129": "k.root-servers.net (RIPE)",
        "199.7.83.42": "l.root-servers.net (ICANN)",
        "202.12.27.33": "m.root-servers.net (WIDE)",
    }

    if ip in root_servers:
        return f"Root Server - {root_servers[ip]}"

    # Common public DNS servers
    public_dns = {
        "8.8.8.8": "Google Public DNS",
        "8.8.4.4": "Google Public DNS",
        "1.1.1.1": "Cloudflare DNS",
        "1.0.0.1": "Cloudflare DNS",
        "9.9.9.9": "Quad9 DNS",
        "208.67.222.222": "OpenDNS",
        "208.67.220.220": "OpenDNS",
    }

    if ip in public_dns:
        return f"Public Recursive Resolver - {public_dns[ip]}"

    return "Authoritative Nameserver / Other"
