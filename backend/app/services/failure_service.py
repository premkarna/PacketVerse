"""
PacketVerse - Failure Simulation & Network Error Visualization Service
Provides comprehensive educational data for all network failure scenarios:
DNS failures, TCP failures, TLS failures, firewall blocks, network failures,
HTTP errors, and NAT failures.
"""
from typing import Dict, Any, List
from app.core.logger import app_logger


# ---------------------------------------------------------------------------
# 1. DNS FAILURES
# ---------------------------------------------------------------------------
DNS_FAILURES = [
    {
        "id": "nxdomain",
        "name": "NXDOMAIN — Domain Not Found",
        "icon": "❌",
        "severity": "error",
        "osi_layer": 7,
        "protocol": "DNS",
        "description": "The DNS server responds that the requested domain name does not exist. "
                       "This happens when the domain is misspelled, has expired, or was never registered.",
        "error_code": "NXDOMAIN (RCODE=3)",
        "browser_display": "ERR_NAME_NOT_RESOLVED — 'This site can't be reached'",
        "systems_affected": ["Web browsers", "Email servers", "API clients", "Any DNS-dependent service"],
        "real_world_impact": "Users cannot access the website. All services relying on that domain fail.",
        "retry_mechanism": "Browsers typically do NOT retry NXDOMAIN — the domain definitively doesn't exist. "
                          "They will immediately show an error page.",
        "educational_explanation": (
            "NXDOMAIN is a definitive answer from DNS saying 'this domain doesn't exist.' "
            "The browser receives an empty answer section in the DNS response packet. "
            "Unlike a timeout where you don't know if the server exists, NXDOMAIN is a confirmed negative. "
            "Common causes: typos in URLs, expired domain registrations, "
            "or the domain was never registered in the first place."
        ),
        "packet_flow": "Client → Recursive Resolver → Root → TLD → Authoritative → NXDOMAIN response back",
        "retry_count": 0,
        "recovery_time": "N/A — requires user to correct the URL",
        "related_http_error": "502 Bad Gateway (if upstream DNS fails)",
    },
    {
        "id": "dns_timeout",
        "name": "DNS Timeout — Server Not Responding",
        "icon": "⏱️",
        "severity": "error",
        "osi_layer": 7,
        "protocol": "DNS",
        "description": "The DNS resolver sends queries but receives no response within the timeout window. "
                       "This can happen if the DNS server is down, overloaded, or unreachable.",
        "error_code": "DNS_TIMEOUT",
        "browser_display": "ERR_DNS_TIMED_OUT — 'DNS server not responding'",
        "systems_affected": ["All network services", "Web browsing", "Email delivery", "API connectivity"],
        "real_world_impact": "Complete resolution failure. All domain-dependent services go dark.",
        "retry_mechanism": "DNS clients retry with exponential backoff: 5s, 10s, 20s, 40s, up to ~30s total. "
                          "Most operating systems try alternative DNS servers after 2-3 failed attempts. "
                          "Browsers show error page after ~30 seconds.",
        "educational_explanation": (
            "When a DNS server doesn't respond, the client waits for a timeout period (typically 5-10 seconds) "
            "before giving up. The query is sent via UDP on port 53. If no response arrives, "
            "the client retries with increasing intervals. After exhausting retries (usually 3-5), "
            "the client falls back to an alternative DNS server or shows an error. "
            "This is different from NXDOMAIN — with a timeout, we don't know whether the domain exists."
        ),
        "packet_flow": "Client → Recursive Resolver → [No Response] → Retry → [No Response] → Timeout",
        "retry_count": 3,
        "recovery_time": "Variable — seconds to hours depending on DNS server health",
        "related_http_error": "502 Bad Gateway",
    },
    {
        "id": "recursive_failure",
        "name": "Recursive Resolver Failure",
        "icon": "🔁",
        "severity": "warning",
        "osi_layer": 7,
        "protocol": "DNS",
        "description": "The recursive resolver fails to complete the resolution chain. "
                       "One of the upstream nameservers (root, TLD, or authoritative) returns an error "
                       "or is unreachable, causing the entire resolution to fail.",
        "error_code": "SERVFAIL (RCODE=2)",
        "browser_display": "ERR_CONNECTION_TIMED_OUT (after DNS failure)",
        "systems_affected": ["Web browsers", "All DNS-dependent applications"],
        "real_world_impact": "DNS resolution fails despite the recursive resolver trying multiple upstream servers.",
        "retry_mechanism": "The recursive resolver queries multiple authoritative servers. If all fail, "
                          "it returns SERVFAIL to the client. The client may retry with a different resolver.",
        "educational_explanation": (
            "Recursive resolution requires querying multiple nameservers in sequence: "
            "root servers → TLD servers → authoritative servers. If ANY link in this chain fails, "
            "resolution fails. The recursive resolver tries multiple servers at each level "
            "(13 root servers, multiple TLD servers, multiple authoritative), "
            "but if all fail, it returns SERVFAIL. "
            "This is rare but can happen during DNS infrastructure outages."
        ),
        "packet_flow": "Client → Resolver → Root [OK] → TLD [OK] → Authoritative [FAIL] → SERVFAIL → Client",
        "retry_count": 3,
        "recovery_time": "Minutes to hours (DNS server operator must fix)",
        "related_http_error": "502 Bad Gateway",
    },
    {
        "id": "authoritative_failure",
        "name": "Authoritative Nameserver Failure",
        "icon": "🏛️",
        "severity": "warning",
        "osi_layer": 7,
        "protocol": "DNS",
        "description": "The authoritative nameserver for the domain is down, misconfigured, "
                       "or returning incorrect data. The recursive resolver cannot get the final answer.",
        "error_code": "AUTH_FAILURE",
        "browser_display": "ERR_CONNECTION_REFUSED (intermittent)",
        "systems_affected": ["Web browsers", "Email delivery to that domain"],
        "real_world_impact": "Intermittent or complete resolution failure for that specific domain.",
        "retry_mechanism": "Recursive resolvers query all configured authoritative servers for the domain. "
                          "If there are multiple (typically 2-4), it tries each one.",
        "educational_explanation": (
            "Each domain typically has 2-4 authoritative nameservers for redundancy. "
            "If all are unreachable, DNS resolution fails for that domain. "
            "DNSSEC-validating resolvers also check cryptographic signatures, "
            "and if the signatures are invalid, they return SERVFAIL even if the records are present."
        ),
        "packet_flow": "Client → Resolver → Root → TLD → Authoritative [All Down] → SERVFAIL",
        "retry_count": 2,
        "recovery_time": "Minutes to hours (DNS administrator must restore service)",
        "related_http_error": "502 Bad Gateway",
    },
    {
        "id": "dns_cache_miss",
        "name": "DNS Cache Miss — Cold Resolution",
        "icon": "💾",
        "severity": "info",
        "osi_layer": 7,
        "protocol": "DNS",
        "description": "The domain is not in any local or upstream DNS cache. "
                       "Full recursive resolution is required, adding latency. "
                       "This is not an error but increases page load time.",
        "error_code": "N/A (normal operation)",
        "browser_display": "No error — slight delay in page load",
        "systems_affected": ["Web browsers (first visit to a domain)", "API clients (cold start)"],
        "real_world_impact": "Adds 20-100ms to initial page load time. Subsequent visits are faster.",
        "retry_mechanism": "Cached results are stored with TTL (Time To Live). "
                          "After TTL expires, the record is evicted and a new query is needed.",
        "educational_explanation": (
            "DNS caching is a critical performance optimization. When you visit a website, "
            "the result is cached at multiple levels: your browser cache, OS cache, "
            "router cache, ISP resolver cache, and CDN cache. "
            "A cache miss means the query must go all the way to the authoritative server. "
            "This adds 20-100ms latency on the first visit. "
            "DNS TTL values control how long each level caches the result."
        ),
        "packet_flow": "Browser Cache [Miss] → OS Cache [Miss] → Router [Miss] → ISP Resolver [Miss] → Full Resolution",
        "retry_count": 0,
        "recovery_time": "Instant — subsequent queries are fast",
        "related_http_error": "None",
    },
]

# ---------------------------------------------------------------------------
# 2. TCP FAILURES
# ---------------------------------------------------------------------------
TCP_FAILURES = [
    {
        "id": "syn_timeout",
        "name": "SYN Timeout — Connection Refused (No Response)",
        "icon": "⏱️",
        "severity": "error",
        "osi_layer": 4,
        "protocol": "TCP",
        "description": "The client sends a SYN packet to initiate the 3-way handshake, "
                       "but the server never responds with SYN-ACK. The client retries multiple times "
                       "before eventually giving up with a timeout error.",
        "error_code": "ETIMEDOUT / Connection Timed Out",
        "browser_display": "ERR_CONNECTION_TIMED_OUT — 'This page isn't working'",
        "systems_affected": ["Web browsers", "SSH clients", "Database connections", "All TCP applications"],
        "real_world_impact": "Cannot establish any TCP connection to the server. Service appears offline.",
        "retry_mechanism": "TCP uses exponential backoff: SYN retransmission at 1s, 2s, 4s, 8s intervals. "
                          "Default timeout on Linux is ~127 seconds (net.ipv4.tcp_syn_retries = 6). "
                          "Some systems stop after 3 retries (21 seconds).",
        "educational_explanation": (
            "TCP's SYN timeout is designed to handle network congestion gracefully. "
            "When the client sends a SYN, it starts a timer. If no SYN-ACK arrives, "
            "it retransmits the SYN with exponential backoff (1s, 2s, 4s, 8s...). "
            "This prevents overwhelming the network with retransmissions during congestion. "
            "After exhausting retries, the kernel returns ETIMEDOUT to the application. "
            "The server might be down, firewalled, or the network path might be broken."
        ),
        "packet_flow": "Client SYN → [No Response] → SYN (1s) → [No Response] → SYN (2s) → [No Response] → SYN (4s) → FAIL",
        "retry_count": 3,
        "recovery_time": "21-127 seconds (depends on OS TCP settings)",
        "related_http_error": "502 / 504 Gateway Timeout",
    },
    {
        "id": "connection_refused",
        "name": "Connection Refused — RST Packet",
        "icon": "🚫",
        "severity": "error",
        "osi_layer": 4,
        "protocol": "TCP",
        "description": "The server actively rejects the connection by sending a TCP RST (Reset) packet "
                       "in response to the client's SYN. This means the server received the SYN "
                       "but no application is listening on the destination port.",
        "error_code": "ECONNREFUSED / Connection Refused",
        "browser_display": "ERR_CONNECTION_REFUSED — 'That site can't be reached'",
        "systems_affected": ["Web browsers", "API clients", "Database clients"],
        "real_world_impact": "Immediate connection failure. No retry possible — the server is explicitly saying 'no'.",
        "retry_mechanism": "The RST is an immediate rejection. Browsers typically show an error page "
                          "immediately without retrying, since the server actively refused the connection.",
        "educational_explanation": (
            "Connection refused is faster than a timeout but more definitive. "
            "The server receives your SYN but immediately sends back a RST packet "
            "because nothing is listening on that port. "
            "Common causes: the service crashed, the port is wrong, "
            "the firewall is actively rejecting (instead of silently dropping), "
            "or the server is deliberately refusing connections from your IP. "
            "Unlike a timeout where the server might be down, "
            "connection refused means the server IS reachable but WON'T accept the connection."
        ),
        "packet_flow": "Client SYN → Server RST (immediate rejection)",
        "retry_count": 0,
        "recovery_time": "Must fix the server application — immediate no retry",
        "related_http_error": "502 Bad Gateway",
    },
    {
        "id": "rst_packet",
        "name": "RST Packet — Connection Reset",
        "icon": "💥",
        "severity": "error",
        "osi_layer": 4,
        "protocol": "TCP",
        "description": "An established TCP connection is abruptly terminated when one side sends a RST packet. "
                       "This can happen when the application crashes, a firewall sends a spoofed RST, "
                       "or there's a TCP state mismatch.",
        "error_code": "ECONNRESET / Connection Reset by Peer",
        "browser_display": "ERR_CONNECTION_RESET — 'The connection was reset'",
        "systems_affected": ["Web browsers", "Streaming services", "Long-lived TCP connections"],
        "real_world_impact": "Active connection drops. Data in transit is lost. Application must reconnect.",
        "retry_mechanism": "The application must detect the reset and re-establish the connection. "
                          "HTTP/1.1 with keep-alive must open a new connection. "
                          "HTTP/2 can usually recover on the same session.",
        "educational_explanation": (
            "A RST packet is TCP's way of saying 'stop talking, this connection is broken.' "
            "Unlike the graceful FIN handshake (4-step close), RST is an immediate abort. "
            "RST can be sent by: the server application (if it crashes), "
            "a firewall (if it's configured to block certain traffic), "
            "or in response to a TCP packet that doesn't match any existing connection state. "
            "Deep packet inspection firewalls sometimes spoof RST packets to terminate unwanted connections."
        ),
        "packet_flow": "Established Connection → [Crash/Intervention] → RST → Connection Terminated",
        "retry_count": 0,
        "recovery_time": "Instant — application can reconnect immediately",
        "related_http_error": "502 Bad Gateway",
    },
    {
        "id": "port_closed",
        "name": "Port Closed — Destination Unreachable",
        "icon": "🔌",
        "severity": "warning",
        "osi_layer": 4,
        "protocol": "TCP/UDP",
        "description": "The destination is reachable but the specific port is closed. "
                       "The server sends an ICMP Destination Unreachable (Port Unreachable) message "
                       "or a TCP RST packet.",
        "error_code": "ICMP Port Unreachable / ECONNREFUSED",
        "browser_display": "ERR_CONNECTION_REFUSED (port-specific)",
        "systems_affected": ["Web browsers (wrong port)", "Application clients"],
        "real_world_impact": "Cannot connect to the service on that specific port.",
        "retry_mechanism": "Client typically does not retry on port closed — shows immediate error. "
                          "The user should verify the correct port number.",
        "educational_explanation": (
            "Every network service listens on a specific port (HTTP=80, HTTPS=443, SSH=22). "
            "If nothing is listening on the port you're trying to connect to, "
            "the server sends back an ICMP Destination Unreachable (Type 3, Code 3) packet "
            "for UDP, or a TCP RST for TCP. "
            "This is different from a firewall block — the server is reachable, "
            "but no application is bound to that port."
        ),
        "packet_flow": "Client SYN → Server ICMP Unreachable (Port) or RST",
        "retry_count": 0,
        "recovery_time": "Must start the service on the correct port",
        "related_http_error": "502 Bad Gateway",
    },
    {
        "id": "handshake_timeout",
        "name": "Handshake Timeout — Stalled Connection",
        "icon": "🔄",
        "severity": "error",
        "osi_layer": 4,
        "protocol": "TCP",
        "description": "The TCP 3-way handshake starts but stalls at some point. "
                       "The client sends SYN, gets SYN-ACK, but the final ACK is lost, "
                       "or the server never receives the ACK and keeps retransmitting SYN-ACK.",
        "error_code": "ETIMEDOUT / Connection Timeout",
        "browser_display": "ERR_CONNECTION_TIMED_OUT",
        "systems_affected": ["Web browsers", "Any TCP application"],
        "real_world_impact": "Partial connection establishment. Some resources consumed on both sides.",
        "retry_mechanism": "TCP retransmits SYN-ACK if ACK is not received (tcp_synack_retries). "
                          "Default is 5 retries (~180 seconds)."
                          "The server keeps the connection in SYN-RECEIVED state, consuming resources.",
        "educational_explanation": (
            "A partial handshake happens when the TCP 3-way handshake doesn't complete. "
            "The server receives SYN, sends SYN-ACK, but never gets the final ACK. "
            "The server keeps the connection in SYN-RECEIVED state and retransmits SYN-ACK. "
            "This can happen due to asymmetric routing, packet loss on the return path, "
            "or SYN flood attacks. The server eventually gives up after tcp_synack_retries attempts."
        ),
        "packet_flow": "Client SYN → Server SYN-ACK → [ACK Lost] → Server retransmits SYN-ACK → [Timeout]",
        "retry_count": 5,
        "recovery_time": "~180 seconds max (SYN-RECEIVED timeout)",
        "related_http_error": "504 Gateway Timeout",
    },
]

# ---------------------------------------------------------------------------
# 3. TLS FAILURES
# ---------------------------------------------------------------------------
TLS_FAILURES = [
    {
        "id": "expired_certificate",
        "name": "Expired Certificate",
        "icon": "📅",
        "severity": "error",
        "osi_layer": 5,
        "protocol": "TLS",
        "description": "The server's SSL/TLS certificate has passed its expiration date. "
                       "The browser refuses to establish a secure connection because the certificate "
                       "is no longer valid.",
        "error_code": "CERT_DATE_INVALID / SSL_ERROR_EXPIRED",
        "browser_display": "ERR_CERT_DATE_INVALID — 'Your connection is not private' (red warning)",
        "systems_affected": ["Web browsers", "API clients (TLS)", "Email clients (SMTP/TLS)"],
        "real_world_impact": "Users see a full-page security warning. Most modern browsers block access by default.",
        "retry_mechanism": "Browsers do NOT retry — the certificate is definitively expired. "
                          "Some browsers offer an 'Advanced → Proceed' option for testing. "
                          "API clients (like curl) fail with exit code 60 unless --insecure is used.",
        "educational_explanation": (
            "SSL/TLS certificates have a validity period defined by 'Not Before' and 'Not After' dates. "
            "When a certificate expires, the browser rejects it because it can no longer guarantee "
            "that the server's identity is still valid. Certificate lifetimes have decreased over time: "
            "from 5+ years in early SSL days to just 90 days for certificates from Let's Encrypt. "
            "Short lifetimes improve security by limiting the damage window for compromised private keys."
        ),
        "packet_flow": "ClientHello → ServerHello + Certificate → Browser checks 'Not After' → Blocked!",
        "retry_count": 0,
        "recovery_time": "Website owner must renew the certificate before proceeding",
        "related_http_error": "None — TLS error occurs before HTTP",
    },
    {
        "id": "self_signed_certificate",
        "name": "Self-Signed Certificate",
        "icon": "📝",
        "severity": "warning",
        "osi_layer": 5,
        "protocol": "TLS",
        "description": "The server presents a certificate that is not signed by a trusted Certificate Authority. "
                       "The browser cannot verify the certificate's authenticity because no trusted CA "
                       "chain exists.",
        "error_code": "CERT_AUTHORITY_INVALID / SEC_ERROR_UNKNOWN_ISSUER",
        "browser_display": "ERR_CERT_AUTHORITY_INVALID — 'Your connection is not private' (full page warning)",
        "systems_affected": ["Web browsers", "API clients", "Development environments"],
        "real_world_impact": "Browsers show a severe security warning. Users must manually accept the risk.",
        "retry_mechanism": "No automatic retry. Users can click 'Advanced → Proceed to [site] (unsafe)'. "
                          "This adds a permanent security exception in the browser.",
        "educational_explanation": (
            "A self-signed certificate is cryptographically valid — it has a proper public key, "
            "digital signature, and validity dates — but it's signed by itself, not by a trusted CA. "
            "This is like having a passport that you made for yourself: "
            "it might have all the right information, but no government vouches for it. "
            "Browsers trust Certificate Authorities, not arbitrary certificates. "
            "Self-signed certs are common in development and internal networks "
            "but should never be used in production."
        ),
        "packet_flow": "ClientHello → ServerHello + Self-Signed Cert → Browser checks CA signature → No trusted chain → Warning",
        "retry_count": 0,
        "recovery_time": "Must obtain a CA-signed certificate (free via Let's Encrypt)",
        "related_http_error": "None — TLS error occurs before HTTP",
    },
    {
        "id": "invalid_certificate_chain",
        "name": "Invalid Certificate Chain",
        "icon": "🔗",
        "severity": "error",
        "osi_layer": 5,
        "protocol": "TLS",
        "description": "The server's certificate chain is incomplete or misconfigured. "
                       "Intermediate CA certificates are missing, or the chain doesn't lead "
                       "to a trusted root CA.",
        "error_code": "CERT_CHAIN_INCOMPLETE / SEC_ERROR_UNKNOWN_ISSUER",
        "browser_display": "ERR_CERT_AUTHORITY_INVALID — 'Missing intermediate certificate'",
        "systems_affected": ["Web browsers (+ mobile browsers)", "API clients", "IoT devices"],
        "real_world_impact": "Some browsers may fail while others work (depending on locally cached intermediates).",
        "retry_mechanism": "Browsers may attempt to download missing intermediate certificates "
                          "using the Authority Information Access (AIA) extension in the leaf cert. "
                          "If that fails, the connection is blocked.",
        "educational_explanation": (
            "Certificate chains typically have 3 levels: Leaf → Intermediate → Root. "
            "The server MUST send the entire chain EXCEPT the root (which is already trusted). "
            "A common misconfiguration is only sending the leaf certificate without intermediates. "
            "Browsers that cache intermediates might still work, but mobile browsers and API clients "
            "(which don't cache) will fail. "
            "This is the most common TLS misconfiguration in production."
        ),
        "packet_flow": "Server sends only leaf cert → Browser can't build chain → Broken → TLS Alert",
        "retry_count": 0,
        "recovery_time": "Server operator must fix the SSL configuration (send full chain)",
        "related_http_error": "None — TLS error occurs before HTTP",
    },
    {
        "id": "hostname_mismatch",
        "name": "Hostname Mismatch",
        "icon": "🏷️",
        "severity": "warning",
        "osi_layer": 5,
        "protocol": "TLS",
        "description": "The certificate was issued for a different domain name than the one the user is visiting. "
                       "The hostname doesn't match the certificate's Common Name (CN) or "
                       "Subject Alternative Names (SANs).",
        "error_code": "CERT_COMMON_NAME_INVALID / SSL_ERROR_BAD_CERT_DOMAIN",
        "browser_display": "ERR_CERT_COMMON_NAME_INVALID — 'This server could not prove it is [domain]'",
        "systems_affected": ["Web browsers", "API clients", "Any TLS consumer"],
        "real_world_impact": "Browser shows a security warning. User can choose to proceed but it's unsafe.",
        "retry_mechanism": "No retry. User can manually accept the risk. "
                          "Automated clients (API consumers) fail immediately.",
        "educational_explanation": (
            "Every TLS certificate lists the domain names it's valid for in the "
            "Subject Alternative Names (SANs) field. If you visit 'example.com' but the certificate "
            "says '*.google.com', the browser detects the mismatch. "
            "This prevents a website from pretending to be a different website. "
            "Wildcard certificates (*.example.com) cover subdomains but not the bare domain. "
            "Hostname mismatch errors often occur when accessing a server by IP address "
            "instead of its domain name."
        ),
        "packet_flow": "Client connects to 'phishing.com' → Cert says 'google.com' → Mismatch → Warning",
        "retry_count": 0,
        "recovery_time": "Use the correct domain name or get a certificate for the right domain",
        "related_http_error": "None — TLS error occurs before HTTP",
    },
    {
        "id": "weak_cipher_rejection",
        "name": "Weak Cipher Rejection",
        "icon": "🔓",
        "severity": "warning",
        "osi_layer": 5,
        "protocol": "TLS",
        "description": "The server only supports weak or deprecated cipher suites (like RC4, 3DES, "
                       "or CBC-mode ciphers), and the client refuses to negotiate using them. "
                       "Modern clients require strong AEAD ciphers (AES-GCM, ChaCha20-Poly1305).",
        "error_code": "SSL_ERROR_NO_CYPHER_OVERLAP / No shared cipher",
        "browser_display": "ERR_SSL_VERSION_OR_CIPHER_MISMATCH — 'Secure connection failed'",
        "systems_affected": ["Modern browsers", "Security-hardened clients", "Older servers"],
        "real_world_impact": "Clients with strong security policies cannot connect to misconfigured servers.",
        "retry_mechanism": "No retry. Both sides have incompatible security capabilities. "
                          "The client makes a single attempt and shows an error immediately.",
        "educational_explanation": (
            "During the TLS handshake, the client sends a list of supported cipher suites. "
            "The server selects one it supports. If there's no overlap (e.g., the client only supports "
            "TLS 1.3 ciphers but the server only supports TLS 1.0 ciphers), the handshake fails. "
            "This is called 'cipher mismatch.' Modern browsers have deprecated weak ciphers: "
            "RC4 (broken), 3DES (slow + weak), and CBC-mode ciphers (vulnerable to padding oracle attacks). "
            "TLS 1.3 only allows AEAD ciphers (AES-GCM, ChaCha20-Poly1305), preventing this issue entirely."
        ),
        "packet_flow": "ClientHello (modern ciphers) → ServerHello (deprecated cipher) → Client rejects → TLS Alert",
        "retry_count": 0,
        "recovery_time": "Server operator must update TLS configuration to support modern ciphers",
        "related_http_error": "None — TLS error occurs before HTTP",
    },
]

# ---------------------------------------------------------------------------
# 4. FIREWALL FAILURES
# ---------------------------------------------------------------------------
FIREWALL_FAILURES = [
    {
        "id": "icmp_blocked",
        "name": "ICMP Blocked — Ping Denied",
        "icon": "🛡️",
        "severity": "warning",
        "osi_layer": 3,
        "protocol": "ICMP",
        "description": "The firewall is configured to drop ICMP packets (ping, traceroute, "
                       "destination unreachable messages). This prevents network diagnostic tools "
                       "from working but may not affect actual data traffic.",
        "error_code": "ICMP Blocked / Request Timed Out",
        "browser_display": "N/A — affects ping/traceroute, not browsers",
        "systems_affected": ["Ping", "Traceroute", "Path MTU discovery", "Network diagnostic tools"],
        "real_world_impact": "Administrators cannot ping the server. Some TCP connections may experience "
                             "Path MTU discovery issues (causing packet fragmentation problems).",
        "retry_mechanism": "Ping and traceroute keep retrying until timeout. "
                          "TCP connections may stall if PMTUD (Path MTU Discovery) fails "
                          "because ICMP 'Fragmentation Needed' messages are blocked.",
        "educational_explanation": (
            "Many firewalls block ICMP (Internet Control Message Protocol) because it can be "
            "used for reconnaissance (ping sweeps, network mapping). However, blocking ICMP "
            "can cause real problems: Path MTU Discovery relies on ICMP Type 3, Code 4 "
            "('Fragmentation Needed') messages. Without them, TCP connections may stall "
            "when sending large packets. This is called a 'PMTUD black hole.' "
            "Modern systems use PLPMTUD (Packetization Layer Path MTU Discovery) as a workaround."
        ),
        "packet_flow": "ICMP Echo Request → Firewall [DROP] → No Response → Timeout",
        "retry_count": 3,
        "recovery_time": "N/A — firewall rule must be changed",
        "related_http_error": "None directly — but can cause TCP performance issues",
    },
    {
        "id": "port_blocked",
        "name": "Port Blocked — Firewall Rejection",
        "icon": "🚧",
        "severity": "error",
        "osi_layer": 4,
        "protocol": "TCP/UDP",
        "description": "The firewall is configured to block traffic on specific ports. "
                       "The firewall silently drops packets (DROP) or actively rejects them (REJECT). "
                       "Commonly blocked ports: 25 (SMTP), 135-139 (NetBIOS), 445 (SMB).",
        "error_code": "Firewall Block / Connection Timed Out (DROP) or Connection Refused (REJECT)",
        "browser_display": "ERR_CONNECTION_TIMED_OUT (DROP) or ERR_CONNECTION_REFUSED (REJECT)",
        "systems_affected": ["Web browsers (non-standard ports)", "Email clients", "P2P applications"],
        "real_world_impact": "Cannot access services on blocked ports. DROP is stealthier (no response). "
                             "REJECT sends back an ICMP unreachable or TCP RST.",
        "retry_mechanism": "For DROP: TCP retries with exponential backoff until timeout (~127s). "
                          "For REJECT: immediate failure, no retry.",
        "educational_explanation": (
            "Firewalls control access by port numbers. A DROP rule silently discards the packet, "
            "making it appear as if the server doesn't exist. A REJECT rule sends back an error, "
            "telling the client 'I see you but I'm not letting you through.' "
            "DROP is considered more secure because it provides no information to attackers. "
            "Enterprise networks often block thousands of ports while allowing only HTTP/HTTPS (80/443), "
            "DNS (53), and essential services."
        ),
        "packet_flow": "Client → Firewall → [DROP] → Silence / [REJECT] → ICMP Unreachable",
        "retry_count": "DROP: 3-6 retries | REJECT: 0 retries",
        "recovery_time": "Must change firewall rules or use an allowed port (443)",
        "related_http_error": "502 / 504 (if proxy/service upstream is blocked)",
    },
    {
        "id": "acl_denied",
        "name": "ACL Denied — Access Control List Rejection",
        "icon": "📋",
        "severity": "error",
        "osi_layer": 3,
        "protocol": "IP",
        "description": "An Access Control List (ACL) on a router or firewall explicitly denies traffic "
                       "based on source IP, destination IP, protocol, or other criteria. "
                       "This is a rule-based access restriction.",
        "error_code": "ACL Deny / Administrative Prohibited",
        "browser_display": "ERR_CONNECTION_REFUSED or ERR_CONNECTION_TIMED_OUT",
        "systems_affected": ["All traffic from blocked IPs", "All traffic to blocked destinations"],
        "real_world_impact": "Specific IP ranges or protocols are completely blocked.",
        "retry_mechanism": "No retry — ACL matches are deterministic and immediate.",
        "educational_explanation": (
            "Access Control Lists are rules on routers/firewalls that permit or deny traffic. "
            "ACLs can filter by: source IP, destination IP, source port, destination port, protocol. "
            "Each ACL entry has a sequence number and is evaluated top-to-bottom until a match is found. "
            "The default behavior at the end of an ACL is usually 'deny all.' "
            "ACLs are the foundation of network security and are used to implement segmentation, "
            "DMZ access, and VPN policies."
        ),
        "packet_flow": "Client → Router ACL [Match DENY rule] → Packet Dropped",
        "retry_count": 0,
        "recovery_time": "Must update ACL rules to allow the traffic",
        "related_http_error": "502 / 403 Forbidden (if web server also enforces IP restrictions)",
    },
    {
        "id": "stateful_fw_rejection",
        "name": "Stateful Firewall Rejection",
        "icon": "🔄",
        "severity": "error",
        "osi_layer": 4,
        "protocol": "TCP",
        "description": "A stateful firewall tracks connection state and rejects packets that "
                       "don't match an established connection. Unsolicited inbound packets, "
                       "or packets with invalid TCP flags, are dropped.",
        "error_code": "Stateful FW Block / Invalid TCP State",
        "browser_display": "ERR_CONNECTION_TIMED_OUT (inbound) or unexpected resets (invalid state)",
        "systems_affected": ["Inbound connections (unless allowed by rule)", "NAT traversal", "Peer-to-peer"],
        "real_world_impact": "External hosts cannot initiate connections to internal servers. "
                             "Only responses to outbound connections are allowed back in.",
        "retry_mechanism": "External clients retry TCP (exponential backoff) but always hit the firewall. "
                          "Internal clients work normally.",
        "educational_explanation": (
            "Stateful firewalls maintain a 'state table' of active connections. "
            "When an internal host sends a SYN to an external server, the firewall adds an entry: "
            "'expect SYN-ACK from X to Y.' When the SYN-ACK arrives, it matches the state table entry "
            "and is allowed through. Unsolicited inbound packets that don't match any entry are dropped. "
            "This is why external hosts can't initiate connections to internal servers unless "
            "a 'port forwarding' or 'NAT rule' is configured. "
            "Stateful inspection is more secure than simple ACLs because it understands connection context."
        ),
        "packet_flow": "External SYN → Firewall [No state match] → DROP",
        "retry_count": "3-6 (TCP retries) — all fail",
        "recovery_time": "Must configure port forwarding or VPN to allow inbound connections",
        "related_http_error": "N/A — packet never reaches the web server",
    },
    {
        "id": "enterprise_filtering",
        "name": "Enterprise Filtering — DPI + Category Block",
        "icon": "🏢",
        "severity": "info",
        "osi_layer": 7,
        "protocol": "HTTP/HTTPS",
        "description": "Enterprise firewalls use Deep Packet Inspection (DPI) and TLS interception "
                       "to filter traffic by content category (social media, streaming, gambling, etc.). "
                       "Even if the site is technically reachable, the firewall blocks it by policy.",
        "error_code": "Content Filtered / Category Blocked",
        "browser_display": "Custom block page (e.g., 'This content is blocked by your organization')",
        "systems_affected": ["Corporate users", "School networks", "Government networks"],
        "real_world_impact": "Specific categories of websites are inaccessible during work hours.",
        "retry_mechanism": "No retry — the firewall returns a block page immediately. "
                          "Some firewalls allow users to request unblocking via IT ticket.",
        "educational_explanation": (
            "Enterprise firewalls don't just block ports — they inspect content. "
            "For HTTPS traffic, the firewall performs TLS interception (MITM): "
            "the firewall presents its own certificate to the client "
            "and establishes a separate TLS connection to the server. "
            "This allows it to read the encrypted traffic and apply content filters. "
            "The organization must install its CA certificate on all managed devices. "
            "DPI can identify applications regardless of port (e.g., Skype on port 443)."
        ),
        "packet_flow": "Client → DPI Firewall [TLS Intercept + Category Check] → Block Page → Client",
        "retry_count": 0,
        "recovery_time": "Must submit IT request or use personal device",
        "related_http_error": "403 Forbidden or Custom Block Page",
    },
]

# ---------------------------------------------------------------------------
# 5. NETWORK FAILURES
# ---------------------------------------------------------------------------
NETWORK_FAILURES = [
    {
        "id": "packet_loss",
        "name": "Packet Loss — Data Dropped in Transit",
        "icon": "💔",
        "severity": "warning",
        "osi_layer": 3,
        "protocol": "IP",
        "description": "IP packets are being dropped somewhere along the network path. "
                       "This can be due to congestion, faulty hardware, wireless interference, "
                       "or buffer overflows on routers.",
        "error_code": "Packet Loss % (measured by application / TCP)",
        "browser_display": "Slow page loads, stalling, or ERR_CONNECTION_TIMED_OUT (severe)",
        "systems_affected": ["All network services", "VoIP (very sensitive)", "Streaming", "Gaming"],
        "real_world_impact": "TCP throughput decreases significantly. Real-time applications (VoIP, gaming) suffer.",
        "retry_mechanism": "TCP retransmits lost packets after detecting the loss via duplicate ACKs or timeout. "
                          "TCP Reno/Cubic: fast recovery after 3 duplicate ACKs. "
                          "1% loss can reduce TCP throughput by 50%+.",
        "educational_explanation": (
            "Packet loss is measured as a percentage of packets that don't reach their destination. "
            "Even 1% loss can severely impact performance because TCP interprets packet loss "
            "as congestion and reduces its sending rate (congestion control). "
            "Common causes: saturated links (ISP congestion), faulty cables (CRC errors), "
            "WiFi interference, or router buffer overflows (bufferbloat). "
            "TCP uses ACKs to detect loss: if the sender gets 3 duplicate ACKs for the same sequence number, "
            "it assumes the packet was lost and retransmits it."
        ),
        "packet_flow": "Sender → [Packet Lost at Router] → [No ACK] → TCP Retransmits → [ACK received]",
        "retry_count": "Variable — TCP retransmits until success or timeout",
        "recovery_time": "Variable — depends on root cause (hardware, congestion, interference)",
        "related_http_error": "504 Gateway Timeout (severe loss)",
    },
    {
        "id": "congestion",
        "name": "Network Congestion — Traffic Jam",
        "icon": "🚦",
        "severity": "warning",
        "osi_layer": 3,
        "protocol": "IP/TCP",
        "description": "Network links are saturated with traffic, causing queues to fill up, "
                       "packets to be dropped, and latency to increase exponentially. "
                       "This is the internet equivalent of a traffic jam.",
        "error_code": "High latency + packet loss / TCP slow start",
        "browser_display": "Slow loading, buffering, spinning indicators",
        "systems_affected": ["All services during peak hours", "Streaming (buffering)", "Video calls (stuttering)"],
        "real_world_impact": "Degraded performance for all users sharing the congested link.",
        "retry_mechanism": "TCP congestion control: reduces window size, enters slow start. "
                          "Cubic: reduces window by 50% on packet loss. "
                          "BBR: uses bandwidth estimation instead of loss-based control.",
        "educational_explanation": (
            "Network congestion happens when demand exceeds capacity. TCP's congestion control "
            "is the internet's self-regulating mechanism. When a router's buffer fills up, "
            "it starts dropping packets. TCP senders detect this via missing ACKs and reduce "
            "their sending rate. This creates a feedback loop that (ideally) prevents "
            "total collapse. Bufferbloat occurs when router buffers are too large, "
            "causing high latency without packet loss — TCP keeps sending into the buffer, "
            "causing 100ms+ latency spikes."
        ),
        "packet_flow": "High traffic → Router buffer fills → Packet drops → TCP backs off → Quality degrades",
        "retry_count": "0 — TCP continuously adapts",
        "recovery_time": "Off-peak hours or when bandwidth is upgraded",
        "related_http_error": "503 Service Unavailable (if server is overloaded)",
    },
    {
        "id": "routing_loop",
        "name": "Routing Loop — Packets Circling Forever",
        "icon": "🔄",
        "severity": "error",
        "osi_layer": 3,
        "protocol": "IP (Routing)",
        "description": "A routing loop occurs when routers have inconsistent routing tables, "
                       "causing packets to bounce between routers indefinitely until TTL expires. "
                       "This is a routing protocol misconfiguration.",
        "error_code": "TTL Expired / Routing Loop Detected",
        "browser_display": "ERR_CONNECTION_TIMED_OUT (eventually, after TTL expiration)",
        "systems_affected": ["All traffic to the affected destination", "Routing infrastructure"],
        "real_world_impact": "Packets never reach their destination. Network segment becomes unreachable.",
        "retry_mechanism": "IP's TTL (Time To Live) mechanism: each router decrements TTL by 1. "
                          "When TTL reaches 0, the router discards the packet and sends ICMP "
                          "'Time Exceeded' back. The client's TCP eventually times out.",
        "educational_explanation": (
            "Routers exchange routing information using protocols like BGP, OSPF, or RIP. "
            "A routing loop happens when Router A thinks the path to a destination is via Router B, "
            "and Router B thinks the path is via Router A. Packets bounce back and forth forever. "
            "The TTL (Time To Live) field in the IP header prevents infinite loops: "
            "each hop decrements TTL, and when it reaches 0, the packet is discarded. "
            "Modern routing protocols use loop-prevention mechanisms "
            "(split horizon, route poisoning, hold-down timers)."
        ),
        "packet_flow": "A → B → C → A → B → C → ...[TTL expires]→ ICMP Time Exceeded",
        "retry_count": "Traceroute: tries with increasing TTL | TCP: retransmits until timeout",
        "recovery_time": "Must fix routing protocol configuration (BGP/OSPF)",
        "related_http_error": "504 Gateway Timeout",
    },
    {
        "id": "ttl_expired",
        "name": "TTL Expired — Hop Limit Reached",
        "icon": "⏳",
        "severity": "info",
        "osi_layer": 3,
        "protocol": "IP",
        "description": "A packet's TTL (Time To Live) reached zero before reaching its destination. "
                       "This is used by traceroute to map network paths, "
                       "but can also indicate a routing loop or excessively long path.",
        "error_code": "ICMP Time Exceeded (Type 11, Code 0)",
        "browser_display": "N/A — normal for traceroute operations. For routing loops: ERR_CONNECTION_TIMED_OUT",
        "systems_affected": ["Traceroute operations (normal)", "Packets with insufficient TTL (rare)"],
        "real_world_impact": "Normal TTL of 64 or 128 is sufficient for most internet paths (< 30 hops). "
                             "Routing loops cause continuous TTL expirations.",
        "retry_mechanism": "TCP doesn't directly handle TTL expiration. The sender retransmits "
                          "until TCP timeout. Each retransmission has the same TTL and will fail again.",
        "educational_explanation": (
            "Every IP packet has a TTL (Time To Live) field, set by the sender (usually 64, 128, or 255). "
            "Each router decrements it by 1. When it hits 0, the router discards the packet "
            "and sends ICMP Type 11 (Time Exceeded) back to the sender. "
            "Traceroute exploits this: it sends packets with TTL=1, TTL=2, TTL=3... "
            "and the ICMP responses reveal each hop's IP address. "
            "Default TTL of 64 is enough for almost all internet paths (max typical path: 30 hops)."
        ),
        "packet_flow": "Sender (TTL=1) → Router A [TTL=0]→ ICMP Time Exceeded ← Router A",
        "retry_count": "0 for the same TTL value",
        "recovery_time": "N/A — normal behavior for traceroute. Routing loops require network fix.",
        "related_http_error": "None",
    },
    {
        "id": "asymmetric_routing",
        "name": "Asymmetric Routing — Different Paths",
        "icon": "↔️",
        "severity": "info",
        "osi_layer": 3,
        "protocol": "IP (Routing)",
        "description": "Network traffic takes different paths in each direction. "
                       "The request goes through one set of routers, but the response takes a different path. "
                       "This is common on the internet but can cause issues with stateful firewalls.",
        "error_code": "N/A (normal for internet routing)",
        "browser_display": "Intermittent failures if stateful firewall sees only one direction",
        "systems_affected": ["Stateful firewalls", "NAT gateways", "Load balancers"],
        "real_world_impact": "If a stateful firewall sees the SYN but not the SYN-ACK (because it took a "
                             "different path), it blocks the response as 'unsolicited.'",
        "retry_mechanism": "TCP retransmits if no ACK is received due to asymmetric routing issues.",
        "educational_explanation": (
            "The internet uses destination-based routing: each router independently decides "
            "where to forward a packet based on its destination IP. "
            "This means packets from A→B might go through routers [1, 2, 3], "
            "while packets B→A might go through [4, 5, 6]. This is asymmetric routing. "
            "It's efficient (optimal path in each direction) but causes problems for "
            "stateful firewalls that expect to see both directions of a flow. "
            "Solutions include: using stateless firewalls, configuring firewall interfaces "
            "as transparent/bridge mode, or using route symmetry enforcement."
        ),
        "packet_flow": "Client → R1 → R2 → Server (path A) | Server → R3 → R4 → Client (path B)",
        "retry_count": "0 — TCP retransmits if needed",
        "recovery_time": "N/A — normal behavior unless firewall blocks one direction",
        "related_http_error": "Intermittent errors (firewall drops half of connection)",
    },
    {
        "id": "isp_issues",
        "name": "ISP Issues — Last Mile Problems",
        "icon": "📶",
        "severity": "warning",
        "osi_layer": 2,
        "protocol": "Various (last mile)",
        "description": "Problems in the 'last mile' — the connection between your ISP and your home. "
                       "Causes include: damaged cables, oversubscribed nodes, "
                       "bad modem/router, or ISP routing issues.",
        "error_code": "Various — packet loss, high latency, intermittent drops",
        "browser_display": "Intermittent 'No Internet' errors, slow speeds during peak hours",
        "systems_affected": ["All services for that ISP's customers in the area"],
        "real_world_impact": "Degraded or intermittent internet service. "
                             "Peak hours see significant slowdowns due to oversubscription.",
        "retry_mechanism": "TCP retransmissions. Application-level retries. "
                          "Some ISPs use bufferbloat-inducing buffers that make things worse.",
        "educational_explanation": (
            "The 'last mile' is the connection from your ISP's local exchange to your home. "
            "For cable internet: you share bandwidth with neighbors (oversubscription). "
            "For DSL: distance from exchange degrades speed. "
            "For fiber: most reliable but still has points of failure. "
            "ISP issues are the most common cause of internet problems for home users. "
            "Symptoms include: high latency during peak hours, periodic disconnections, "
            "and packet loss that varies by time of day."
        ),
        "packet_flow": "Your home → ISP Node [Congested] → ISP Backbone → Internet",
        "retry_count": "TCP retransmits vary",
        "recovery_time": "Minutes to days — depends on ISP maintenance and node capacity",
        "related_http_error": "Various — intermittent 502/503/504 errors",
    },
    {
        "id": "backbone_failure",
        "name": "Backbone Failure — Internet Infrastructure",
        "icon": "🌍",
        "severity": "critical",
        "osi_layer": 2,
        "protocol": "Fiber/Optical",
        "description": "A major internet backbone link fails — a fiber cut, BGP route leak, "
                       "or data center power failure. This affects large geographical areas or major services.",
        "error_code": "BGP route withdrawal / Fiber cut / Power outage",
        "browser_display": "Large-scale outages — entire sites/regions unreachable",
        "systems_affected": ["Entire regions, large cloud providers, major websites"],
        "real_world_impact": "Massive service disruption. Internet traffic re-routes through alternative paths.",
        "retry_mechanism": "BGP reconvergence: networks propagate new routes within seconds to minutes. "
                          "Traffic automatically re-routes around the failure. "
                          "TCP connections time out and must be re-established.",
        "educational_explanation": (
            "The internet backbone consists of high-capacity fiber optic links connecting major cities. "
            "A fiber cut (construction accident, earthquake) can take out a major route. "
            "BGP (Border Gateway Protocol) automatically re-routes traffic around failures, "
            "but this can take seconds to minutes. During reconvergence, some destinations "
            "may be unreachable. BGP route leaks (misconfigured routers announcing routes they shouldn't) "
            "can cause even more widespread outages than fiber cuts."
        ),
        "packet_flow": "Normal: East Coast → Direct Fiber → West Coast | Failure: East Coast → Satellite → West Coast (slow)",
        "retry_count": "TCP connections time out, applications must retry",
        "recovery_time": "Minutes to hours (BGP reconvergence + physical repair)",
        "related_http_error": "502 / 503 / 504 widespread",
    },
]

# ---------------------------------------------------------------------------
# 6. HTTP FAILURES
# ---------------------------------------------------------------------------
HTTP_FAILURES = [
    {
        "id": "http_404",
        "name": "404 Not Found",
        "icon": "🔍",
        "severity": "warning",
        "osi_layer": 7,
        "protocol": "HTTP",
        "status_code": 404,
        "description": "The server is reachable and working, but the requested resource doesn't exist "
                       "at the specified URL. The server returns a 404 status code.",
        "browser_display": "404 Not Found — default or custom error page",
        "systems_affected": ["Web browsers", "API clients", "Search engines"],
        "real_world_impact": "Users can't find the page they're looking for. Bad for SEO.",
        "retry_mechanism": "Browsers do NOT retry 404 — the resource definitively doesn't exist. "
                          "Search engines remove 404 pages from their index.",
        "educational_explanation": (
            "The 404 Not Found status code means the server understood the request "
            "but the specific resource (URL path) doesn't exist. "
            "Common causes: broken links, deleted pages, mistyped URLs, "
            "or files moved without redirects. "
            "The server should redirect users to a relevant page or search instead."
        ),
        "packet_flow": "Client sends GET /nonexistent → Server returns 404 + error page",
        "retry_count": 0,
        "recovery_time": "Admin must restore the page or set up a redirect",
        "osi_layer_detail": 7,
    },
    {
        "id": "http_403",
        "name": "403 Forbidden",
        "icon": "🚫",
        "severity": "error",
        "osi_layer": 7,
        "protocol": "HTTP",
        "status_code": 403,
        "description": "The server understood the request but refuses to authorize it. "
                       "The client does not have permission to access the resource.",
        "browser_display": "403 Forbidden — 'You don't have permission to access this resource'",
        "systems_affected": ["Web browsers", "API clients", "Search engine crawlers"],
        "real_world_impact": "Access denied. The resource exists but the user can't see it.",
        "retry_mechanism": "No retry — the server explicitly denied access. "
                          "Retrying with the same credentials will get the same 403 response.",
        "educational_explanation": (
            "A 403 Forbidden response means 'I know who you are (or don't), "
            "and you're not allowed to access this.' "
            "This differs from 401 Unauthorized (which prompts for login). "
            "Common causes: directory listing disabled, IP blocked by .htaccess, "
            "file permissions wrong, or authentication required. "
            "403 is a permanent condition — retrying won't help unless credentials change."
        ),
        "packet_flow": "Client GET /admin → Server checks permissions → 403 Forbidden",
        "retry_count": 0,
        "recovery_time": "Must obtain proper permissions or authenticate",
        "osi_layer_detail": 7,
    },
    {
        "id": "http_500",
        "name": "500 Internal Server Error",
        "icon": "💥",
        "severity": "error",
        "osi_layer": 7,
        "protocol": "HTTP",
        "status_code": 500,
        "description": "The server encountered an unexpected condition that prevented it from "
                       "fulfilling the request. This is a generic 'something went wrong on the server' error.",
        "browser_display": "500 Internal Server Error — 'The server encountered an error'",
        "systems_affected": ["Web browsers", "API clients"],
        "real_world_impact": "Service temporarily unavailable. Users see error page.",
        "retry_mechanism": "Depends on the application. Some browsers may retry. "
                          "API clients may retry with backoff. "
                          "The error may be transient (code bug) or persistent (config error).",
        "educational_explanation": (
            "The 500 Internal Server Error is the most generic HTTP error. "
            "It means 'something broke on our end, and we don't know exactly what.' "
            "Common causes: uncaught exceptions in application code, "
            "database connection failures, misconfigured server software, "
            "memory exhaustion, or file permission issues. "
            "Server administrators check error logs to find the actual cause."
        ),
        "packet_flow": "Client request → Server processes → Exception → 500 returned to client",
        "retry_count": "User-driven (refresh page) or automatic (client retry)",
        "recovery_time": "Minutes to hours — developer must fix the bug",
        "osi_layer_detail": 7,
    },
    {
        "id": "http_502",
        "name": "502 Bad Gateway",
        "icon": "🌐",
        "severity": "error",
        "osi_layer": 7,
        "protocol": "HTTP",
        "status_code": 502,
        "description": "The server acting as a gateway or proxy received an invalid response "
                       "from the upstream server. The upstream server is down, misbehaving, "
                       "or unreachable.",
        "browser_display": "502 Bad Gateway — 'The server received an invalid response from upstream'",
        "systems_affected": ["Web browsers", "API clients", "CDN edges", "Load balancers"],
        "real_world_impact": "Website appears down even if the origin server might be working.",
        "retry_mechanism": "CDNs and load balancers retry the upstream server. "
                          "If the upstream is down, they may retry 2-3 times before returning 502. "
                          "Browser may retry on page refresh.",
        "educational_explanation": (
            "A 502 Bad Gateway appears when a proxy (like Nginx, Cloudflare, AWS ALB) "
            "sends a request to an upstream server and gets back an unparseable or error response. "
            "Common causes: the upstream server crashed, the upstream returns a malformed response, "
            "network connectivity between proxy and upstream is broken, "
            "or the upstream takes too long and the proxy times out."
        ),
        "packet_flow": "Client → CDN/Proxy → [Upstream Server Down/Error] → 502 Bad Gateway",
        "retry_count": "2-3 (CDN/proxy retries)",
        "recovery_time": "Minutes — must fix the upstream server",
        "osi_layer_detail": 7,
    },
    {
        "id": "http_503",
        "name": "503 Service Unavailable",
        "icon": "🔧",
        "severity": "error",
        "osi_layer": 7,
        "protocol": "HTTP",
        "status_code": 503,
        "description": "The server is temporarily unable to handle the request due to "
                       "overload or maintenance. Unlike 500, this is a temporary condition.",
        "browser_display": "503 Service Unavailable — 'The service is temporarily unavailable'",
        "systems_affected": ["Web browsers", "API clients", "All users"],
        "real_world_impact": "Temporary outage. Service is expected to be restored.",
        "retry_mechanism": "Browsers may retry with Retry-After header. "
                          "Load balancers stop sending traffic to the affected server. "
                          "Autoscaling groups may launch new instances.",
        "educational_explanation": (
            "503 Service Unavailable means the server is temporarily overloaded or under maintenance. "
            "The server may include a Retry-After header suggesting when to retry. "
            "Common causes: too many concurrent users (traffic spike), "
            "scheduled maintenance, cloud autoscaler provisioning new instances, "
            "or rate limiting. Unlike 500 (code bug) or 502 (upstream failure), "
            "503 is often expected and planned."
        ),
        "packet_flow": "Client request → Server at capacity → 503 + Retry-After header",
        "retry_count": "Client retries after Retry-After period",
        "recovery_time": "Minutes to hours (autoscaling) or until maintenance completes",
        "osi_layer_detail": 7,
    },
    {
        "id": "gateway_timeout",
        "name": "504 Gateway Timeout",
        "icon": "⏱️",
        "severity": "error",
        "osi_layer": 7,
        "protocol": "HTTP",
        "status_code": 504,
        "description": "The server acting as a gateway or proxy did not receive a timely response "
                       "from the upstream server within the configured timeout period.",
        "browser_display": "504 Gateway Timeout — 'The server didn't respond in time'",
        "systems_affected": ["Web browsers", "API clients", "Proxy/CDN users"],
        "real_world_impact": "Request fails. The upstream server is too slow to respond.",
        "retry_mechanism": "The proxy timed out waiting for upstream. "
                          "Client can retry the request (idempotent methods only). "
                          "The upstream might recover and respond normally on retry.",
        "educational_explanation": (
            "504 Gateway Timeout is closely related to 502. While 502 means the upstream "
            "returned an invalid response, 504 means the upstream didn't respond AT ALL "
            "within the timeout window (usually 30-60 seconds for web servers, "
            "but as low as 5 seconds for API gateways). "
            "Common causes: slow database queries, unresponsive application, "
            "or network congestion between proxy and upstream."
        ),
        "packet_flow": "Client → Proxy → [Upstream slow/no response] → Timeout → 504",
        "retry_count": "Client can retry (may succeed if upstream recovers)",
        "recovery_time": "Variable — depends on what's causing the slowness",
        "osi_layer_detail": 7,
    },
]

# ---------------------------------------------------------------------------
# 7. NAT FAILURES
# ---------------------------------------------------------------------------
NAT_FAILURES = [
    {
        "id": "port_exhaustion",
        "name": "NAT Port Exhaustion",
        "icon": "🔢",
        "severity": "error",
        "osi_layer": 3,
        "protocol": "NAT",
        "description": "The NAT gateway runs out of available port numbers to map internal connections. "
                       "Each NAT mapping consumes a unique port. With ~65,535 ports per IP, "
                       "heavy usage can exhaust this pool.",
        "error_code": "NAT port allocation failure / Cannot assign requested address (EADDRNOTAVAIL)",
        "browser_display": "ERR_CONNECTION_TIMED_OUT or unexplained connection failures",
        "systems_affected": ["All outbound connections from the NAT'd network"],
        "real_world_impact": "New outbound connections fail randomly. Existing connections are fine. "
                             "Heavy users (Torrenting, scraping, many API calls) hit this first.",
        "retry_mechanism": "TCP retries until ports become available. "
                          "Applications get EADDRNOTAVAIL errors. "
                          "Ports are released after TCP TIME_WAIT (~60s on Linux) or NAT timeout.",
        "educational_explanation": (
            "NAT (Network Address Translation) allows multiple devices to share a single public IP. "
            "Each outbound connection creates a NAT mapping: [Private IP:Private Port] → [Public IP:Public Port]. "
            "The public port is a 16-bit number (0-65535), and many are reserved (0-1023). "
            "That leaves ~64,000 ports. With thousands of devices making many connections each, "
            "ports get exhausted. TCP's TIME_WAIT state keeps ports occupied for ~60 seconds "
            "after connection close. Solutions: more public IPs, carrier-grade NAT (CGNAT), "
            "or IPv6."
        ),
        "packet_flow": "Internal client → NAT Gateway [No ports available!] → Connection fails",
        "retry_count": "3-6 (TCP retries) — all fail until ports free up",
        "recovery_time": "Seconds to minutes (TIME_WAIT expiry) or need more public IPs",
        "related_http_error": "Various — 502, 504, or unexplained failures",
    },
    {
        "id": "nat_timeout",
        "name": "NAT Translation Timeout — Stale Mapping",
        "icon": "⏳",
        "severity": "warning",
        "osi_layer": 3,
        "protocol": "NAT",
        "description": "The NAT gateway removes the port mapping for an idle connection. "
                       "When the internal device sends data again, the NAT has 'forgotten' the mapping, "
                       "causing the external server to receive packets from an unexpected source.",
        "error_code": "NAT mapping expired / Broken connection after idle period",
        "browser_display": "ERR_CONNECTION_RESET (after long idle period, e.g., returning to a page)",
        "systems_affected": ["Long-lived TCP connections", "SSH sessions", "Database connections"],
        "real_world_impact": "Active connections break after idle periods. Users must refresh or reconnect.",
        "retry_mechanism": "TCP tries to continue but receives RST or no response. "
                          "Application must re-establish the connection. "
                          "TCP keepalive can prevent timeout by sending periodic probes.",
        "educational_explanation": (
            "NAT gateways have finite memory for connection mappings. "
            "To manage resources, they expire idle mappings after a timeout period "
            "(typically 30-300 seconds for UDP, 5-30 minutes for TCP). "
            "If you step away from your computer for a while and come back, "
            "the NAT may have forgotten your connection. The server sends data back, "
            "the NAT doesn't recognize the mapping and drops the packet. "
            "TCP keepalive packets can prevent this by sending periodic empty packets."
        ),
        "packet_flow": "Active connection → [Idle period] → NAT removes mapping → Data arrives → RST/Drop",
        "retry_count": "0 — the mapping is gone, must reconnect",
        "recovery_time": "Must re-establish the connection (refresh/reconnect)",
        "related_http_error": "ERR_CONNECTION_RESET (browser), 502 (API)",
    },
    {
        "id": "session_expiration",
        "name": "NAT Session Expiration — Full Cleanup",
        "icon": "🧹",
        "severity": "warning",
        "osi_layer": 3,
        "protocol": "NAT",
        "description": "The NAT gateway performs a full session table cleanup, removing ALL mappings. "
                       "This happens during device reboot, firmware update, "
                       "or when the NAT device runs out of memory.",
        "error_code": "NAT table flush / All connections dropped",
        "browser_display": "All tabs stop working — 'No Internet' / all pages fail",
        "systems_affected": ["All devices behind the NAT", "All active connections"],
        "real_world_impact": "Total loss of connectivity for all devices until new connections are established.",
        "retry_mechanism": "All applications must re-establish connections. "
                          "Operating systems automatically retry TCP connections. "
                          "Browsers show 'No Internet' until connections recover.",
        "educational_explanation": (
            "NAT gateways (home routers) maintain a session table of all active connections. "
            "If the router crashes, reboots, or runs out of memory, it loses the entire table. "
            "Every active connection is broken simultaneously. "
            "Clients don't know the NAT table was cleared — they keep sending data, "
            "the NAT drops it because it has no mapping. "
            "The client eventually times out and reconnects. "
            "This feels like a brief internet outage followed by everything recovering."
        ),
        "packet_flow": "NAT Router restarts → [Table empty] → ALL packets dropped → Clients reconnect",
        "retry_count": "TCP retries → eventual timeout → reconnect",
        "recovery_time": "Seconds to minutes — all devices must re-establish connections",
        "related_http_error": "All requests fail temporarily",
    },
]

# ---------------------------------------------------------------------------
# Combined data and helpers
# ---------------------------------------------------------------------------
FAILURE_CATEGORIES = [
    {"id": "dns", "name": "DNS Failures", "icon": "🌐", "failures": DNS_FAILURES},
    {"id": "tcp", "name": "TCP Failures", "icon": "🤝", "failures": TCP_FAILURES},
    {"id": "tls", "name": "TLS Failures", "icon": "🔒", "failures": TLS_FAILURES},
    {"id": "firewall", "name": "Firewall Blocks", "icon": "🛡️", "failures": FIREWALL_FAILURES},
    {"id": "network", "name": "Network Failures", "icon": "🌍", "failures": NETWORK_FAILURES},
    {"id": "http", "name": "HTTP Errors", "icon": "📄", "failures": HTTP_FAILURES},
    {"id": "nat", "name": "NAT Failures", "icon": "🔄", "failures": NAT_FAILURES},
]


def get_all_failure_categories() -> List[Dict[str, Any]]:
    """Get all failure categories with their failure scenarios."""
    return FAILURE_CATEGORIES


def get_failure_category(category_id: str) -> Dict[str, Any]:
    """Get a specific failure category by ID."""
    for cat in FAILURE_CATEGORIES:
        if cat["id"] == category_id:
            return cat
    return {}


def get_failure_scenario(category_id: str, failure_id: str) -> Dict[str, Any]:
    """Get a specific failure scenario within a category."""
    category = get_failure_category(category_id)
    for failure in category.get("failures", []):
        if failure["id"] == failure_id:
            return failure
    return {}


def get_osi_layer_failures(osi_layer: int) -> List[Dict[str, Any]]:
    """Get all failures for a specific OSI layer."""
    failures = []
    for cat in FAILURE_CATEGORIES:
        for failure in cat["failures"]:
            if failure.get("osi_layer") == osi_layer:
                failures.append(failure)
    return failures


def get_severity_failures(severity: str) -> List[Dict[str, Any]]:
    """Get all failures for a specific severity level."""
    failures = []
    for cat in FAILURE_CATEGORIES:
        for failure in cat["failures"]:
            if failure.get("severity") == severity:
                failures.append(failure)
    return failures


def simulate_packet_drop(domain: str) -> Dict[str, Any]:
    """Simulate a packet drop scenario for a specific domain."""
    return {
        "domain": domain,
        "simulation_type": "packet_drop",
        "description": (
            f"Simulating packet drop for {domain}. Packets are being transmitted but "
            "some are lost in transit. TCP will detect the loss via duplicate ACKs "
            "and trigger retransmission."
        ),
        "phases": [
            {
                "phase": 1,
                "name": "Normal Transmission",
                "icon": "📤",
                "description": "Packets are flowing normally between client and server.",
                "packets_sent": 10,
                "packets_lost": 0,
                "latency_ms": 30,
            },
            {
                "phase": 2,
                "name": "Packet Loss Event",
                "icon": "💔",
                "description": "A burst of packets is dropped due to congestion or faulty hardware. "
                              "The sender doesn't receive ACKs for the lost packets.",
                "packets_sent": 10,
                "packets_lost": 3,
                "latency_ms": 30,
            },
            {
                "phase": 3,
                "name": "TCP Detects Loss (Duplicate ACKs)",
                "icon": "🔄",
                "description": "The sender receives 3 duplicate ACKs for the same sequence number, "
                              "triggering fast retransmit. TCP assumes packet loss = congestion.",
                "packets_sent": 5,
                "packets_lost": 0,
                "latency_ms": 50,
            },
            {
                "phase": 4,
                "name": "Retransmission + Congestion Control",
                "icon": "🔁",
                "description": "TCP retransmits the lost packets and reduces its congestion window. "
                              "The sending rate drops by 50%, recovering slowly over time.",
                "packets_sent": 3,
                "packets_lost": 0,
                "latency_ms": 60,
            },
            {
                "phase": 5,
                "name": "Recovery",
                "icon": "✅",
                "description": "TCP congestion window grows back (slow start / congestion avoidance). "
                              "Throughput returns to normal levels.",
                "packets_sent": 10,
                "packets_lost": 0,
                "latency_ms": 30,
            },
        ],
        "total_packets_sent": 38,
        "total_packets_lost": 3,
        "loss_percentage": 7.9,
        "performance_impact": "~50% throughput reduction during recovery period (≈500ms)",
        "educational_note": (
            "TCP's congestion control is why even small packet loss (1-2%) "
            "can cause significant performance degradation. "
            "Each packet loss event cuts the sending rate in half."
        ),
    }


def generate_failure_summary(url: str, domain: str = None) -> Dict[str, Any]:
    """Generate a comprehensive failure simulation response for a URL."""
    try:
        return {
            "url": url,
            "domain": domain or url,
            "categories": get_all_failure_categories(),
            "total_failure_scenarios": sum(len(cat["failures"]) for cat in FAILURE_CATEGORIES),
            "packet_drop_simulation": simulate_packet_drop(domain or url),
            "summary": (
                f"The Failure Simulation Engine provides educational explanations for "
                f"why internet communication fails. It covers 7 categories with "
                f"{sum(len(cat['failures']) for cat in FAILURE_CATEGORIES)} distinct failure scenarios. "
                f"Each scenario explains what happened, why it happened, which protocol failed, "
                f"which OSI layer was affected, and how real systems react including retry mechanisms."
            ),
        }
    except Exception as e:
        app_logger.error(f"Failure simulation error: {str(e)}")
        raise
