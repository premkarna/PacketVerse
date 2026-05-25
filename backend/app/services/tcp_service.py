"""
PacketVerse - TCP Handshake & TLS Handshake Service
Generates educational step-by-step data for TCP 3-way handshake and TLS handshake.
"""
from typing import Dict, Any, List
from app.utils.validators import parse_url
from app.core.logger import app_logger


TCP_HANDSHAKE_STEPS = [
    {
        "step": 1,
        "flag": "SYN",
        "direction": "Client → Server",
        "description": (
            "The client (your browser) sends a TCP segment with the SYN (Synchronize) flag set. "
            "This is a request to establish a connection. The client chooses an initial sequence "
            "number (ISN) — a random 32-bit value — and sends it to the server."
        ),
        "seq_number": 1000,  # Example sequence number
        "ack_number": 0,
        "flag_details": "SYN=1, ACK=0, FIN=0, RST=0",
        "educational_note": (
            "The SYN flag signals 'I want to start a connection.' The sequence number is "
            "randomized to prevent TCP sequence prediction attacks."
        )
    },
    {
        "step": 2,
        "flag": "SYN-ACK",
        "direction": "Server → Client",
        "description": (
            "The server responds with SYN-ACK (Synchronize-Acknowledgment) flags set. "
            "It acknowledges the client's SYN by incrementing the client's sequence number by 1, "
            "and sends its own initial sequence number for the reverse direction."
        ),
        "seq_number": 5000,  # Example server sequence number
        "ack_number": 1001,  # Client's seq + 1
        "flag_details": "SYN=1, ACK=1, FIN=0, RST=0",
        "educational_note": (
            "SYN-ACK means 'I received your request, and I'm ready to talk. Here's my sequence number.' "
            "TCP connections are bidirectional — both sides track their own sequence numbers."
        )
    },
    {
        "step": 3,
        "flag": "ACK",
        "direction": "Client → Server",
        "description": (
            "The client sends an ACK (Acknowledgment) segment back to the server. "
            "It acknowledges the server's SYN by incrementing the server's sequence number by 1. "
            "After this step, the TCP connection is fully established and data transfer can begin."
        ),
        "seq_number": 1001,  # Incremented client seq
        "ack_number": 5001,  # Server's seq + 1
        "flag_details": "SYN=0, ACK=1, FIN=0, RST=0",
        "educational_note": (
            "ACK means 'Connection established!' Both sides have synchronized their sequence numbers. "
            "This 3-step process is why it's called the TCP three-way handshake."
        )
    }
]


TLS_HANDSHAKE_STEPS = [
    {
        "step": 1,
        "name": "ClientHello",
        "direction": "Client → Server",
        "description": (
            "The client sends a ClientHello message containing: the highest TLS version it supports "
            "(e.g., TLS 1.3), a list of supported cipher suites (e.g., TLS_AES_256_GCM_SHA384), "
            "a random 32-byte value (Client Random), and optional session ID for resumption."
        ),
        "protocol_version": "TLS 1.3",
        "educational_note": "The ClientHello announces what cryptographic capabilities the client has."
    },
    {
        "step": 2,
        "name": "ServerHello + Certificate",
        "direction": "Server → Client",
        "description": (
            "The server responds with: the chosen TLS version, the selected cipher suite, "
            "a random value (Server Random), and its digital certificate chain (including the "
            "server's public key, issuer, validity dates, and signature). "
            "For TLS 1.3, the server also sends its 'key share' for the key exchange."
        ),
        "protocol_version": "TLS 1.3",
        "educational_note": (
            "The server's certificate is issued by a Certificate Authority (CA). "
            "Your browser checks if this certificate is trusted before proceeding."
        )
    },
    {
        "step": 3,
        "name": "Certificate Verification",
        "direction": "Client (Browser)",
        "description": (
            "Your browser verifies the server's certificate: checks the digital signature using "
            "the CA's public key, validates that the certificate hasn't expired, confirms the "
            "domain name matches the certificate's Subject Alternative Names (SANs), and checks "
            "if the certificate has been revoked via CRL or OCSP."
        ),
        "protocol_version": "TLS 1.3",
        "educational_note": (
            "Certificate validation is critical for security. If validation fails, your browser "
            "shows a warning. This is why you see 'Your connection is not private' errors "
            "on sites with expired or self-signed certificates."
        )
    },
    {
        "step": 4,
        "name": "Key Exchange (Pre-Master Secret)",
        "direction": "Client → Server",
        "description": (
            "The client generates a Pre-Master Secret (a random 48-byte value), encrypts it with "
            "the server's public key (from the certificate), and sends it to the server. "
            "Both sides then derive the same session keys using the Pre-Master Secret, "
            "Client Random, and Server Random. In TLS 1.3, this uses Diffie-Hellman key exchange."
        ),
        "protocol_version": "TLS 1.3",
        "educational_note": (
            "The Pre-Master Secret is encrypted with the server's public key — only the server "
            "can decrypt it with its private key. This ensures that even if someone intercepts "
            "the message, they cannot derive the session keys."
        )
    },
    {
        "step": 5,
        "name": "Change Cipher Spec + Finished",
        "direction": "Client → Server",
        "description": (
            "The client sends a 'Change Cipher Spec' message indicating that all subsequent "
            "communication will be encrypted with the negotiated session keys. "
            "Then it sends a 'Finished' message encrypted with these keys — containing a "
            "hash of the entire handshake so far, proving the handshake wasn't tampered with."
        ),
        "protocol_version": "TLS 1.3",
        "educational_note": (
            "The Finished message is encrypted and authenticated. If a man-in-the-middle modified "
            "any handshake messages, the hash won't match and the connection is aborted."
        )
    },
    {
        "step": 6,
        "name": "Change Cipher Spec + Finished",
        "direction": "Server → Client",
        "description": (
            "The server also sends Change Cipher Spec and its encrypted Finished message. "
            "After this, the TLS handshake is complete. Both sides now have the same session keys "
            "and all subsequent application data is encrypted with these keys."
        ),
        "protocol_version": "TLS 1.3",
        "educational_note": (
            "TLS handshake complete! Your HTTPS connection is now secure. All HTTP data "
            "(URLs, cookies, form data) is encrypted using AES or ChaCha20 with the session keys. "
            "If an attacker intercepts the traffic, they'll only see gibberish."
        )
    }
]


def generate_tcp_handshake(url: str, dest_ip: str, port: int = None) -> Dict[str, Any]:
    """
    Generate educational TCP 3-way handshake data for a given URL.
    Also generates TLS handshake data for HTTPS URLs.
    """
    try:
        parsed = parse_url(url)
        domain = parsed["domain"] if parsed else url
        protocol = parsed["protocol"] if parsed else "https"
        effective_port = port or parsed.get("port", 443 if protocol == "https" else 80)
        is_secure = protocol == "https"

        result = {
            "domain": domain,
            "dest_ip": dest_ip,
            "port": effective_port,
            "protocol": protocol.upper(),
            "tcp_handshake": TCP_HANDSHAKE_STEPS,
            "handshake_summary": (
                f"TCP 3-way handshake with {domain} ({dest_ip}:{effective_port}): "
                f"SYN → SYN-ACK → ACK. Connection established in 3 messages."
            )
        }

        if is_secure:
            result["tls_handshake"] = TLS_HANDSHAKE_STEPS
            result["tls_summary"] = (
                f"TLS 1.3 handshake with {domain}: ClientHello → ServerHello+Cert → "
                f"Key Exchange → Finished. Secure encrypted session established."
            )

        return result

    except Exception as e:
        app_logger.error(f"TCP handshake service error: {str(e)}")
        raise
