"""
PacketVerse - Validation Utilities
Production-grade validators for domains, URLs, and IP addresses.
"""
import re
from typing import Optional

# RFC 1035 compliant domain name pattern
# Allows subdomains like sub.example.com
DOMAIN_PATTERN = re.compile(
    r'^(?:[a-zA-Z0-9]'                # Start with alphanumeric
    r'(?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?'  # Middle chars (max 63 total)
    r'\.)'                             # Dot separator
    r'+[a-zA-Z]{2,}$'                  # TLD (at least 2 letters)
)

# Less strict but still safe domain pattern that catches most real domains
LOOSE_DOMAIN_PATTERN = re.compile(
    r'^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$'
)

# URL pattern to extract components
URL_PATTERN = re.compile(
    r'^(?:(?P<protocol>https?|ftp)://)?'     # Optional protocol
    r'(?:(?P<username>[^:]+)(?::(?P<password>[^@]+))?@)?'  # Optional auth
    r'(?P<host>[^:/?#]+)'                    # Host (domain or IP)
    r'(?::(?P<port>\d+))?'                   # Optional port
    r'(?P<path>/[^?#]*)?'                    # Optional path
    r'(?:\?(?P<query>[^#]*))?'               # Optional query string
    r'(?:#(?P<fragment>.*))?$'               # Optional fragment
)

# Check if a string is purely an IP address (not a domain)
IP_PATTERN = re.compile(r'^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$')


def validate_domain(domain: str) -> bool:
    """
    Validates whether the given string is a properly formatted domain name.
    Returns True if valid, False otherwise.

    Accepts:
    - Standard domains: google.com, api.github.com
    - Internationalized domains are not fully supported yet
    """
    if not domain or len(domain) > 253:
        return False

    # Strip trailing dot if present (FQDN format)
    domain = domain.rstrip('.')

    # First check if it's an IP address - those are valid for DNS too
    if IP_PATTERN.match(domain):
        parts = domain.split('.')
        return all(0 <= int(part) <= 255 for part in parts)

    # Validate as domain name
    return bool(LOOSE_DOMAIN_PATTERN.match(domain))


def validate_url(url: str) -> bool:
    """
    Validates whether the given string is a properly formatted URL.
    Returns True if valid, False otherwise.
    """
    if not url or len(url) > 2048:
        return False
    return bool(URL_PATTERN.match(url))


def parse_url(url: str) -> Optional[dict]:
    """
    Parses a URL into its components.
    Returns a dict with keys: protocol, domain, port, path, query, fragment
    Returns None if the URL cannot be parsed.

    Handles edge cases:
    - URLs without protocol (assumes https)
    - URLs with www prefix
    - URLs with authentication
    - URLs with ports
    """
    # Normalize: add https:// if no protocol specified
    if not url.startswith(('http://', 'https://', 'ftp://')):
        url = 'https://' + url

    match = URL_PATTERN.match(url)
    if not match:
        return None

    components = match.groupdict()

    # Default protocol to https if empty
    if not components['protocol']:
        components['protocol'] = 'https'

    # Set defaults
    domain = components['host'] or ''
    port = components.get('port')

    # Determine default port if not specified
    if not port:
        if components['protocol'] == 'https':
            port = '443'
        elif components['protocol'] == 'http':
            port = '80'
        elif components['protocol'] == 'ftp':
            port = '21'

    return {
        'protocol': components['protocol'],
        'domain': domain.lower(),
        'port': int(port) if port else 443,
        'path': components['path'] or '/',
        'query': components['query'] or '',
        'fragment': components['fragment'] or '',
        'full_url': url
    }
