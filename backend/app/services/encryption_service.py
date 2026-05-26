"""
PacketVerse - Encryption Educational Service
Provides detailed explanations of cryptographic concepts used in TLS/HTTPS:
symmetric encryption, asymmetric encryption, session keys, digital signatures,
and the browser trust chain.
"""
from typing import Dict, Any, List
from app.core.logger import app_logger


ENCRYPTION_EDUCATION = {
    "symmetric": {
        "title": "Symmetric Encryption",
        "icon": "🔑",
        "definition": (
            "Symmetric encryption uses the same secret key for both encryption and decryption. "
            "It's like a locked box where the same key both locks and unlocks it. "
            "Both the sender and receiver must share the same key beforehand."
        ),
        "how_it_works": [
            "The sender uses a secret key and an encryption algorithm (e.g., AES) to transform "
            "plaintext into ciphertext (gibberish).",
            "The ciphertext is transmitted over the network — anyone can see it, but it's meaningless.",
            "The receiver uses the same secret key and the corresponding decryption algorithm "
            "to recover the original plaintext.",
        ],
        "algorithms": [
            {"name": "AES-256", "key_size": 256, "type": "Block cipher", "security": "Very strong",
             "description": "Advanced Encryption Standard. The industry standard for symmetric encryption. "
                            "Used by the US government for classified information."},
            {"name": "ChaCha20", "key_size": 256, "type": "Stream cipher", "security": "Very strong",
             "description": "Designed by Daniel Bernstein. Faster than AES on devices without hardware AES support. "
                            "Used by Google for HTTPS on mobile devices."},
            {"name": "AES-128", "key_size": 128, "type": "Block cipher", "security": "Strong",
             "description": "Same as AES-256 but with 128-bit key. Still secure for all practical purposes. "
                            "128-bit keys would take billions of years to brute force."},
        ],
        "strength": (
            "Symmetric encryption is extremely fast and suitable for encrypting large amounts of data. "
            "The security depends on the key size: each additional bit doubles the number of possible keys."
        ),
        "weakness": (
            "The main challenge is key distribution — how do you securely share the secret key "
            "with the other party without an attacker intercepting it? "
            "This is solved using asymmetric encryption or Diffie-Hellman key exchange."
        ),
        "use_in_tls": (
            "After the TLS handshake establishes session keys, all application data "
            "(HTTP requests, responses, cookies, form data) is encrypted using "
            "AES-GCM or ChaCha20-Poly1305 symmetric encryption."
        ),
        "visual_analogy": (
            "🔑[Same Key] → 📄[Plaintext] → 🔒[AES Encrypt] → 🔐[Ciphertext on Wire] "
            "→ 🔓[AES Decrypt] → 📄[Plaintext] ← 🔑[Same Key]"
        ),
    },
    "asymmetric": {
        "title": "Asymmetric Encryption (Public Key Cryptography)",
        "icon": "🔐",
        "definition": (
            "Asymmetric encryption uses a pair of mathematically linked keys: a public key (shared openly) "
            "and a private key (kept secret). Data encrypted with one key can only be decrypted by the other. "
            "It's like a mailbox: anyone can drop a letter through the slot (public key), "
            "but only the owner has the key to open it (private key)."
        ),
        "how_it_works": [
            "Each party generates a key pair: a public key (shared with everyone) and a private key (kept secret).",
            "To send a secure message: encrypt with the recipient's public key. Only the recipient's private key can decrypt.",
            "To create a digital signature: encrypt a hash with YOUR private key. Anyone with your public key can verify it was you.",
        ],
        "algorithms": [
            {"name": "RSA", "key_sizes": "2048, 3072, 4096 bits", "security": "Strong",
             "description": "Rivest-Shamir-Adleman. The most widely used asymmetric algorithm. "
                            "Based on the mathematical difficulty of factoring large prime numbers. "
                            "2048-bit is the minimum recommended key size."},
            {"name": "ECDSA", "key_sizes": "256, 384, 521 bits", "security": "Very strong",
             "description": "Elliptic Curve Digital Signature Algorithm. Provides equivalent security "
                            "to RSA with much smaller key sizes (256-bit ECC ≈ 3072-bit RSA). "
                            "Faster and more efficient than RSA."},
            {"name": "EdDSA", "key_sizes": "256, 512 bits", "security": "Very strong",
             "description": "Edwards-curve Digital Signature Algorithm (Ed25519, Ed448). "
                            "Modern, fast, and constant-time (resistant to timing attacks). "
                            "Gaining popularity as a replacement for ECDSA."},
        ],
        "strength": (
            "Solves the key distribution problem — the public key can be openly shared. "
            "Enables digital signatures for authentication and non-repudiation."
        ),
        "weakness": (
            "Much slower than symmetric encryption (100-1000x slower). "
            "Not practical for encrypting large amounts of data. "
            "This is why TLS uses asymmetric encryption only for the handshake and "
            "switches to symmetric encryption for actual data."
        ),
        "use_in_tls": (
            "The server's public key is embedded in its TLS certificate. "
            "During the handshake, the server proves its identity by digitally signing "
            "messages with its private key. The client uses the server's public key to verify. "
            "In TLS 1.2, the client encrypts the Pre-Master Secret with the server's public key. "
            "In TLS 1.3, ECDHE key exchange is used instead."
        ),
        "visual_analogy": (
            "🔑[Public Key] → 📄[Plaintext] → 🔒[RSA Encrypt] → 🔐[Ciphertext] "
            "→ 🔓[RSA Decrypt] → 📄[Plaintext] ← 🔑[Private Key]"
        ),
    },
    "digital_signatures": {
        "title": "Digital Signatures",
        "icon": "✍️",
        "definition": (
            "A digital signature is a mathematical scheme for verifying the authenticity and "
            "integrity of digital messages. It's like a handwritten signature but much more secure."
        ),
        "how_it_works": [
            "Signing: The signer creates a hash of the message, then encrypts the hash "
            "with their private key to create the signature.",
            "Verification: The verifier decrypts the signature using the signer's public key "
            "to get the original hash. They also compute the hash of the received message. "
            "If the hashes match, the signature is valid.",
        ],
        "properties": [
            "Authentication — proves who created the signature (only the private key holder could have signed)",
            "Integrity — detects any tampering with the message after signing",
            "Non-repudiation — the signer cannot deny having signed the message",
        ],
        "use_in_tls": (
            "Certificate Authorities (CAs) digitally sign server certificates using their private keys. "
            "Your browser verifies the CA's signature using the CA's public key (pre-installed in your trust store). "
            "This is how the browser knows the certificate is legitimate."
        ),
    },
    "forward_secrecy": {
        "title": "Forward Secrecy (Perfect Forward Secrecy)",
        "icon": "🛡️",
        "definition": (
            "A property of key exchange protocols that ensures session keys are not compromised "
            "even if the server's long-term private key is later revealed."
        ),
        "how_it_works": [
            "Ephemeral Diffie-Hellman (DHE or ECDHE) generates a unique, temporary key pair "
            "for each TLS session. These ephemeral keys are created fresh for every connection "
            "and destroyed after the session ends.",
            "The session keys are derived from these ephemeral keys using a Key Derivation Function, "
            "NOT from the server's long-term private key stored in the certificate.",
            "After the session ends, the ephemeral keys are discarded. Even if an attacker records "
            "all traffic and later steals the server's long-term private key, they cannot decrypt "
            "past sessions because the ephemeral keys are gone forever.",
        ],
        "strength": (
            "Without forward secrecy: if an attacker records all encrypted traffic today and later "
            "steals the server's private key, they can decrypt ALL past sessions. "
            "With forward secrecy: past sessions remain secure even if the private key is compromised "
            "years later. TLS 1.3 mandates forward secrecy for all connections — it's not optional."
        ),
        "weakness": (
            "Slightly more computationally expensive than static key exchange (RSA key transport) "
            "because each session requires ephemeral key generation. However, with modern hardware, "
            "this overhead is negligible (typically < 1ms per connection)."
        ),
        "use_in_tls": "TLS 1.2 supports DHE/ECDHE cipher suites (prefix with 'DHE' or 'ECDHE'). TLS 1.3 mandates forward secrecy for all connections — static RSA key exchange is no longer allowed.",
    },
    "hash_functions": {
        "title": "Cryptographic Hash Functions",
        "icon": "🔢",
        "definition": (
            "A hash function takes any input and produces a fixed-size output (digest). "
            "It's a one-way function — you cannot reverse the output to find the input."
        ),
        "properties": [
            "Deterministic — same input always produces the same hash",
            "Fast to compute — generating a hash is quick",
            "Preimage resistant — given a hash, it's infeasible to find the original input",
            "Collision resistant — it's infeasible to find two different inputs with the same hash",
        ],
        "algorithms": [
            {"name": "SHA-256", "output_bits": 256, "use": "TLS 1.3 cipher suites",
             "description": "SHA-2 family. Used in TLS 1.3 for key derivation and Finished messages."},
            {"name": "SHA-384", "output_bits": 384, "use": "High-security TLS 1.2/1.3 suites",
             "description": "SHA-2 with larger output. Used with AES-256-GCM cipher suites."},
            {"name": "MD5", "output_bits": 128, "security": "broken",
             "description": "Broken — collisions can be found in seconds. Never use."},
            {"name": "SHA-1", "output_bits": 160, "security": "deprecated",
             "description": "Deprecated — collision attacks are practical. Browsers show warnings for SHA-1 certificates."},
        ],
        "use_in_tls": (
            "Hash functions are used throughout TLS: in the Finished message (to verify handshake integrity), "
            "in key derivation (PRF), in certificate signatures (the CA signs a hash of the certificate), "
            "and in HMAC for message authentication."
        ),
    },
}

ENCRYPTION_COMPARISON = {
    "comparison_table": [
        {
            "aspect": "Key Usage",
            "symmetric": "Same key for encryption and decryption",
            "asymmetric": "Two keys: public (encrypt) and private (decrypt)",
        },
        {
            "aspect": "Speed",
            "symmetric": "Very fast (1-10 GB/s with AES-NI hardware)",
            "asymmetric": "Slow (100-1000x slower than symmetric)",
        },
        {
            "aspect": "Key Size",
            "symmetric": "128-256 bits",
            "asymmetric": "2048-4096 bits (RSA) or 256 bits (ECC)",
        },
        {
            "aspect": "Security Basis",
            "symmetric": "Substitution-permutation network (AES) or stream cipher (ChaCha20)",
            "asymmetric": "Prime factorization (RSA) or elliptic curve discrete log (ECC)",
        },
        {
            "aspect": "Key Distribution",
            "symmetric": "Major challenge — must securely share the key beforehand",
            "asymmetric": "Trivial — public key can be openly shared",
        },
        {
            "aspect": "Use Case",
            "symmetric": "Bulk data encryption (file encryption, VPN, disk encryption)",
            "asymmetric": "Key exchange, digital signatures, certificate signing",
        },
        {
            "aspect": "TLS Role",
            "symmetric": "Encrypts all application data (HTTP requests/responses)",
            "asymmetric": "Certificate verification, key exchange during handshake",
        },
    ],
    "why_both_in_tls": (
        "TLS uses both types of encryption in a hybrid model: "
        "Asymmetric encryption (RSA/ECDSA) is used during the handshake for authentication and secure key exchange. "
        "Then symmetric encryption (AES/ChaCha20) takes over for all actual data transfer. "
        "This gives the best of both worlds: the convenient key exchange of asymmetric crypto "
        "and the high speed of symmetric crypto for bulk data."
    ),
}


def get_encryption_explanation() -> Dict[str, Any]:
    """Get comprehensive encryption explanation data."""
    return {
        "encryption_types": ENCRYPTION_EDUCATION,
        "comparison": ENCRYPTION_COMPARISON,
        "summary": (
            "Encryption is the process of encoding information so that only authorized parties "
            "can read it. TLS uses both symmetric encryption (for speed) and asymmetric encryption "
            "(for secure key exchange). Together, they provide the three pillars of secure communication: "
            "confidentiality, integrity, and authentication."
        ),
    }


def get_encryption_flow(domain: str) -> Dict[str, Any]:
    """Get step-by-step encryption flow for a domain."""
    return {
        "domain": domain,
        "flow_steps": [
            {
                "step": 1,
                "name": "Client connects to server (port 443)",
                "type": "connection",
                "icon": "🔌",
                "description": "TCP connection established to destination server on HTTPS port 443.",
            },
            {
                "step": 2,
                "name": "Server sends certificate with public key",
                "type": "asymmetric",
                "icon": "📜",
                "description": "Server presents its TLS certificate containing the public key. "
                               "Client verifies the certificate chain against trusted root CAs.",
            },
            {
                "step": 3,
                "name": "Client verifies certificate authenticity",
                "type": "asymmetric",
                "icon": "✅",
                "description": "Client checks the CA's digital signature on the certificate using "
                               "the CA's public key. Also checks expiration, domain match, and revocation.",
            },
            {
                "step": 4,
                "name": "Client generates Pre-Master Secret",
                "type": "symmetric",
                "icon": "🔑",
                "description": "Client generates a random Pre-Master Secret (TLS 1.2) or computes "
                               "a shared secret using ECDHE key exchange (TLS 1.3).",
            },
            {
                "step": 5,
                "name": "Both sides derive session keys",
                "type": "symmetric",
                "icon": "🔐",
                "description": "Both client and server independently derive identical session keys "
                               "using the Pre-Master Secret + Client Random + Server Random + PRF.",
            },
            {
                "step": 6,
                "name": "Symmetric encryption begins",
                "type": "symmetric",
                "icon": "🔒",
                "description": "All subsequent HTTP data is encrypted with AES-GCM or ChaCha20-Poly1305 "
                               "using the derived session keys. Application data is now private.",
            },
        ],
    }
