"""
PacketVerse - Packet Journey Service
Generates comprehensive educational packet journey data simulating the full path
from browser to destination server and back, including firewall inspection,
NAT translation, router forwarding, and CDN/edge routing.
"""
from typing import Dict, Any, List
from app.utils.validators import parse_url
from app.core.logger import app_logger


def generate_packet_journey(url: str, dest_ip: str, source_ip: str = "192.168.1.100") -> Dict[str, Any]:
    """
    Generate a complete educational packet journey simulation.

    Walks through every step from URL entry to response delivery:
    - Browser processing
    - DNS resolution (high-level)
    - TCP connection establishment
    - TLS handshake
    - Packet encapsulation
    - Local network delivery (switch, default gateway)
    - Firewall egress inspection
    - NAT translation
    - Router forwarding (multiple hops)
    - ISP backbone routing
    - Firewall ingress inspection (server side)
    - Reverse proxy/CDN
    - Destination server processing
    - Response return path (CDN → backbone → hops → NAT reverse → firewall → browser)
    """
    try:
        parsed = parse_url(url)
        domain = parsed["domain"] if parsed else url
        protocol = parsed["protocol"] if parsed else "https"
        port = parsed["port"] if parsed else (443 if protocol == "https" else 80)
        is_secure = protocol == "https"

        journey_steps = _build_journey_steps(domain, dest_ip, source_ip, port, is_secure)

        firewall_rules_egress = _build_firewall_rules_egress(dest_ip, port)
        firewall_rules_ingress = _build_firewall_rules_ingress(source_ip, port)
        nat_translation = _build_nat_translation(source_ip, dest_ip, port)

        return {
            "url": url,
            "domain": domain,
            "dest_ip": dest_ip,
            "source_ip": source_ip,
            "protocol": protocol.upper(),
            "port": port,
            "is_secure": is_secure,
            "total_hops": len(journey_steps),
            "journey_steps": journey_steps,
            "firewall_rules_egress": firewall_rules_egress,
            "firewall_rules_ingress": firewall_rules_ingress,
            "nat_translation": nat_translation,
            "ttl_explanation": (
                "Time To Live (TTL) is a counter in the IP packet header that prevents packets "
                "from looping forever. Each router decrements the TTL by 1. When TTL reaches 0, "
                "the router discards the packet and sends an ICMP Time Exceeded message back to "
                "the sender. Initial TTL is typically 64, 128, or 255 depending on the OS."
            ),
            "mtu_explanation": (
                "Maximum Transmission Unit (MTU) is the largest packet size allowed on a network "
                "link. Standard Ethernet MTU is 1500 bytes. If an IP packet exceeds the MTU of "
                "a link, it must be fragmented into smaller packets. Fragmentation slows down "
                "transmission and is avoided by using Path MTU Discovery."
            ),
            "journey_summary": (
                f"Request to {domain} travels through {len(journey_steps)} stages: "
                f"from your browser → local network → firewall → NAT → {len(_get_router_hops(domain))} router hops "
                f"→ ISP backbone → destination firewall → server processing → and back."
            )
        }

    except Exception as e:
        app_logger.error(f"Packet journey service error: {str(e)}")
        raise


def _build_journey_steps(domain: str, dest_ip: str, source_ip: str, port: int, is_secure: bool) -> List[Dict[str, Any]]:
    """Build the ordered list of journey steps."""
    steps = []

    steps.append({
        "hop": 1,
        "name": "URL Parsing",
        "icon": "🔍",
        "description": f"Browser parses the URL `https://{domain}` and extracts: protocol (HTTPS), domain ({domain}), port ({port}), path (/)",
        "detail": (
            "The URL is broken down into components. The browser identifies this as an HTTPS request "
            f"on port {port}. If no path is specified, '/' is assumed."
        ),
        "type": "browser"
    })

    steps.append({
        "hop": 2,
        "name": "DNS Resolution",
        "icon": "🌐",
        "description": f"Browser performs DNS resolution for {domain} → {dest_ip}",
        "detail": (
            "The browser checks its local DNS cache first. If not found, it queries the OS resolver, "
            "which queries the configured DNS server (usually your ISP or 8.8.8.8). "
            "The DNS server recursively resolves the domain through root → TLD → authoritative servers "
            f"and returns the IP: {dest_ip}."
        ),
        "type": "dns"
    })

    steps.append({
        "hop": 3,
        "name": "TCP Socket Creation",
        "icon": "🔌",
        "description": f"Browser creates a TCP socket to {dest_ip}:{port}",
        "detail": (
            "The operating system creates a TCP socket identified by a 5-tuple: "
            f"(protocol=TCP, source_ip={source_ip}, source_port=random ephemeral, "
            f"dest_ip={dest_ip}, dest_port={port})."
        ),
        "type": "tcp"
    })

    steps.append({
        "hop": 4,
        "name": "TCP 3-Way Handshake",
        "icon": "🤝",
        "description": f"TCP connection established: SYN → SYN-ACK → ACK with {dest_ip}:{port}",
        "detail": (
            "The TCP three-way handshake establishes a reliable connection: "
            "(1) Client sends SYN with initial sequence number. "
            "(2) Server replies with SYN-ACK, acknowledging client's sequence number. "
            "(3) Client sends ACK. Connection is now ESTABLISHED."
        ),
        "type": "tcp"
    })

    if is_secure:
        steps.append({
            "hop": 5,
            "name": "TLS Handshake",
            "icon": "🔒",
            "description": f"TLS 1.3 handshake establishes encrypted session with {domain}",
            "detail": (
                "ClientHello → ServerHello + Certificate → Key Exchange → Finished. "
                "After this 1-RTT handshake (TLS 1.3), all data is encrypted with symmetric session keys."
            ),
            "type": "tls"
        })

    steps.append({
        "hop": 6 if not is_secure else 7,
        "name": "HTTP Request Construction",
        "icon": "📝",
        "description": f"Browser constructs HTTP{'S' if is_secure else ''} GET request",
        "detail": (
            f"GET / HTTP/1.1\\r\\nHost: {domain}\\r\\nUser-Agent: Mozilla/5.0...\\r\\n\\r\\n. "
            f"{'The request is encrypted by TLS before transmission.' if is_secure else 'The request is sent in plain text.'}"
        ),
        "type": "browser"
    })

    step_num = 7 if not is_secure else 8
    steps.append({
        "hop": step_num,
        "name": "Packet Encapsulation (OSI L7→L1)",
        "icon": "📦",
        "description": "Data is encapsulated through all OSI layers: Data → Segment → Packet → Frame → Bits",
        "detail": (
            "The HTTP data is wrapped in: TLS record (if HTTPS) → TCP segment (port headers + flags) "
            "→ IP packet (source/dest IP + TTL) → Ethernet frame (MAC addresses + FCS). "
            "Each layer adds its own header — this is the encapsulation process."
        ),
        "type": "networking"
    })

    step_num += 1
    steps.append({
        "hop": step_num,
        "name": "Local Network (Switch)",
        "icon": "🔀",
        "description": f"Frame arrives at local switch. Switch forwards based on destination MAC address.",
        "detail": (
            "The Ethernet frame contains the source MAC (your device) and destination MAC "
            "(your default gateway router). The switch reads the destination MAC, looks it up "
            "in its MAC address table, and forwards the frame out the appropriate port."
        ),
        "type": "router"
    })

    step_num += 1
    steps.append({
        "hop": step_num,
        "name": "Firewall Inspection (Egress)",
        "icon": "🛡️",
        "description": "Outbound packet is inspected by the firewall. Stateful inspection checks connection state.",
        "detail": (
            "The firewall examines: source/dest IP addresses, source/dest ports, protocol, and "
            "TCP flags. It checks against its ruleset (allow/deny). "
            "Since this is an outbound HTTP{'S' if is_secure else ''} request to a standard port, "
            "it's typically ALLOWED. The firewall records the connection in its state table."
        ),
        "type": "fw"
    })

    step_num += 1
    steps.append({
        "hop": step_num,
        "name": "NAT Translation (Source NAT)",
        "icon": "🔄",
        "description": f"Private IP {source_ip}:54321 → Public IP [ISP-assigned]:{54321 + step_num}",
        "detail": (
            "Your router's NAT translates the private source IP to its public IP address "
            "(assigned by your ISP). This allows multiple devices on your local network to share "
            "a single public IP. The NAT maintains a translation table so it can route responses back."
        ),
        "type": "nat"
    })

    # Router hops
    router_hops = _get_router_hops(domain)
    for router in router_hops:
        step_num += 1
        steps.append({
            "hop": step_num,
            "name": f"Router Hop: {router['name']}",
            "icon": router['icon'],
            "description": router['description'],
            "detail": router['detail'],
            "type": "router"
        })

    step_num += 1
    steps.append({
        "hop": step_num,
        "name": "ISP Backbone / Transit",
        "icon": "🌍",
        "description": "Packet travels through ISP backbone network and inter-ISP peering points.",
        "detail": (
            "The packet enters the ISP's core network, traveling through high-capacity fiber optic "
            "backbone links. At internet exchange points (IXPs), the packet may cross between "
            "different ISPs' networks through peering agreements. BGP (Border Gateway Protocol) "
            "determines the best path at each autonomous system (AS) boundary."
        ),
        "type": "backbone"
    })

    step_num += 1
    steps.append({
        "hop": step_num,
        "name": "CDN / Edge Router (Destination Side)",
        "icon": "⚡",
        "description": f"Packet arrives at {domain}'s CDN edge server (if applicable)",
        "detail": (
            "Large websites like Google, Cloudflare, and Netflix use CDNs (Content Delivery Networks) "
            "that cache content at edge locations close to users. The packet is routed to the nearest "
            "edge server rather than traveling to the origin server, reducing latency significantly."
        ),
        "type": "cdn"
    })

    step_num += 1
    steps.append({
        "hop": step_num,
        "name": "Firewall Inspection (Ingress)",
        "icon": "🛡️",
        "description": f"Packet reaches {domain}'s inbound firewall for security inspection",
        "detail": (
            "The destination-side firewall inspects the incoming packet. It checks: "
            "is this a valid response to an existing connection? Does the packet match allowed "
            "service rules? For HTTPS, only TCP port 443 is typically allowed. "
            "Deep Packet Inspection (DPI) may analyze the TLS handshake."
        ),
        "type": "fw"
    })

    step_num += 1
    steps.append({
        "hop": step_num,
        "name": "NAT Translation (Destination NAT / Reverse Proxy)",
        "icon": "🔄",
        "description": f"Public IP → Internal server IP (load balancer or reverse proxy)",
        "detail": (
            "The destination's load balancer or reverse proxy performs DNAT (Destination NAT), "
            f"translating the public IP to the internal server's private IP. "
            "For HTTPS, TLS termination typically happens at the load balancer, which then "
            "forwards decrypted traffic to backend servers over the internal network."
        ),
        "type": "nat"
    })

    step_num += 1
    steps.append({
        "hop": step_num,
        "name": f"Web Server Processing ({domain})",
        "icon": "🖥️",
        "description": f"Web server receives the request and processes it",
        "detail": (
            "The web server (e.g., Nginx, Apache) receives the HTTP/HTTPS request. "
            "It parses the request line (GET /), headers, and body. The server determines "
            "how to respond — serve a static file, forward to an application server, or return an error."
        ),
        "type": "server"
    })

    step_num += 1
    steps.append({
        "hop": step_num,
        "name": "Response: Application Logic",
        "icon": "⚙️",
        "description": f"Application server generates the response (HTML, JSON, or cached content)",
        "detail": (
            "The application (e.g., a Python/Node.js backend) processes the request, generates "
            "the response content, and returns it to the web server. "
            "Common responses: 200 OK (success), 301/302 (redirect), 404 (not found), 500 (error)."
        ),
        "type": "server"
    })

    step_num += 1
    steps.append({
        "hop": step_num,
        "name": "Response: Encapsulation & Return Journey",
        "icon": "📤",
        "description": "Response data is encapsulated and sent back through the same path in reverse",
        "detail": (
            "The server's response goes through encapsulation (data → segment → packet → frame). "
            f"The source/dest IPs are reversed (now {dest_ip} → {source_ip}). "
            "The return packet traverses the same routers, firewalls, and NAT gateways in reverse. "
            "NAT reverse translation maps the public IP back to your private IP."
        ),
        "type": "networking"
    })

    step_num += 1
    steps.append({
        "hop": step_num,
        "name": "Response: Arrival & Decapsulation",
        "icon": "📥",
        "description": "Response arrives at your browser. Decapsulation reverses the OSI layers.",
        "detail": (
            "The response packet arrives at your device. Decapsulation happens in reverse order: "
            "Ethernet frame → IP packet → TCP segment → TLS decrypted → HTTP response. "
            "Your browser then renders the HTML, executes JavaScript, loads images, and displays the page."
        ),
        "type": "browser"
    })

    return steps


def _get_router_hops(domain: str) -> List[Dict[str, Any]]:
    """Generate simulated router hops based on the domain."""
    # Simulate different router paths for different domains
    if "google" in domain.lower() or "youtube" in domain.lower():
        hops = [
            {
                "name": "Home Router (Default Gateway)",
                "icon": "📡",
                "description": "Packet leaves your home network via the default gateway (192.168.1.1)",
                "detail": "The default gateway routes packets from your local network to the internet. TTL decremented from 128 to 127."
            },
            {
                "name": "ISP Access Node (CMTS/DSLAM)",
                "icon": "📶",
                "description": "Packet reaches your ISP's access node (regional aggregation point)",
                "detail": "Your ISP aggregates traffic from many subscribers. Packet enters the ISP's network. TTL: 126."
            },
            {
                "name": "ISP Regional Router",
                "icon": "🏢",
                "description": "Regional router forwards packet toward the ISP's core network",
                "detail": "The router performs a longest-prefix-match lookup in its routing table to determine the next hop. TTL: 125."
            },
            {
                "name": "ISP Core Router",
                "icon": "🏛️",
                "description": "Core router sends packet toward internet backbone via BGP routing",
                "detail": "BGP-4 determines the best AS path to reach Google's AS (AS15169). Packet crosses to a transit provider. TTL: 124."
            },
            {
                "name": "Internet Exchange Point (IXP)",
                "icon": "🔗",
                "description": "Packet crosses between ISPs at an Internet Exchange Point",
                "detail": "Major IXPs like AMS-IX, DE-CIX, or Equinix exchange traffic between different networks. Peering agreements allow free traffic exchange. TTL: 123."
            },
            {
                "name": "Google Edge Router",
                "icon": "🔵",
                "description": "Packet enters Google's network at an edge point of presence",
                "detail": "Google's extensive global network (B4) routes traffic internally. The packet is now in Google's private backbone. TTL: 122."
            },
            {
                "name": "Google Frontend (GFE) Server",
                "icon": "⚡",
                "description": "Request arrives at Google Front End server (closest edge)",
                "detail": "GFE terminates TLS, performs load balancing, and routes to the appropriate backend service (e.g., Search, YouTube). TTL: 121."
            }
        ]
    elif "cloudflare" in domain.lower() or "1.1.1.1" in domain:
        hops = [
            {"name": "Home Router (Default Gateway)", "icon": "📡", "description": "Packet leaves your home network via default gateway", "detail": "TTL decremented from 128 to 127."},
            {"name": "ISP Access Node", "icon": "📶", "description": "Packet reaches ISP access aggregation point", "detail": "TTL: 126."},
            {"name": "ISP Regional Router", "icon": "🏢", "description": "Forwarded based on BGP routes", "detail": "TTL: 125."},
            {"name": "Cloudflare Edge (nearest PoP)", "icon": "☁️", "description": "Packet reaches the nearest Cloudflare Point of Presence", "detail": "Cloudflare has 330+ data centers worldwide. TLS is terminated at the edge. TTL: 124."}
        ]
    else:
        hops = [
            {"name": "Home Router (Default Gateway)", "icon": "📡", "description": "Packet leaves your home network via default gateway", "detail": "TTL decremented from 128 to 127."},
            {"name": "ISP Access Node", "icon": "📶", "description": "Packet reaches ISP access aggregation point", "detail": "TTL: 126."},
            {"name": "ISP Regional Router", "icon": "🏢", "description": "Forwarded based on routing table", "detail": "TTL: 125."},
            {"name": "ISP Core / Transit Router", "icon": "🏛️", "description": "Crosses ISP backbone", "detail": "TTL: 124."},
            {"name": "Internet Exchange / Peering Point", "icon": "🔗", "description": "Crosses to destination's network", "detail": "TTL: 123."},
            {"name": "Destination Edge Router", "icon": "🖥️", "description": f"Enters {domain}'s network", "detail": "TTL: 122."}
        ]

    return hops


def _build_firewall_rules_egress(dest_ip: str, port: int) -> List[Dict[str, Any]]:
    """Build educational egress (outbound) firewall rules."""
    rules = [
        {
            "rule_number": 1,
            "description": "Allow established/related connections back in (stateful)",
            "action": "ALLOW",
            "source": "*",
            "destination": "*",
            "port": "*",
            "protocol": "*",
            "reason": "Stateful firewall tracks connections. Return traffic for outbound connections is automatically allowed."
        },
        {
            "rule_number": 2,
            "description": f"Allow outbound HTTPS to {dest_ip}",
            "action": "ALLOW",
            "source": "192.168.1.0/24 (Local Network)",
            "destination": dest_ip,
            "port": "443",
            "protocol": "TCP",
            "reason": "Standard HTTPS web browsing is permitted. TLS encryption protects the data in transit."
        },
        {
            "rule_number": 3,
            "description": f"Allow outbound HTTP to {dest_ip}",
            "action": "ALLOW",
            "source": "192.168.1.0/24",
            "destination": dest_ip,
            "port": "80",
            "protocol": "TCP",
            "reason": "Standard HTTP is permitted (though HTTPS is preferred for security)."
        },
        {
            "rule_number": 4,
            "description": "Allow outbound DNS queries",
            "action": "ALLOW",
            "source": "192.168.1.0/24",
            "destination": "8.8.8.8, 1.1.1.1 (DNS Servers)",
            "port": "53",
            "protocol": "TCP/UDP",
            "reason": "DNS resolution is required for domain name lookups. Both TCP and UDP port 53 are allowed."
        },
        {
            "rule_number": 5,
            "description": "Deny all other outbound traffic (default deny)",
            "action": "DENY",
            "source": "*",
            "destination": "*",
            "port": "*",
            "protocol": "*",
            "reason": "Default-deny policy ensures only explicitly permitted traffic can leave the network. Blocks unauthorized outbound connections (e.g., malware C2)."
        }
    ]
    return rules


def _build_firewall_rules_ingress(source_ip: str, port: int) -> List[Dict[str, Any]]:
    """Build educational ingress (inbound) firewall rules."""
    port_desc = "HTTPS (443)" if port == 443 else "HTTP (80)"
    rules = [
        {
            "rule_number": 1,
            "description": "Drop invalid packets (no TCP flags, illegal combinations)",
            "action": "DENY",
            "source": "*",
            "destination": "*",
            "port": "*",
            "protocol": "TCP",
            "reason": "Packets with invalid TCP flag combinations (e.g., SYN+FIN) are dropped. These are often used for stealth scanning or attacks."
        },
        {
            "rule_number": 2,
            "description": "Allow new connections on web ports with stateful inspection",
            "action": "ALLOW",
            "source": source_ip,
            "destination": f"Web Server (internal)",
            "port": str(port),
            "protocol": "TCP",
            "reason": f"New {port_desc} connections from the internet are permitted. Stateful inspection validates the TCP handshake."
        },
        {
            "rule_number": 3,
            "description": "Deep Packet Inspection (DPI) for HTTPS",
            "action": "INSPECT",
            "source": "*",
            "destination": "Web Server",
            "port": "443",
            "protocol": "TCP",
            "reason": "DPI inspects the TLS handshake (SNI field) to determine the destination domain without decrypting the traffic. Malicious certificates or known-bad SNIs can be blocked."
        },
        {
            "rule_number": 4,
            "description": "Rate limiting / DoS protection",
            "action": "THROTTLE",
            "source": source_ip,
            "destination": "Web Server",
            "port": str(port),
            "protocol": "TCP",
            "reason": "Rate limiting prevents a single IP from overwhelming the server. Excessive connection attempts trigger temporary blocking (tarpitting)."
        },
        {
            "rule_number": 5,
            "description": "Block all other inbound traffic (default deny)",
            "action": "DENY",
            "source": "*",
            "destination": "*",
            "port": "*",
            "protocol": "*",
            "reason": "Default-deny: only explicitly opened ports (80/443) accept inbound connections. SSH (22), database ports (3306, 5432), and all other services are hidden from the internet."
        },
        {
            "rule_number": 6,
            "description": "ACL: Block known malicious IP ranges",
            "action": "DENY",
            "source": "Threat Intelligence Feeds (IP blacklists)",
            "destination": "*",
            "port": "*",
            "protocol": "*",
            "reason": "IP blacklists from threat intelligence feeds are used to block traffic from known malicious sources, botnets, and scanning infrastructure."
        }
    ]
    return rules


def _build_nat_translation(source_ip: str, dest_ip: str, port: int) -> Dict[str, Any]:
    """Build educational NAT translation details."""
    return {
        "type": "Source NAT (Masquerade)",
        "original_source": f"{source_ip}:54321 (private, your device)",
        "translated_source": "203.0.113.1:54321 (public, ISP-assigned)",
        "original_destination": f"{dest_ip}:{port} (destination server)",
        "translated_destination": f"{dest_ip}:{port} (unchanged by SNAT)",
        "description": (
            "Source NAT (SNAT) replaces the private source IP with the router's public IP. "
            "This allows hundreds of devices on a private network to share a single public IP address. "
            "The NAT gateway maintains a translation table mapping (private_ip:private_port) → (public_ip:public_port). "
            "When the response comes back, NAT reverses the translation and delivers it to the correct device."
        ),
        "nat_table": [
            {
                "original": f"{source_ip}:54321",
                "translated": "203.0.113.1:54321",
                "destination": f"{dest_ip}:{port}",
                "status": "ACTIVE"
            }
        ]
    }
