"""
PacketVerse - TLS & HTTPS Educational Service
Generates comprehensive educational data for TLS handshake visualization,
certificate validation, cipher suite explanations, and HTTPS protocol flow.
"""
from typing import Dict, Any, List, Optional
from app.core.logger import app_logger


TLS_VERSIONS = [
    {
        "version": "TLS 1.0",
        "year": 1999,
        "status": "deprecated",
        "description": "First TLS version, based on SSL 3.0. Uses CBC mode ciphers. "
                       "Vulnerable to BEAST, POODLE, and other attacks. Should not be used.",
        "security_level": "insecure",
        "recommended": False,
    },
    {
        "version": "TLS 1.1",
        "year": 2006,
        "status": "deprecated",
        "description": "Added protection against CBC padding attacks and improved IV handling. "
                       "Still vulnerable to modern attacks. Should not be used.",
        "security_level": "insecure",
        "recommended": False,
    },
    {
        "version": "TLS 1.2",
        "year": 2008,
        "status": "modern",
        "description": "Widely used secure version. Supports AEAD cipher suites (AES-GCM, ChaCha20-Poly1305), "
                       "SHA-256/SHA-384 hashing, and ECDHE key exchange. Currently the most deployed TLS version.",
        "security_level": "secure",
        "recommended": True,
    },
    {
        "version": "TLS 1.3",
        "year": 2018,
        "status": "latest",
        "description": "Major overhaul removing insecure features. Simplified handshake (1-RTT vs 2-RTT), "
                       "forward secrecy by default (every connection uses ephemeral keys), "
                       "removed static RSA/DH key exchange, removed RC4, 3DES, and CBC mode ciphers. "
                       "0-RTT mode allows faster resumption for returning visitors.",
        "security_level": "secure",
        "recommended": True,
    },
]

CIPHER_SUITES = [
    {
        "name": "TLS_AES_256_GCM_SHA384",
        "tls_version": "TLS 1.3",
        "encryption": "AES-256 in GCM mode",
        "key_size": 256,
        "hash": "SHA-384",
        "auth_tag_size": 128,
        "security_level": "high",
        "description": "The gold standard for TLS 1.3. AES-256 provides 256-bit symmetric encryption, "
                       "GCM provides authenticated encryption with integrity checking, "
                       "SHA-384 provides 384-bit hashing for key derivation.",
        "performance": "Fast with hardware AES-NI support",
    },
    {
        "name": "TLS_CHACHA20_POLY1305_SHA256",
        "tls_version": "TLS 1.3",
        "encryption": "ChaCha20 + Poly1305",
        "key_size": 256,
        "hash": "SHA-256",
        "auth_tag_size": 128,
        "security_level": "high",
        "description": "Designed by Daniel Bernstein. ChaCha20 is a stream cipher that's faster than AES "
                       "on mobile devices without hardware AES support. Poly1305 provides message authentication. "
                       "Used by Google for HTTPS on Android devices.",
        "performance": "Fast on mobile/embedded devices without AES-NI",
    },
    {
        "name": "TLS_AES_128_GCM_SHA256",
        "tls_version": "TLS 1.3",
        "encryption": "AES-128 in GCM mode",
        "key_size": 128,
        "hash": "SHA-256",
        "auth_tag_size": 128,
        "security_level": "medium",
        "description": "AES-128 provides 128-bit encryption which is still computationally infeasible "
                       "to break. Slightly faster than AES-256. GCM provides authenticated encryption.",
        "performance": "Fastest AES option",
    },
    {
        "name": "ECDHE-ECDSA-AES128-GCM-SHA256",
        "tls_version": "TLS 1.2",
        "encryption": "AES-128 in GCM mode",
        "key_size": 128,
        "hash": "SHA-256",
        "auth_tag_size": 128,
        "security_level": "high",
        "description": "Uses ECDHE for key exchange (forward secrecy) and ECDSA for server authentication. "
                       "AES-128-GCM provides authenticated encryption.",
        "performance": "Good balance of security and speed",
    },
    {
        "name": "ECDHE-RSA-AES256-GCM-SHA384",
        "tls_version": "TLS 1.2",
        "encryption": "AES-256 in GCM mode",
        "key_size": 256,
        "hash": "SHA-384",
        "auth_tag_size": 128,
        "security_level": "high",
        "description": "ECDHE key exchange with RSA server authentication. AES-256-GCM with SHA-384. "
                       "One of the strongest TLS 1.2 cipher suites.",
        "performance": "Moderate — larger key sizes mean more CPU usage",
    },
]

TLS_HANDSHAKE_STEPS_DETAILED = [
    {
        "step": 1,
        "phase": "hello",
        "name": "ClientHello",
        "direction": "Client → Server",
        "icon": "🟢",
        "description": (
            "The client initiates the handshake by sending a ClientHello message containing: "
            "the highest TLS version it supports (e.g., TLS 1.3), a list of supported cipher suites "
            "(e.g., TLS_AES_256_GCM_SHA384), a random 32-byte value called Client Random, "
            "and optionally session IDs or tickets for session resumption."
        ),
        "detail": (
            "The Client Random is critical — it ensures that even if the same connection is made "
            "multiple times, the session keys will be different each time. "
            "The client also sends its supported key exchange methods (e.g., elliptic curves for ECDHE)."
        ),
        "protocol_version": "TLS 1.3 (or negotiated)",
        "key_material": "Client Random (32 bytes)",
        "educational_note": (
            "The ClientHello announces the client's cryptographic capabilities to the server. "
            "This is like saying 'I speak TLS 1.3 and can use these security algorithms.' "
            "The server will choose the strongest mutually supported options."
        ),
        "packet_size_bytes": 250,
    },
    {
        "step": 2,
        "phase": "hello",
        "name": "ServerHello + Certificate",
        "direction": "Server → Client",
        "icon": "🔵",
        "description": (
            "The server responds with: the chosen TLS version, the selected cipher suite, "
            "a server-generated random value (Server Random), and its digital certificate chain. "
            "The certificate includes the server's public key, issuer (CA), validity period, "
            "subject name, and the CA's digital signature. In TLS 1.3, the server also sends "
            "its 'key share' for the Diffie-Hellman key exchange."
        ),
        "detail": (
            "The certificate chain typically includes: the server certificate (signed by a CA), "
            "intermediate CA certificates, and optionally the root CA certificate (which is usually "
            "trusted by default and not sent). The browser verifies each certificate in the chain "
            "up to a trusted root certificate stored in the browser's trust store."
        ),
        "protocol_version": "TLS 1.3 (or negotiated)",
        "key_material": "Server Random (32 bytes) + Server's Public Key (from cert)",
        "educational_note": (
            "The server's certificate is like a digital passport. It proves the server's identity "
            "and contains the public key needed for secure key exchange. "
            "Certificate Authorities (CAs) act like passport offices — they verify the server's identity "
            "before issuing a certificate."
        ),
        "packet_size_bytes": 1500,
    },
    {
        "step": 3,
        "phase": "validation",
        "name": "Certificate Verification",
        "direction": "Client (Browser)",
        "icon": "🟡",
        "description": (
            "The browser verifies the server's certificate through a multi-step validation process: "
            "1) Signature verification — checks the CA's digital signature using the CA's public key. "
            "2) Expiration check — validates the certificate is still within its validity period. "
            "3) Domain validation — confirms the hostname matches the certificate's Subject Alternative Names (SANs). "
            "4) Revocation check — queries CRL (Certificate Revocation List) or OCSP (Online Certificate Status Protocol). "
            "5) Chain validation — verifies the certificate chain up to a trusted root CA."
        ),
        "detail": (
            "Modern browsers use OCSP stapling where the server provides a timestamped OCSP response "
            "along with its certificate, reducing latency. Certificate Transparency logs also help "
            "detect mis-issued certificates. If any validation step fails, the browser shows a warning."
        ),
        "protocol_version": "TLS 1.2 / 1.3",
        "key_material": "CA Public Key (for signature verification)",
        "educational_note": (
            "Certificate validation is why you see padlock icons in your browser. "
            "If validation fails, the connection proceeds but the browser warns you. "
            "Self-signed certificates fail this validation because they aren't backed by a trusted CA."
        ),
        "packet_size_bytes": 0,  # Browser-side processing, no network packet
    },
    {
        "step": 4,
        "phase": "key_exchange",
        "name": "Key Exchange (Pre-Master Secret)",
        "direction": "Client → Server",
        "icon": "🟣",
        "description": (
            "The client generates key material and performs the key exchange: "
            "In TLS 1.2: the client generates a Pre-Master Secret (46 bytes), encrypts it with "
            "the server's public key (RSA encryption), and sends it to the server. "
            "In TLS 1.3: both sides use Ephemeral Diffie-Hellman (ECDHE) key exchange — "
            "the client combines its private key share with the server's public key share to "
            "compute the shared secret without ever transmitting the secret itself."
        ),
        "detail": (
            "Both sides then derive the same session keys using a Key Derivation Function (KDF) "
            "with inputs: Pre-Master Secret + Client Random + Server Random. "
            "The resulting session keys include: a client write key (for encrypting data to server), "
            "a server write key (for encrypting data to client), and initialization vectors (IVs). "
            "This is called the 'key schedule'."
        ),
        "protocol_version": "TLS 1.2 / 1.3",
        "key_material": "Pre-Master Secret → Master Secret → Session Keys",
        "educational_note": (
            "The brilliance of ECDHE key exchange: the shared secret is computed independently "
            "by both sides without ever sending it over the network. "
            "Even if an attacker intercepts every message, they cannot derive the session keys "
            "without the private keys. This is forward secrecy — past sessions can't be decrypted "
            "even if the server's private key is later compromised."
        ),
        "packet_size_bytes": 100,
    },
    {
        "step": 5,
        "phase": "finished",
        "name": "Change Cipher Spec + Finished (Client)",
        "direction": "Client → Server",
        "icon": "🟠",
        "description": (
            "The client sends two messages: 1) 'Change Cipher Spec' — a simple notification that "
            "all subsequent messages will be encrypted with the agreed session keys. "
            "2) 'Finished' — an encrypted message containing a hash (PRF/MAC) of the entire handshake "
            "so far. This proves to the server that the handshake messages weren't tampered with "
            "by a man-in-the-middle attacker."
        ),
        "detail": (
            "The Finished message is the first encrypted message. It uses the negotiated cipher suite "
            "and session keys. The server decrypts it and verifies the hash. "
            "If the hash doesn't match (e.g., because a MITM modified the ClientHello), "
            "the server aborts the connection with a bad_record_mac alert."
        ),
        "protocol_version": "TLS 1.2 / 1.3",
        "key_material": "Session Keys (now active)",
        "educational_note": (
            "Change Cipher Spec is a simple protocol switch — like flipping a switch from 'plain text' "
            "to 'encrypted'. From this point on, all data is encrypted and authenticated. "
            "The Finished message cryptographically binds the entire handshake together."
        ),
        "packet_size_bytes": 100,
    },
    {
        "step": 6,
        "phase": "finished",
        "name": "Change Cipher Spec + Finished (Server)",
        "direction": "Server → Client",
        "icon": "🟤",
        "description": (
            "The server also sends Change Cipher Spec and its own encrypted Finished message. "
            "The server's Finished message proves it possesses the correct private key "
            "(because it could derive the same session keys). "
            "After this, the TLS handshake is complete and secure application data transfer begins."
        ),
        "detail": (
            "Total TLS 1.3 handshake: 2 network round trips → ClientHello, ServerHello/Cert/KeyShare, "
            "ClientFinished, ServerFinished. After this, encrypted HTTP data flows. "
            "With TLS 1.3 0-RTT, returning visitors can send encrypted data immediately."
        ),
        "protocol_version": "TLS 1.2 / 1.3",
        "key_material": "Session Keys confirmed",
        "educational_note": (
            "TLS handshake complete! The encrypted tunnel is established using symmetric session keys. "
            "All subsequent HTTP data (URLs, cookies, form data, responses) is encrypted with AES, "
            "ChaCha20, or similar ciphers. An attacker sees only encrypted gibberish — they can't "
            "read the contents, modify them without detection, or impersonate either party."
        ),
        "packet_size_bytes": 100,
    },
]


CERTIFICATE_EXPLANATION = {
    "what_is_a_certificate": (
        "An SSL/TLS certificate is a digital document that binds a cryptographic public key "
        "to an organization or domain name. It's issued by a trusted third party called a "
        "Certificate Authority (CA). The certificate serves two purposes: "
        "(1) Identity verification — proving the server is who it claims to be, and "
        "(2) Key distribution — providing the server's public key for secure key exchange."
    ),
    "certificate_fields": [
        {
            "field": "Subject",
            "description": "The entity the certificate is issued to (domain name, organization, location)",
            "example": "CN = *.google.com, O = Google LLC, L = Mountain View, ST = California, C = US",
        },
        {
            "field": "Issuer",
            "description": "The Certificate Authority that issued and signed this certificate",
            "example": "CN = GTS CA 1C3, O = Google Trust Services LLC, C = US",
        },
        {
            "field": "Validity Period",
            "description": "Not-before and not-after dates defining when the certificate is valid",
            "example": "Valid from Feb 20, 2024 to May 20, 2024 (approximately 90 days)",
        },
        {
            "field": "Public Key",
            "description": "The server's public key for key exchange (RSA, ECDSA, or EdDSA)",
            "example": "ECDSA P-256 key (256-bit elliptic curve)",
        },
        {
            "field": "Signature Algorithm",
            "description": "The algorithm used by the CA to sign this certificate",
            "example": "sha256WithRSAEncryption or ecdsa-with-SHA384",
        },
        {
            "field": "Subject Alternative Names (SANs)",
            "description": "Additional domain names this certificate covers",
            "example": "*.google.com, google.com, *.youtube.com",
        },
        {
            "field": "Serial Number",
            "description": "Unique identifier assigned by the CA",
            "example": "6B:8C:22:1F:4A:9E:33:E0:11:45:2D:88:7D:9A:5C:EF",
        },
        {
            "field": "Key Usage",
            "description": "How the public key can be used (digital signature, key encipherment, etc.)",
            "example": "Digital Signature, Key Encipherment",
        },
        {
            "field": "Extended Key Usage",
            "description": "Specific purposes for the certificate",
            "example": "TLS Web Server Authentication, TLS Web Client Authentication",
        },
        {
            "field": "CRL/OCSP URLs",
            "description": "URLs for checking if the certificate has been revoked",
            "example": "http://crl.gts.google/pki/GTS1C3.crl",
        },
    ],
    "certificate_types": [
        {
            "type": "Domain Validation (DV)",
            "validation_level": "Basic",
            "description": "Only verifies domain ownership. The CA checks that you control the domain "
                           "(e.g., by email verification or DNS record). Fast and cheap — often free from Let's Encrypt.",
            "use_case": "Personal websites, blogs, small business sites",
            "trust_level": "Standard",
        },
        {
            "type": "Organization Validation (OV)",
            "validation_level": "Medium",
            "description": "Verifies domain ownership AND the organization's legal existence. "
                           "The CA checks business registration records to confirm the organization is legitimate.",
            "use_case": "Business websites, e-commerce stores, corporate portals",
            "trust_level": "High",
        },
        {
            "type": "Extended Validation (EV)",
            "validation_level": "Highest",
            "description": "The most rigorous validation. Requires legal documentation proving "
                           "the organization's identity, physical address, and operational status. "
                           "Browsers display the organization name in the address bar (green bar).",
            "use_case": "Financial institutions, major e-commerce, healthcare, government sites",
            "trust_level": "Highest — browser shows organization name",
        },
    ],
    "certificate_chain": [
        {
            "depth": 0,
            "type": "Server Certificate (Leaf)",
            "description": "The actual certificate for the domain. Contains the server's public key. "
                           "Signed by the intermediate CA using the intermediate's private key.",
            "trusted": True,
            "key_usage": "Digital Signature, Key Encipherment",
        },
        {
            "depth": 1,
            "type": "Intermediate CA Certificate",
            "description": "An intermediate Certificate Authority. Signed by the root CA. "
                           "Acts as a middleman — if the intermediate is compromised, "
                           "the root CA can revoke it without reissuing all leaf certificates.",
            "trusted": True,
            "key_usage": "Certificate Sign, CRL Sign",
        },
        {
            "depth": 2,
            "type": "Root CA Certificate",
            "description": "The root Certificate Authority. Self-signed (trusted by itself). "
                           "Pre-installed in your browser/OS trust store. "
                           "The root CA's private key is kept offline in a secure facility.",
            "trusted": True,
            "key_usage": "Certificate Sign, CRL Sign",
        },
    ],
    "revocation_methods": [
        {
            "method": "CRL (Certificate Revocation List)",
            "description": "A periodically published list of revoked certificate serial numbers. "
                           "The browser downloads and caches CRLs from URLs in the certificate. "
                           "Downside: CRLs can be large and slow to download.",
            "latency": "Hours to days",
        },
        {
            "method": "OCSP (Online Certificate Status Protocol)",
            "description": "Real-time certificate status checking. The browser queries the CA's "
                           "OCSP responder with the certificate's serial number and gets a "
                           "signed response saying 'good', 'revoked', or 'unknown'.",
            "latency": "Milliseconds (but adds a network request)",
        },
        {
            "method": "OCSP Stapling",
            "description": "The server fetches a timestamped OCSP response from the CA and 'staples' "
                           "it to the certificate during the TLS handshake. This eliminates the "
                           "browser's need to contact the CA directly, improving privacy and latency.",
            "latency": "None (included in handshake)",
        },
    ],
}

HTTPS_VS_HTTP = {
    "http": {
        "protocol": "HTTP",
        "port": 80,
        "encryption": "None — plain text",
        "integrity": "None — data can be modified in transit",
        "authentication": "None — server identity not verified",
        "privacy": "None — anyone can read the data",
        "padlock": "🔓 (Not secure)",
        "url_prefix": "http://",
        "description": "HyperText Transfer Protocol. Data is sent as plain text. "
                       "Anyone on the network (Wi-Fi hotspot, ISP, government) can read, modify, "
                       "or inject content into HTTP traffic. Should never be used for sensitive data.",
        "risks": [
            "Man-in-the-Middle attacks — attacker can read all data",
            "Session hijacking — attacker can steal cookies and impersonate you",
            "Content injection — ISPs can inject ads or malware",
            "No identity verification — you might be talking to a fake website",
        ],
    },
    "https": {
        "protocol": "HTTPS",
        "port": 443,
        "encryption": "AES-256, ChaCha20 (symmetric encryption)",
        "integrity": "Message Authentication Codes (MACs) detect tampering",
        "authentication": "X.509 certificates verify server identity via CAs",
        "privacy": "Full — data is encrypted end-to-end",
        "padlock": "🔒 (Secure)",
        "url_prefix": "https://",
        "description": "HTTP over TLS. All data is encrypted before transmission. "
                       "TLS provides three pillars of security: encryption (confidentiality), "
                       "authentication (identity verification), and integrity (tamper detection).",
        "benefits": [
            "End-to-end encryption — only client and server can read the data",
            "Server identity verification — certificate validates who you're talking to",
            "Data integrity — any tampering is detected and rejected",
            "Protection against eavesdropping, session hijacking, and content injection",
            "Required for HTTP/2 and HTTP/3",
            "Better search engine ranking (Google uses HTTPS as a ranking signal)",
        ],
    },
}


def get_tls_handshake_data() -> Dict[str, Any]:
    """Get detailed TLS handshake educational data."""
    return {
        "handshake_steps": TLS_HANDSHAKE_STEPS_DETAILED,
        "total_steps": len(TLS_HANDSHAKE_STEPS_DETAILED),
        "summary": (
            "The TLS handshake is a cryptographic protocol that establishes a secure "
            "communication channel between client and server. It involves: "
            "negotiating TLS version and cipher suite, authenticating the server via certificates, "
            "exchanging cryptographic keys, and establishing symmetric session keys for "
            "encrypted communication."
        ),
        "round_trips": "TLS 1.3: 1 round trip (1-RTT), TLS 1.2: 2 round trips (2-RTT)",
    }


def get_tls_versions_data() -> Dict[str, Any]:
    """Get TLS version comparison data."""
    return {
        "versions": TLS_VERSIONS,
        "recommended": "TLS 1.3",
        "minimum_acceptable": "TLS 1.2",
        "summary": (
            "Always use the highest TLS version supported by your server. "
            "TLS 1.3 provides the best security and performance with a simplified "
            "1-RTT handshake and mandatory forward secrecy."
        ),
    }


def get_cipher_suites_data() -> Dict[str, Any]:
    """Get cipher suite educational data."""
    return {
        "cipher_suites": CIPHER_SUITES,
        "recommended": "TLS_AES_256_GCM_SHA384",
        "summary": (
            "A cipher suite is a combination of key exchange, authentication, "
            "encryption, and hashing algorithms. The name tells you exactly what algorithms "
            "are used — for example, TLS_AES_256_GCM_SHA384 means: "
            "TLS (protocol) + AES-256 (encryption) + GCM (mode) + SHA-384 (hash)."
        ),
    }


def get_certificate_data() -> Dict[str, Any]:
    """Get certificate educational data."""
    return CERTIFICATE_EXPLANATION


def get_https_vs_http_data() -> Dict[str, Any]:
    """Get HTTP vs HTTPS comparison data."""
    return HTTPS_VS_HTTP


def get_encryption_concepts() -> Dict[str, Any]:
    """Get encryption concept explanations for the education flow."""
    return {
        "encryption_types": [
            {
                "type": "symmetric",
                "name": "Symmetric Encryption",
                "icon": "🔑",
                "description": (
                    "Uses the same key for both encryption and decryption. "
                    "Both parties must share the same secret key. "
                    "Very fast — used for bulk data encryption in TLS."
                ),
                "examples": ["AES-256", "ChaCha20", "3DES (insecure)"],
                "use_in_tls": "After the TLS handshake, all application data is encrypted "
                              "using symmetric encryption with the negotiated session keys.",
                "analogy": "A locked box where the same key both locks and unlocks it. "
                           "To send a message securely, you first need to securely deliver the key.",
                "key_size": "128 or 256 bits",
            },
            {
                "type": "asymmetric",
                "name": "Asymmetric Encryption (Public Key)",
                "icon": "🔐",
                "description": (
                    "Uses a pair of mathematically related keys: a public key (shared openly) "
                    "and a private key (kept secret). Data encrypted with the public key can "
                    "only be decrypted with the private key, and vice versa. "
                    "Much slower than symmetric encryption — used only for key exchange and signatures."
                ),
                "examples": ["RSA", "ECDSA", "EdDSA"],
                "use_in_tls": "Used during the TLS handshake for certificate signing and key exchange. "
                              "The server's public key (from its certificate) is used to encrypt "
                              "the pre-master secret (TLS 1.2) or for ECDHE key exchange (TLS 1.3).",
                "analogy": "A mailbox with a slot. Anyone can drop a letter through the slot "
                           "(public key), but only the mailbox owner has the key to open it (private key).",
                "key_size": "2048-4096 bits (RSA) or 256 bits (ECC)",
            },
        ],
        "session_key_generation": {
            "description": (
                "Session keys are symmetric keys generated specifically for one TLS session. "
                "They are derived from the Pre-Master Secret, Client Random, and Server Random "
                "using a cryptographically secure Key Derivation Function (KDF). "
                "Multiple session keys are created: one for encrypting client→server traffic, "
                "one for server→client traffic, and separate keys for MAC computation."
            ),
            "key_derivation_inputs": [
                "Pre-Master Secret (or ECDHE shared secret)",
                "Client Random (32 bytes — unique per connection)",
                "Server Random (32 bytes — unique per connection)",
            ],
            "key_derivation_process": "PRF (Pseudo-Random Function) → Master Secret → Key Expansion → Session Keys",
            "session_keys_created": [
                "Client Write Key — encrypts data from client to server",
                "Server Write Key — encrypts data from server to client",
                "Client Write IV — initialization vector for client→server",
                "Server Write IV — initialization vector for server→client",
            ],
            "forward_secrecy": (
                "With ECDHE key exchange, session keys are ephemeral — they are derived from "
                "temporary keys that are destroyed after the session ends. "
                "Even if the server's long-term private key is later compromised, "
                "past sessions cannot be decrypted. This is called Forward Secrecy."
            ),
        },
        "browser_trust_chain": {
            "description": (
                "Browser trust is established through a chain of trust: "
                "Your browser/OS ships with a pre-installed list of trusted Root CA certificates "
                "(called the Trust Store). When a server presents its certificate chain, "
                "the browser walks up the chain verifying each signature until it reaches "
                "a Root CA it trusts. This creates a verifiable chain of trust."
            ),
            "trust_anchors": [
                {
                    "name": "Mozilla NSS (Firefox)",
                    "cert_count": 140,
                    "description": "Mozilla maintains its own CA certificate store used by Firefox.",
                },
                {
                    "name": "Microsoft Root Program (Windows/Edge)",
                    "cert_count": 350,
                    "description": "Windows and Edge use Microsoft's root certificate program.",
                },
                {
                    "name": "Apple Root Store (Safari/macOS/iOS)",
                    "cert_count": 160,
                    "description": "Apple's root store used by Safari and iOS/macOS apps.",
                },
                {
                    "name": "Google Root Store (Chrome/Android)",
                    "cert_count": 150,
                    "description": "Chrome uses the platform's trust store (NSS on Linux, "
                                   "Root Store on Android).",
                },
            ],
            "validation_steps": [
                "Browser receives server certificate chain during TLS handshake",
                "Browser checks certificate is within its validity period (not expired)",
                "Browser verifies the domain name matches the certificate's SANs",
                "Browser verifies the CA's digital signature on each certificate",
                "Browser checks for revocation via CRL or OCSP",
                "Browser walks up the chain to find a trusted root CA",
                "If any step fails: browser shows a security warning",
            ],
        },
    }


def get_secure_packet_data(domain: str) -> Dict[str, Any]:
    """Get data for the secure packet transfer visualization."""
    return {
        "domain": domain,
        "encryption_process": [
            {
                "step": 1,
                "name": "Plaintext HTTP Data",
                "icon": "📄",
                "description": "The original HTTP request/response in plain text",
                "example": "GET / HTTP/1.1\\r\\nHost: google.com\\r\\nCookie: session=abc123",
                "state": "unencrypted",
            },
            {
                "step": 2,
                "name": "TLS Record Layer",
                "icon": "📦",
                "description": "The data is divided into TLS records (max 16KB each). "
                               "A TLS record header is added with content type, version, and length.",
                "example": "TLS Record: Content Type=Application Data, Version=TLS 1.3, Length=1460",
                "state": "encapsulated",
            },
            {
                "step": 3,
                "name": "Symmetric Encryption (AES/ChaCha20)",
                "icon": "🔒",
                "description": "The TLS record is encrypted using the session key with AES-GCM or "
                               "ChaCha20-Poly1305. This produces ciphertext and an authentication tag.",
                "example": "Encrypted bytes: 0x8A 0xF3 0x1C ... (binary, not human-readable)",
                "state": "encrypted",
            },
            {
                "step": 4,
                "name": "MAC Authentication Tag",
                "icon": "✅",
                "description": "An authentication tag (integrity check value) is appended. "
                               "This proves the data hasn't been modified in transit. "
                               "AEAD ciphers (GCM, Poly1305) combine encryption + auth in one step.",
                "example": "Auth Tag: 0x4D 0xA2 0x1B ... (16 bytes)",
                "state": "authenticated",
            },
            {
                "step": 5,
                "name": "TLS Record Transmission",
                "icon": "📤",
                "description": "The encrypted TLS record is passed to TCP for transmission. "
                               "The TCP layer treats it as opaque data — it doesn't know or care "
                               "that the data is encrypted.",
                "example": "TCP segment → IP packet → Ethernet frame → bits on wire",
                "state": "transmitted",
            },
            {
                "step": 6,
                "name": "Secure Tunnel Established",
                "icon": "🔐",
                "description": "The encrypted packet travels through the internet. "
                               "Even if intercepted, an attacker sees only ciphertext. "
                               "Only the intended recipient (with the session key) can decrypt it.",
                "example": "Attacker sees: [ TCP ][ IP ][ Encrypted TLS record — binary gibberish ]",
                "state": "secure_tunnel",
            },
        ],
        "https_protocol_flow": [
            {
                "step": 1,
                "name": "User enters https:// URL",
                "icon": "🔍",
                "description": "Browser detects HTTPS protocol and knows to establish a TLS connection.",
            },
            {
                "step": 2,
                "name": "DNS Resolution",
                "icon": "🌐",
                "description": "Domain is resolved to an IP address (just like HTTP).",
            },
            {
                "step": 3,
                "name": "TCP Connection (Port 443)",
                "icon": "🤝",
                "description": "TCP 3-way handshake to port 443 (destination server).",
            },
            {
                "step": 4,
                "name": "TLS Handshake",
                "icon": "🔒",
                "description": "TLS handshake: ClientHello → ServerHello + Certificate → Key Exchange → Finished. "
                               "Encrypted session keys are established.",
            },
            {
                "step": 5,
                "name": "Encrypted HTTP Request",
                "icon": "📤",
                "description": "HTTP request is encrypted with session keys and sent over TCP. "
                               "The encryption ensures confidentiality and integrity.",
            },
            {
                "step": 6,
                "name": "Server Decrypts & Processes",
                "icon": "🖥️",
                "description": "Server uses its session key to decrypt the request, processes it, "
                               "and generates the response.",
            },
            {
                "step": 7,
                "name": "Encrypted HTTP Response",
                "icon": "📥",
                "description": "The HTTP response is encrypted by the server and sent back. "
                               "Your browser decrypts it using the session key.",
            },
            {
                "step": 8,
                "name": "Page Rendered Securely",
                "icon": "🔐",
                "description": "The green padlock icon confirms the connection is secure. "
                               "All data was encrypted end-to-end.",
            },
        ],
    }


def generate_tls_explanation(url: str, domain: str = None) -> Dict[str, Any]:
    """
    Generate a comprehensive TLS educational response for a given URL.
    Includes handshake data, certificate info, and encryption concepts.
    """
    try:
        return {
            "url": url,
            "domain": domain or url,
            "is_https": url.startswith("https://") if url else True,
            "handshake": get_tls_handshake_data(),
            "tls_versions": get_tls_versions_data(),
            "cipher_suites": get_cipher_suites_data(),
            "certificate": get_certificate_data(),
            "https_vs_http": get_https_vs_http_data(),
            "encryption_concepts": get_encryption_concepts(),
            "secure_packet": get_secure_packet_data(domain or url),
            "summary": (
                f"TLS (Transport Layer Security) secures communication between your browser "
                f"and {domain or url}. It provides encryption, authentication, and integrity. "
                f"The TLS handshake negotiates security parameters and establishes session keys. "
                f"Once complete, all data is encrypted end-to-end using AES or ChaCha20."
            ),
        }
    except Exception as e:
        app_logger.error(f"TLS service error: {str(e)}")
        raise
