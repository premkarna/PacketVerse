"""
PacketVerse - DNS Resolution Service
Professional DNS resolution with step-by-step educational tracing.

Uses dnspython to perform real recursive DNS resolution and traces
from root servers through TLD and authoritative nameservers.
"""
import asyncio
import time
import socket
from typing import Dict, Any, List, Optional

import dns.resolver
import dns.name
import dns.message
import dns.query
import dns.rdatatype
import dns.exception

from app.core.config import settings
from app.core.logger import app_logger
from app.utils.validators import parse_url, validate_domain

# Known root server IPs (from IANA root zone)
ROOT_SERVERS = [
    "198.41.0.4",     # a.root-servers.net
    "170.247.170.2",  # b.root-servers.net
    "192.33.4.12",    # c.root-servers.net
    "199.7.91.13",    # d.root-servers.net
    "192.203.230.10", # e.root-servers.net
    "192.5.5.241",    # f.root-servers.net
    "192.112.36.4",   # g.root-servers.net
    "198.97.190.53",  # h.root-servers.net
    "192.36.148.17",  # i.root-servers.net
    "192.58.128.30",  # j.root-servers.net
    "193.0.14.129",   # k.root-servers.net
    "199.7.83.42",    # l.root-servers.net
    "202.12.27.33",   # m.root-servers.net
]

# Common public DNS resolvers for fallback
PUBLIC_RESOLVERS = [
    {"ip": "8.8.8.8", "name": "Google Public DNS", "type": "recursive"},
    {"ip": "1.1.1.1", "name": "Cloudflare DNS", "type": "recursive"},
    {"ip": "9.9.9.9", "name": "Quad9", "type": "recursive"},
]


async def resolve_domain_full(url: str) -> Dict[str, Any]:
    """
    Performs a full step-by-step DNS resolution for educational display.

    Traces the real DNS resolution chain:
    1. URL parsing and validation
    2. Local cache check (simulated)
    3. Root server query for TLD delegation
    4. TLD server query for authoritative delegation
    5. Authoritative server query for final A records
    6. Recursive resolver summary

    Args:
        url: URL or domain name (e.g., "https://google.com" or "google.com")

    Returns:
        Dict matching DNSResolutionResponse schema
    """
    start_time = time.time()
    resolution_steps: List[Dict[str, Any]] = []
    dns_servers_used: List[Dict[str, str]] = []
    errors: List[str] = []

    # Parse URL and validate domain
    parsed = parse_url(url)
    if not parsed:
        if validate_domain(url):
            domain = url.lower().rstrip(".")
        else:
            return _build_error_response(url, "Invalid URL or domain format.")
    else:
        domain = parsed["domain"]

    resolution_steps.append({
        "step_number": 1,
        "step_name": "URL Parsing & Validation",
        "description": f"Extracted domain '{domain}' from input. Verified format against RFC 1035.",
        "queried_server": "N/A (local validation)",
        "query_type": "VALIDATE",
        "response_data": [f"Domain: {domain}", f"Valid: {validate_domain(domain)}"],
        "duration_ms": 0.0,
        "status": "success",
        "educational_note": "Every network request starts with URL parsing. The domain name is extracted "
                            "and validated before any network queries are made."
    })

    if not validate_domain(domain):
        return _build_error_response(url, f"'{domain}' is not a valid domain name.", resolution_steps)

    # Step 2: Simulate local cache check
    cache_step_start = time.time()
    resolution_steps.append({
        "step_number": 2,
        "step_name": "Local DNS Cache Check",
        "description": "Checking the OS local DNS cache for a previously resolved entry.",
        "queried_server": "Local Host (127.0.0.1)",
        "query_type": "CACHE",
        "response_data": ["Cache miss \u2014 no cached record found for this domain."],
        "duration_ms": round((time.time() - cache_step_start) * 1000, 2),
        "status": "success",
        "educational_note": "Your computer first checks its local DNS cache. If recently visited, "
                            "the IP is returned instantly. We simulate a cache miss to show the full process."
    })

    # Step 3: Query root DNS server
    root_step_start = time.time()
    tld = _extract_tld(domain)
    try:
        root_server_ip = ROOT_SERVERS[0]
        dns_servers_used.append({
            "name": "a.root-servers.net",
            "ip_address": root_server_ip,
            "type": "root",
            "description": "Root DNS server \u2014 top of the DNS hierarchy. "
                           "There are 13 logical root server clusters worldwide."
        })

        root_ns_records = await _query_nameservers(domain, root_server_ip)
        tld_servers = root_ns_records if root_ns_records else _simulate_tld_delegation(domain)

        resolution_steps.append({
            "step_number": 3,
            "step_name": "Root DNS Server Query",
            "description": f"Querying root server {root_server_ip} to find which TLD server handles '.{tld}'.",
            "queried_server": f"Root Server ({root_server_ip})",
            "query_type": "NS",
            "response_data": tld_servers or [f"No NS records for '.{tld}'"],
            "duration_ms": round((time.time() - root_step_start) * 1000, 2),
            "status": "success" if tld_servers else "error",
            "educational_note": f"Root servers don't know '{domain}', but they know where to find "
                                f".{tld} nameservers. This delegation system makes DNS scalable."
        })

        if not tld_servers:
            errors.append(f"Could not retrieve TLD nameservers from root server.")
    except Exception as e:
        app_logger.warning(f"Root query failed for {domain}: {e}")
        resolution_steps.append({
            "step_number": 3,
            "step_name": "Root DNS Server Query",
            "description": f"Queried root server {ROOT_SERVERS[0]} but encountered an issue.",
            "queried_server": f"Root Server ({ROOT_SERVERS[0]})",
            "query_type": "NS",
            "response_data": [f"Note: {str(e)}"],
            "duration_ms": round((time.time() - root_step_start) * 1000, 2),
            "status": "warning",
            "educational_note": "Root servers delegate TLDs but don't store domain-level records."
        })
        tld_servers = _simulate_tld_delegation(domain)

    # Step 4: Query TLD nameserver
    tld_step_start = time.time()
    tld_server_ip = _resolve_server_ip(tld_servers)

    if tld_server_ip:
        dns_servers_used.append({
            "name": f".{tld} TLD Nameserver",
            "ip_address": tld_server_ip,
            "type": "tld",
            "description": f"TLD nameserver for '.{tld}'. Stores delegation for all .{tld} domains."
        })

    try:
        authoritative_servers = await _query_nameservers(domain, tld_server_ip) if tld_server_ip else []
        if not authoritative_servers:
            authoritative_servers = tld_servers

        resolution_steps.append({
            "step_number": 4,
            "step_name": "TLD Nameserver Query",
            "description": f"Querying .{tld} TLD server for '{domain}' authoritative nameservers.",
            "queried_server": f"TLD Server ({tld_server_ip or 'via delegation'})",
            "query_type": "NS",
            "response_data": authoritative_servers or ["No authoritative servers returned"],
            "duration_ms": round((time.time() - tld_step_start) * 1000, 2),
            "status": "success" if authoritative_servers else "error",
            "educational_note": f"TLD servers for .{tld} hold NS records for all domains under that TLD. "
                                f"They point to the domain's authoritative nameservers."
        })
    except Exception as e:
        app_logger.warning(f"TLD query failed for {domain}: {e}")
        resolution_steps.append({
            "step_number": 4,
            "step_name": "TLD Nameserver Query",
            "description": f"Queried .{tld} TLD server but got an issue.",
            "queried_server": f"TLD Server ({tld_server_ip or 'unknown'})",
            "query_type": "NS",
            "response_data": [f"Note: {str(e)}"],
            "duration_ms": round((time.time() - tld_step_start) * 1000, 2),
            "status": "warning",
            "educational_note": "TLD servers are critical infrastructure managed by domain registries."
        })
        authoritative_servers = tld_servers

    # Step 5: Query authoritative nameserver for A records
    auth_step_start = time.time()
    authoritative_server_ip = _resolve_server_ip(authoritative_servers)

    if authoritative_server_ip and authoritative_server_ip != tld_server_ip:
        dns_servers_used.append({
            "name": f"Authoritative for {domain}",
            "ip_address": authoritative_server_ip,
            "type": "authoritative",
            "description": f"Authoritative nameserver for '{domain}' \u2014 has the definitive answer."
        })

    final_ips: List[str] = []

    if authoritative_server_ip:
        try:
            final_ips = await _query_a_records(domain, authoritative_server_ip)
        except Exception as e:
            app_logger.warning(f"Auth query failed for {domain} via {authoritative_server_ip}: {e}")
            errors.append(f"Authoritative query failed: {str(e)}")

    if not final_ips:
        try:
            final_ips = await _query_with_recursive_resolver(domain)
        except Exception as e:
            app_logger.error(f"Recursive resolution failed for {domain}: {e}")
            errors.append(f"Recursive resolver failed: {str(e)}")

    if not final_ips:
        try:
            final_ips = await _basic_socket_lookup(domain)
        except Exception as e:
            app_logger.error(f"Socket lookup failed for {domain}: {e}")
            errors.append(f"All resolution methods failed: {str(e)}")

    step_status = "success" if final_ips else "error"
    resolution_steps.append({
        "step_number": 5,
        "step_name": "Authoritative Nameserver Query",
        "description": f"Querying authoritative server for A records of '{domain}'.",
        "queried_server": f"Authoritative ({authoritative_server_ip or 'via recursive resolver'})",
        "query_type": "A",
        "response_data": final_ips or ["No A records found"],
        "duration_ms": round((time.time() - auth_step_start) * 1000, 2),
        "status": step_status,
        "educational_note": "The authoritative nameserver is the definitive source for a domain's IP. "
                            "It is configured by the domain owner with the actual DNS records."
    })

    # Step 6: Recursive resolver summary
    resolver_step_start = time.time()
    resolver_used = PUBLIC_RESOLVERS[0]
    dns_servers_used.append({
        "name": resolver_used["name"],
        "ip_address": resolver_used["ip"],
        "type": "recursive",
        "description": f"Recursive resolver ({resolver_used['name']}). Does the full lookup on your behalf."
    })

    resolution_steps.append({
        "step_number": 6,
        "step_name": "Recursive Resolver Response",
        "description": f"{resolver_used['name']} assembles all delegation results and returns the answer.",
        "queried_server": f"Recursive Resolver ({resolver_used['ip']})",
        "query_type": "A",
        "response_data": [
            f"Final IPs: {', '.join(final_ips) if final_ips else 'None resolved'}",
            f"Resolver: {resolver_used['name']} ({resolver_used['ip']})"
        ],
        "duration_ms": round((time.time() - resolver_step_start) * 1000, 2),
        "status": "success" if final_ips else "error",
        "educational_note": "Recursive resolvers cache results to speed up future queries. "
                            "Common ones: Google (8.8.8.8), Cloudflare (1.1.1.1), Quad9 (9.9.9.9)."
    })

    total_time_ms = round((time.time() - start_time) * 1000, 2)
    error = "; ".join(errors) if errors else None

    return {
        "url_breakdown": parsed or {
            "protocol": "https", "domain": domain, "port": 443,
            "path": "/", "query": "", "fragment": "", "full_url": url,
        },
        "domain_valid": True,
        "resolution_steps": resolution_steps,
        "final_ip_addresses": final_ips,
        "total_query_time_ms": total_time_ms,
        "error": error,
        "dns_servers_used": dns_servers_used,
    }


async def resolve_domain_simple(domain: str) -> Dict[str, Any]:
    """
    Simple DNS resolution using standard socket lookup.
    Returns basic domain/IP data without the full educational trace.
    """
    loop = asyncio.get_running_loop()
    start_time = time.time()

    try:
        addr_info = await loop.getaddrinfo(domain, None, family=socket.AF_INET)
        ips = list(set([info[4][0] for info in addr_info]))
        end_time = time.time()

        return {
            "domain": domain,
            "ip_addresses": ips,
            "query_time_ms": round((end_time - start_time) * 1000, 2),
            "error": None,
        }
    except socket.gaierror as e:
        return {
            "domain": domain,
            "ip_addresses": [],
            "query_time_ms": 0.0,
            "error": f"Failed to resolve domain: {str(e)}",
        }
    except Exception as e:
        return {
            "domain": domain,
            "ip_addresses": [],
            "query_time_ms": 0.0,
            "error": f"Unexpected network error: {str(e)}",
        }


def _build_error_response(url: str, error_msg: str,
                           existing_steps: Optional[List[Dict]] = None) -> Dict[str, Any]:
    """Builds a standardized error response."""
    parsed = parse_url(url)
    return {
        "url_breakdown": parsed or {
            "protocol": "https", "domain": url, "port": 443,
            "path": "/", "query": "", "fragment": "", "full_url": url,
        },
        "domain_valid": False,
        "resolution_steps": existing_steps or [],
        "final_ip_addresses": [],
        "total_query_time_ms": 0.0,
        "error": error_msg,
        "dns_servers_used": [],
    }


def _extract_tld(domain: str) -> str:
    """Extracts the top-level domain suffix."""
    parts = domain.strip(".").split(".")
    return parts[-1] if len(parts) > 1 else parts[0]


async def _query_nameservers(domain: str, nameserver_ip: str) -> List[str]:
    """Queries a specific nameserver for NS records of the given domain."""
    if not nameserver_ip:
        return []

    try:
        domain_name = dns.name.from_text(domain)
        request = dns.message.make_query(domain_name, dns.rdatatype.NS)
        response = dns.query.udp(request, nameserver_ip, timeout=settings.DNS_TIMEOUT_SECONDS)

        ns_records = []
        if response.answer:
            for rrset in response.answer:
                for rr in rrset:
                    if rr.rdtype == dns.rdatatype.NS:
                        ns_records.append(str(rr.target))

        if not ns_records and response.authority:
            for rrset in response.authority:
                for rr in rrset:
                    if rr.rdtype == dns.rdatatype.NS:
                        ns_records.append(str(rr.target))

        return ns_records
    except Exception as e:
        app_logger.warning(f"NS query to {nameserver_ip} for {domain} failed: {e}")
        return []


async def _query_a_records(domain: str, nameserver_ip: str) -> List[str]:
    """Queries a specific nameserver for A records of the given domain."""
    if not nameserver_ip:
        return []

    try:
        domain_name = dns.name.from_text(domain)
        request = dns.message.make_query(domain_name, dns.rdatatype.A)
        response = dns.query.udp(request, nameserver_ip, timeout=settings.DNS_TIMEOUT_SECONDS)

        ips = []
        if response.answer:
            for rrset in response.answer:
                for rr in rrset:
                    if rr.rdtype == dns.rdatatype.A:
                        ips.append(str(rr))
        return ips
    except Exception as e:
        app_logger.warning(f"A record query to {nameserver_ip} for {domain} failed: {e}")
        return []


async def _query_with_recursive_resolver(domain: str) -> List[str]:
    """Uses dnspython's resolver to resolve A records via configured public DNS."""
    try:
        resolver = dns.resolver.Resolver()
        resolver.timeout = settings.DNS_TIMEOUT_SECONDS
        resolver.lifetime = settings.DNS_TIMEOUT_SECONDS
        resolver.nameservers = [r["ip"] for r in PUBLIC_RESOLVERS]

        answers = resolver.resolve(domain, "A", raise_on_no_answer=False)
        return [str(r) for r in answers] if answers else []
    except (dns.resolver.NoAnswer, dns.resolver.NXDOMAIN, dns.name.EmptyLabel):
        return []
    except dns.resolver.Timeout:
        app_logger.warning(f"Recursive query timed out for {domain}")
        return []
    except Exception as e:
        app_logger.warning(f"Recursive query failed for {domain}: {e}")
        return []


async def _basic_socket_lookup(domain: str) -> List[str]:
    """Last-resort DNS lookup via basic socket.getaddrinfo."""
    try:
        loop = asyncio.get_running_loop()
        addr_info = await loop.getaddrinfo(domain, None, family=socket.AF_INET)
        return list(set([info[4][0] for info in addr_info]))
    except Exception as e:
        app_logger.warning(f"Socket lookup failed for {domain}: {e}")
        return []


def _resolve_server_ip(server_list: List[str]) -> Optional[str]:
    """Resolves the first hostname in list to an IP address."""
    if not server_list:
        return None
    for server in server_list:
        if " " in server or not server.strip():
            continue
        try:
            return socket.gethostbyname(server.rstrip("."))
        except (socket.gaierror, OSError):
            continue
    return None


def _simulate_tld_delegation(domain: str) -> List[str]:
    """Fallback: simulated TLD delegation when live queries fail."""
    tld = _extract_tld(domain)
    known_tld_servers = {
        "com": ["a.gtld-servers.net", "b.gtld-servers.net", "c.gtld-servers.net",
                "d.gtld-servers.net", "e.gtld-servers.net", "f.gtld-servers.net",
                "g.gtld-servers.net", "h.gtld-servers.net", "i.gtld-servers.net",
                "j.gtld-servers.net", "k.gtld-servers.net", "l.gtld-servers.net",
                "m.gtld-servers.net"],
        "org": ["a0.org.afilias-nst.info", "a2.org.afilias-nst.info",
                "b0.org.afilias-nst.org", "b2.org.afilias-nst.org"],
        "net": ["a.gtld-servers.net", "b.gtld-servers.net", "c.gtld-servers.net",
                "d.gtld-servers.net", "e.gtld-servers.net", "f.gtld-servers.net"],
        "io": ["a.iana-servers.net", "b.iana-servers.net"],
        "dev": ["ns1.google.com", "ns2.google.com", "ns3.google.com", "ns4.google.com"],
    }
    return known_tld_servers.get(tld, ["a.root-servers.net"])