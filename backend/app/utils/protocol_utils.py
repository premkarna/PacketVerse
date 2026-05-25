"""
PacketVerse - Protocol Utilities
Constants, port maps, and protocol information for educational display.
"""

# Common ports and their associated services
WELL_KNOWN_PORTS = {
    20: {"name": "FTP Data", "protocol": "TCP", "description": "File Transfer Protocol (data transfer)"},
    21: {"name": "FTP Control", "protocol": "TCP", "description": "File Transfer Protocol (control)"},
    22: {"name": "SSH", "protocol": "TCP", "description": "Secure Shell - encrypted remote login"},
    23: {"name": "Telnet", "protocol": "TCP", "description": "Unencrypted remote terminal access"},
    25: {"name": "SMTP", "protocol": "TCP", "description": "Simple Mail Transfer Protocol - email sending"},
    53: {"name": "DNS", "protocol": "TCP/UDP", "description": "Domain Name System - domain resolution"},
    80: {"name": "HTTP", "protocol": "TCP", "description": "Hypertext Transfer Protocol - web traffic"},
    110: {"name": "POP3", "protocol": "TCP", "description": "Post Office Protocol v3 - email retrieval"},
    143: {"name": "IMAP", "protocol": "TCP", "description": "Internet Message Access Protocol - email"},
    443: {"name": "HTTPS", "protocol": "TCP", "description": "HTTP over TLS/SSL - encrypted web traffic"},
    465: {"name": "SMTPS", "protocol": "TCP", "description": "SMTP over SSL"},
    587: {"name": "SMTP Submission", "protocol": "TCP", "description": "SMTP with STARTTLS"},
    993: {"name": "IMAPS", "protocol": "TCP", "description": "IMAP over SSL"},
    995: {"name": "POP3S", "protocol": "TCP", "description": "POP3 over SSL"},
    3306: {"name": "MySQL", "protocol": "TCP", "description": "MySQL database server"},
    3389: {"name": "RDP", "protocol": "TCP", "description": "Remote Desktop Protocol"},
    5432: {"name": "PostgreSQL", "protocol": "TCP", "description": "PostgreSQL database server"},
    6379: {"name": "Redis", "protocol": "TCP", "description": "Redis key-value store"},
    8080: {"name": "HTTP-Alt", "protocol": "TCP", "description": "Alternative HTTP port (proxies/dev)"},
    8443: {"name": "HTTPS-Alt", "protocol": "TCP", "description": "Alternative HTTPS port"},
    27017: {"name": "MongoDB", "protocol": "TCP", "description": "MongoDB database server"},
}

# DNS record types with explanations
DNS_RECORD_TYPES = {
    "A": {"description": "IPv4 Address Record", "purpose": "Maps a domain to an IPv4 address"},
    "AAAA": {"description": "IPv6 Address Record", "purpose": "Maps a domain to an IPv6 address"},
    "CNAME": {"description": "Canonical Name Record", "purpose": "Alias of one domain to another"},
    "MX": {"description": "Mail Exchange Record", "purpose": "Directs email to mail servers"},
    "NS": {"description": "Nameserver Record", "purpose": "Delegates DNS to authoritative servers"},
    "TXT": {"description": "Text Record", "purpose": "Stores arbitrary text data (SPF, DKIM, etc.)"},
    "SOA": {"description": "Start of Authority", "purpose": "Zone authority and admin contact info"},
    "SRV": {"description": "Service Record", "purpose": "Specifies service locations"},
    "PTR": {"description": "Pointer Record", "purpose": "Reverse DNS lookup (IP to domain)"},
}

# OSI Model layers
OSI_LAYERS = {
    7: {
        "name": "Application",
        "protocols": "HTTP, HTTPS, FTP, SMTP, DNS, DHCP",
        "pdu": "Data",
        "description": "User-facing protocols that applications use to communicate"
    },
    6: {
        "name": "Presentation",
        "protocols": "TLS/SSL, JPEG, GIF, ASCII, EBCDIC",
        "pdu": "Data",
        "description": "Data translation, encryption, and compression"
    },
    5: {
        "name": "Session",
        "protocols": "NetBIOS, RPC, PPTP",
        "pdu": "Data",
        "description": "Manages sessions between applications"
    },
    4: {
        "name": "Transport",
        "protocols": "TCP, UDP, QUIC",
        "pdu": "Segment (TCP) / Datagram (UDP)",
        "description": "End-to-end communication, reliability, flow control"
    },
    3: {
        "name": "Network",
        "protocols": "IP, ICMP, ARP, OSPF, BGP",
        "pdu": "Packet",
        "description": "Logical addressing, routing, path determination"
    },
    2: {
        "name": "Data Link",
        "protocols": "Ethernet, Wi-Fi, PPP, Switch",
        "pdu": "Frame",
        "description": "Framing, MAC addressing, error detection"
    },
    1: {
        "name": "Physical",
        "protocols": "Ethernet (cables), Wi-Fi (radio), Fiber optics",
        "pdu": "Bits",
        "description": "Raw bit stream over physical medium"
    }
}

# TCP/IP Model layers
TCP_IP_LAYERS = {
    4: {
        "name": "Application",
        "protocols": "HTTP, HTTPS, DNS, FTP, SMTP, SSH",
        "pdu": "Data",
        "osi_equivalent": "Layers 5-7 (Session, Presentation, Application)",
        "description": "Application protocols that use network services"
    },
    3: {
        "name": "Transport",
        "protocols": "TCP, UDP",
        "pdu": "Segment / Datagram",
        "osi_equivalent": "Layer 4 (Transport)",
        "description": "End-to-end data delivery and reliability"
    },
    2: {
        "name": "Internet",
        "protocols": "IP, ICMP, ARP",
        "pdu": "Packet",
        "osi_equivalent": "Layer 3 (Network)",
        "description": "Logical addressing, routing, packet forwarding"
    },
    1: {
        "name": "Network Access",
        "protocols": "Ethernet, Wi-Fi, ARP",
        "pdu": "Frame",
        "osi_equivalent": "Layers 1-2 (Physical, Data Link)",
        "description": "Physical transmission and local network access"
    }
}

# HTTP Status Codes grouped by category
HTTP_STATUS_CODES = {
    "1xx": {"name": "Informational", "description": "Request received, continuing process"},
    "100": {"name": "Continue", "description": "Server has received request headers, client should continue"},
    "101": {"name": "Switching Protocols", "description": "Server switching protocols as requested"},

    "2xx": {"name": "Success", "description": "Request successfully received and processed"},
    "200": {"name": "OK", "description": "Standard success response"},
    "201": {"name": "Created", "description": "Resource created successfully"},
    "204": {"name": "No Content", "description": "Request succeeded but no content returned"},

    "3xx": {"name": "Redirection", "description": "Further action needed to complete request"},
    "301": {"name": "Moved Permanently", "description": "Resource moved to new URL permanently"},
    "302": {"name": "Found", "description": "Resource temporarily at different URL"},
    "304": {"name": "Not Modified", "description": "Cached version is still valid"},

    "4xx": {"name": "Client Error", "description": "Request contains bad syntax or cannot be fulfilled"},
    "400": {"name": "Bad Request", "description": "Server cannot process malformed request"},
    "401": {"name": "Unauthorized", "description": "Authentication required"},
    "403": {"name": "Forbidden", "description": "Server refuses to authorize request"},
    "404": {"name": "Not Found", "description": "Resource does not exist"},
    "429": {"name": "Too Many Requests", "description": "Rate limit exceeded"},

    "5xx": {"name": "Server Error", "description": "Server failed to fulfill valid request"},
    "500": {"name": "Internal Server Error", "description": "Generic server error"},
    "502": {"name": "Bad Gateway", "description": "Invalid response from upstream server"},
    "503": {"name": "Service Unavailable", "description": "Server temporarily overloaded or down"},
}


def get_port_info(port: int) -> dict:
    """
    Get information about a port number.
    Returns port details or a generic description for unknown ports.
    """
    if port in WELL_KNOWN_PORTS:
        info = WELL_KNOWN_PORTS[port]
        return {
            "port": port,
            "service": info["name"],
            "protocol": info["protocol"],
            "description": info["description"],
            "category": "Well-Known"
        }
    elif port < 1024:
        return {
            "port": port,
            "service": "System/Reserved",
            "protocol": "TCP/UDP",
            "description": "Reserved system port (0-1023)",
            "category": "System"
        }
    elif port < 49152:
        return {
            "port": port,
            "service": "User/Registered",
            "protocol": "TCP/UDP",
            "description": "Registered port for user applications",
            "category": "Registered"
        }
    else:
        return {
            "port": port,
            "service": "Dynamic/Private",
            "protocol": "TCP/UDP",
            "description": "Dynamic/private port range",
            "category": "Dynamic"
        }


def get_dns_record_type_info(record_type: str) -> dict:
    """Get educational information about a DNS record type."""
    rt = record_type.upper()
    if rt in DNS_RECORD_TYPES:
        return {
            "type": rt,
            **DNS_RECORD_TYPES[rt]
        }
    return {
        "type": rt,
        "description": "Unknown record type",
        "purpose": "No information available"
    }


def get_http_status_info(status_code: int) -> dict:
    """Get educational information about an HTTP status code."""
    code_str = str(status_code)
    if code_str in HTTP_STATUS_CODES:
        return {
            "code": status_code,
            "name": HTTP_STATUS_CODES[code_str]["name"],
            "description": HTTP_STATUS_CODES[code_str]["description"]
        }
    # Return category-level info
    category = code_str[0] + "xx"
    if category in HTTP_STATUS_CODES:
        return {
            "code": status_code,
            "name": HTTP_STATUS_CODES[category]["name"],
            "description": HTTP_STATUS_CODES[category]["description"]
        }
    return {
        "code": status_code,
        "name": "Unknown",
        "description": "Unrecognized HTTP status code"
    }
