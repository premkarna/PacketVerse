"""
PacketVerse - IP Address Utilities
Validation, classification, and utility functions for IP addresses.
"""
import socket
import ipaddress
from typing import Optional


def is_valid_ipv4(ip: str) -> bool:
    """Check if the given string is a valid IPv4 address."""
    try:
        ipaddress.IPv4Address(ip)
        return True
    except (ipaddress.AddressValueError, ValueError):
        return False


def is_valid_ipv6(ip: str) -> bool:
    """Check if the given string is a valid IPv6 address."""
    try:
        ipaddress.IPv6Address(ip)
        return True
    except (ipaddress.AddressValueError, ValueError):
        return False


def is_private_ip(ip: str) -> bool:
    """
    Check if an IP address belongs to a private/reserved range.
    Private ranges:
    - 10.0.0.0/8
    - 172.16.0.0/12
    - 192.168.0.0/16
    - 127.0.0.0/8 (loopback)
    """
    try:
        addr = ipaddress.IPv4Address(ip)
        return addr.is_private or addr.is_loopback
    except (ipaddress.AddressValueError, ValueError):
        return False


def is_public_ip(ip: str) -> bool:
    """Check if an IP address is a publicly routable address."""
    try:
        addr = ipaddress.IPv4Address(ip)
        return not (addr.is_private or addr.is_loopback or
                    addr.is_link_local or addr.is_multicast or
                    addr.is_reserved or addr.is_unspecified)
    except (ipaddress.AddressValueError, ValueError):
        return False


def ip_to_int(ip: str) -> Optional[int]:
    """Convert an IPv4 address string to its integer representation."""
    try:
        return int(ipaddress.IPv4Address(ip))
    except (ipaddress.AddressValueError, ValueError):
        return None


def int_to_ip(num: int) -> Optional[str]:
    """Convert an integer to its IPv4 address string representation."""
    try:
        return str(ipaddress.IPv4Address(num))
    except (ipaddress.AddressValueError, ValueError):
        return None


def get_ip_class(ip: str) -> str:
    """
    Return the class of an IPv4 address (A, B, C, D, E) based on its first octet.
    This is a legacy concept but useful for educational purposes.
    """
    try:
        first_octet = int(ip.split('.')[0])
        if 1 <= first_octet <= 126:
            return 'A'
        elif 128 <= first_octet <= 191:
            return 'B'
        elif 192 <= first_octet <= 223:
            return 'C'
        elif 224 <= first_octet <= 239:
            return 'D'
        elif 240 <= first_octet <= 254:
            return 'E'
        else:
            return 'Reserved'
    except (IndexError, ValueError):
        return 'Unknown'


def get_ip_geolocation(ip: str) -> dict:
    """
    Get approximate geolocation information for a public IP address.
    Uses a local database approach - returns structured data.
    Note: For production, integrate a GeoIP service like MaxMind.
    """
    # Placeholder for educational purposes
    # In production, integrate with a GeoIP database
    return {
        "ip": ip,
        "country": "Unknown",
        "city": "Unknown",
        "isp": "Unknown",
        "latitude": 0.0,
        "longitude": 0.0,
        "note": "GeoIP lookup requires MaxMind database integration"
    }


def reverse_dns_lookup(ip: str) -> Optional[str]:
    """
    Perform a reverse DNS lookup to find the hostname for an IP address.
    Returns the hostname or None if lookup fails.
    """
    try:
        hostname, _, _ = socket.gethostbyaddr(ip)
        return hostname
    except (socket.herror, socket.gaierror, Exception):
        return None


def get_ip_version(ip: str) -> Optional[int]:
    """Return the IP version (4 or 6) of the given address."""
    if is_valid_ipv4(ip):
        return 4
    if is_valid_ipv6(ip):
        return 6
    return None


def is_loopback(ip: str) -> bool:
    """Check if the IP is a loopback address (127.0.0.0/8)."""
    try:
        addr = ipaddress.IPv4Address(ip)
        return addr.is_loopback
    except (ipaddress.AddressValueError, ValueError):
        return False
