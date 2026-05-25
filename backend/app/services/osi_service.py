"""
PacketVerse - OSI Model & TCP/IP Model Service
Generates comprehensive educational data for OSI 7-layer and TCP/IP 4-layer visualizations.
Covers encapsulation, decapsulation, and protocol explanations.
"""
from typing import Dict, Any
from app.utils.protocol_utils import OSI_LAYERS, TCP_IP_LAYERS
from app.utils.validators import parse_url
from app.core.logger import app_logger


OSI_LAYER_DETAILS = {
    7: {
        "layer": 7,
        "name": "Application Layer",
        "protocol": "HTTP / HTTPS",
        "pdu": "Data",
        "description": (
            "The closest layer to the end user. Application-layer protocols (HTTP, HTTPS, FTP, DNS, SMTP) "
            "define how applications communicate over the network. When you visit a website, your browser "
            "formats an HTTP request with method, path, headers, and body — this is raw application data."
        ),
        "encapsulation_detail": (
            "Application data is formatted according to the protocol (e.g., HTTP GET request). "
            "No transport headers added yet — this is the raw payload."
        ),
        "key_headers": [
            "HTTP Method (GET/POST/PUT/DELETE)",
            "URI Path (/index.html, /api/data)",
            "HTTP Headers (Host, User-Agent, Content-Type)",
            "HTTP Body / Payload"
        ],
        "devices": ["Browser", "Web Server", "DNS Resolver", "Email Client"]
    },
    6: {
        "layer": 6,
        "name": "Presentation Layer",
        "protocol": "TLS / SSL",
        "pdu": "Data",
        "description": (
            "The presentation layer translates data between the application and network formats. "
            "It handles encryption (TLS/SSL), compression, and data encoding (ASCII, UTF-8, JPEG). "
            "For HTTPS traffic, this layer encrypts the application data before transmission."
        ),
        "encapsulation_detail": (
            "Application data is encrypted using TLS/SSL. A TLS record header is prepended, "
            "including content type, protocol version, and fragment length."
        ),
        "key_headers": [
            "Content Type (application_data, handshake, alert)",
            "Protocol Version (TLS 1.2, TLS 1.3)",
            "Fragment Length",
            "Encrypted Payload"
        ],
        "devices": ["Browser (TLS Stack)", "Web Server (TLS Terminator)", "Reverse Proxy"]
    },
    5: {
        "layer": 5,
        "name": "Session Layer",
        "protocol": "TLS Session / NetBIOS",
        "pdu": "Data",
        "description": (
            "The session layer manages communication sessions between applications. It establishes, "
            "maintains, and terminates connections. In HTTPS, TLS session management occurs here — "
            "session IDs, session tickets, and renegotiation are session-layer concepts."
        ),
        "encapsulation_detail": (
            "Session metadata (session ID, tokens, cookies) may be added. "
            "For TLS, a session ID or session ticket is established during the handshake."
        ),
        "key_headers": [
            "Session ID",
            "Session Ticket (TLS)",
            "Authentication Tokens",
            "Session State (established, terminated)"
        ],
        "devices": ["Browser", "Web Server", "Load Balancer (session persistence)"]
    },
    4: {
        "layer": 4,
        "name": "Transport Layer",
        "protocol": "TCP / UDP",
        "pdu": "Segment (TCP) / Datagram (UDP)",
        "description": (
            "The transport layer provides end-to-end communication between applications. "
            "TCP adds reliability with sequence numbers, acknowledgments, retransmission, and flow control. "
            "UDP provides faster but unreliable datagram delivery. "
            "Port numbers identify which application on each host should receive the data."
        ),
        "encapsulation_detail": (
            "A TCP or UDP header is prepended to the data. TCP adds source/destination ports, "
            "sequence numbers, acknowledgment numbers, flags (SYN, ACK, FIN), window size, and checksum. "
            "The data unit is now called a Segment (TCP) or Datagram (UDP)."
        ),
        "key_headers": [
            "Source Port (e.g., 54321 — ephemeral)",
            "Destination Port (80 for HTTP, 443 for HTTPS)",
            "Sequence Number (TCP byte stream position)",
            "Acknowledgment Number",
            "TCP Flags (SYN, ACK, FIN, RST, PSH, URG)",
            "Window Size (flow control)",
            "Checksum (error detection)",
            "Urgent Pointer (if URG flag set)"
        ],
        "devices": ["Firewall (stateful inspection)", "Load Balancer (L4)", "NAT Gateway"]
    },
    3: {
        "layer": 3,
        "name": "Network Layer",
        "protocol": "IPv4 / IPv6",
        "pdu": "Packet",
        "description": (
            "The network layer handles logical addressing and routing. It determines the best path "
            "for data to travel from source to destination across interconnected networks. "
            "IP packets contain source and destination IP addresses, TTL (Time To Live), "
            "and protocol identification. Routers operate at this layer."
        ),
        "encapsulation_detail": (
            "An IP header is prepended to the TCP segment. The IP header adds source/destination IP "
            "addresses, TTL (prevents infinite loops), protocol field (TCP=6, UDP=17), "
            "header checksum, and fragmentation offsets. The data unit is now called a Packet."
        ),
        "key_headers": [
            "Source IP Address",
            "Destination IP Address",
            "Version (IPv4 or IPv6)",
            "TTL (Time To Live, decremented each hop)",
            "Protocol (TCP=6, UDP=17, ICMP=1)",
            "Header Checksum",
            "Identification & Flags (fragmentation)",
            "DSCP / ECN (QoS marking)"
        ],
        "devices": ["Router", "Firewall (L3 ACL)", "ISP Gateway", "Core/Edge Router"]
    },
    2: {
        "layer": 2,
        "name": "Data Link Layer",
        "protocol": "Ethernet / Wi-Fi (802.11)",
        "pdu": "Frame",
        "description": (
            "The data link layer provides node-to-node data transfer between directly connected devices. "
            "It uses MAC addresses to identify devices on the same local network. "
            "Ethernet frames include source/destination MAC addresses, EtherType (identifying L3 protocol), "
            "and a Frame Check Sequence (FCS) for error detection. Switches operate at this layer."
        ),
        "encapsulation_detail": (
            "An Ethernet (or Wi-Fi) header and trailer are added. The header has source/destination MAC "
            "addresses and EtherType. The trailer has an FCS/CRC for error detection. "
            "The data unit is now called a Frame. ARP resolves IP→MAC at this layer."
        ),
        "key_headers": [
            "Destination MAC Address (next-hop router/device)",
            "Source MAC Address (local interface)",
            "EtherType (IPv4=0x0800, ARP=0x0806, IPv6=0x86DD)",
            "VLAN Tag (802.1Q if applicable)",
            "FCS / CRC (Frame Check Sequence — trailer)"
        ],
        "devices": ["Switch", "Network Interface Card (NIC)", "Bridge", "Access Point"]
    },
    1: {
        "layer": 1,
        "name": "Physical Layer",
        "protocol": "Ethernet (cabling) / Wi-Fi (RF)",
        "pdu": "Bits",
        "description": (
            "The physical layer transmits raw bits over a physical medium. This can be electrical "
            "signals in copper cables (Ethernet), light pulses in fiber optics, or radio waves (Wi-Fi). "
            "It defines voltage levels, timing, pin layouts, cable specifications, and modulation. "
            "Hubs, repeaters, and modems operate at this layer."
        ),
        "encapsulation_detail": (
            "The entire frame is converted into a stream of bits (0s and 1s) and transmitted "
            "over the physical medium. Encoding schemes like Manchester, NRZ, or 4B/5B are used. "
            "Synchronization preambles may be added for clock recovery."
        ),
        "key_headers": [
            "Preamble (synchronization bits)",
            "Start Frame Delimiter (SFD)",
            "Raw Bits (encoded signal)",
            "Interpacket Gap (timing between frames)"
        ],
        "devices": ["Hub", "Repeater", "Cable (Cat5e, Cat6, Fiber)", "Access Point (radio)"]
    }
}


ENCAPSULATION_STEPS = [
    {"step": 1, "layer_name": "Application Layer (L7)", "pdu": "Data", "data_added": "HTTP request/response (method, headers, body)", "visual_representation": "[ HTTP GET /index.html HTTP/1.1 ]"},
    {"step": 2, "layer_name": "Presentation Layer (L6)", "pdu": "Data (encrypted)", "data_added": "TLS encryption + TLS record header", "visual_representation": "[ TLS | Encrypted HTTP data ]"},
    {"step": 3, "layer_name": "Session Layer (L5)", "pdu": "Data", "data_added": "Session management metadata", "visual_representation": "[ Session | TLS | Encrypted HTTP data ]"},
    {"step": 4, "layer_name": "Transport Layer (L4)", "pdu": "Segment", "data_added": "TCP header (ports, seq#, flags, checksum)", "visual_representation": "[ TCP | SrcPort:54321 | DstPort:443 | Session | TLS | HTTP data ]"},
    {"step": 5, "layer_name": "Network Layer (L3)", "pdu": "Packet", "data_added": "IP header (src/dst IP, TTL, protocol)", "visual_representation": "[ IP | Src:192.168.1.100 | Dst:142.250.80.78 | TCP | ... ]"},
    {"step": 6, "layer_name": "Data Link Layer (L2)", "pdu": "Frame", "data_added": "Ethernet header (MACs, EtherType) + FCS trailer", "visual_representation": "[ Eth | MACs | IP | TCP | ... | FCS ]"},
    {"step": 7, "layer_name": "Physical Layer (L1)", "pdu": "Bits", "data_added": "Preamble + raw bit encoding", "visual_representation": "[ 10110010 01101001 ... (raw bits) ]"}
]

DECAPSULATION_STEPS = [
    {"step": 1, "layer_name": "Physical Layer (L1)", "pdu": "Bits to Frame", "data_added": "Signal decoding, bit synchronization", "visual_representation": "[ raw bits decoded from signal ]"},
    {"step": 2, "layer_name": "Data Link Layer (L2)", "pdu": "Frame to Packet", "data_added": "MAC check, FCS validation, EtherType read", "visual_representation": "[ Eth header stripped to IP packet ]"},
    {"step": 3, "layer_name": "Network Layer (L3)", "pdu": "Packet to Segment", "data_added": "IP address verification, TTL check, checksum", "visual_representation": "[ IP header stripped to TCP segment ]"},
    {"step": 4, "layer_name": "Transport Layer (L4)", "pdu": "Segment to Data", "data_added": "Port matching, seq reassembly, ACK generation", "visual_representation": "[ TCP header stripped to app data ]"},
    {"step": 5, "layer_name": "Session Layer (L5)", "pdu": "Data", "data_added": "Session context lookup", "visual_representation": "[ Session data processed ]"},
    {"step": 6, "layer_name": "Presentation Layer (L6)", "pdu": "Data (decrypted)", "data_added": "TLS decryption, decompression", "visual_representation": "[ TLS decrypted to plain HTTP ]"},
    {"step": 7, "layer_name": "Application Layer (L7)", "pdu": "Data", "data_added": "HTTP parsing, response generation", "visual_representation": "[ HTTP Response: 200 OK rendered by browser ]"}
]


def generate_osi_breakdown(url: str, dest_ip: str, source_ip: str = "192.168.1.100") -> Dict[str, Any]:
    """
    Generate comprehensive OSI model breakdown for a given URL.
    Returns structured data with all 7 OSI layers, encapsulation, and decapsulation steps.
    """
    try:
        parsed = parse_url(url)
        domain = parsed["domain"] if parsed else url
        protocol = parsed["protocol"] if parsed else "https"
        port = parsed["port"] if parsed else (443 if protocol == "https" else 80)
        is_secure = protocol == "https"

        return {
            "url": url,
            "domain": domain,
            "dest_ip": dest_ip,
            "source_ip": source_ip,
            "protocol": protocol.upper(),
            "port": port,
            "is_secure": is_secure,
            "osi_layers": [
                OSI_LAYER_DETAILS[layer_num]
                for layer_num in sorted(OSI_LAYER_DETAILS.keys(), reverse=True)
            ],
            "encapsulation_steps": ENCAPSULATION_STEPS,
            "decapsulation_steps": DECAPSULATION_STEPS,
            "summary": (
                f"When you visit {url}, your browser creates an HTTP{'S' if is_secure else ''} request. "
                f"The data is encrypted{' by TLS' if is_secure else ''}, wrapped in TCP segments "
                f"(port {port}), packaged into IP packets (destination: {dest_ip}), "
                f"and framed with Ethernet headers for local network delivery. "
                f"Each layer adds its own header — this is called encapsulation."
            )
        }
    except Exception as e:
        app_logger.error(f"OSI service error: {str(e)}")
        raise


def generate_tcp_ip_breakdown(domain: str) -> Dict[str, Any]:
    """
    Generate TCP/IP model layer breakdown (4 layers).
    Maps to the simpler, practical TCP/IP model used on the internet.
    """
    try:
        return {
            "domain": domain,
            "tcp_ip_layers": [
                {
                    "layer": 4,
                    "name": "Application Layer",
                    "protocols": "HTTP, HTTPS, DNS, FTP, SMTP, SSH",
                    "pdu": "Data / Message",
                    "osi_equivalent": "OSI Layers 5-7 (Session + Presentation + Application)",
                    "description": "Combines OSI layers 5-7. Application protocols define how user-facing applications communicate."
                },
                {
                    "layer": 3,
                    "name": "Transport Layer",
                    "protocols": "TCP, UDP",
                    "pdu": "Segment / Datagram",
                    "osi_equivalent": "OSI Layer 4 (Transport)",
                    "description": "Same as OSI Transport layer. TCP provides reliable, connection-oriented delivery with sequence numbers and acknowledgments."
                },
                {
                    "layer": 2,
                    "name": "Internet Layer",
                    "protocols": "IP, ICMP, ARP",
                    "pdu": "Packet",
                    "osi_equivalent": "OSI Layer 3 (Network)",
                    "description": "Equivalent to OSI Network layer. Responsible for logical addressing and routing. IP packets carry source/destination IP addresses."
                },
                {
                    "layer": 1,
                    "name": "Network Access Layer",
                    "protocols": "Ethernet, Wi-Fi (802.11), PPP",
                    "pdu": "Frame",
                    "osi_equivalent": "OSI Layers 1-2 (Physical + Data Link)",
                    "description": "Combines OSI layers 1-2. Handles physical transmission over the network medium. Ethernet frames add MAC addresses for local delivery."
                }
            ]
        }
    except Exception as e:
        app_logger.error(f"TCP/IP service error: {str(e)}")
        raise