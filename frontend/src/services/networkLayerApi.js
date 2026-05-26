/**
 * PacketVerse — Network Layer API Service
 * Provides HTTP client methods for IPv4/IPv6 addressing, subnetting, ARP, DHCP,
 * NAT, ICMP, and routing education.
 */
import axios from 'axios';

const API_BASE = '/api/v1/network';
const TIMEOUT_MS = 15000;

const netClient = axios.create({
  baseURL: API_BASE,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

/** GET /api/v1/network/overview */
export async function getNetworkOverview() {
  const response = await netClient.get('/overview');
  return response.data;
}

/** GET /api/v1/network/ipv4/parse */
export async function parseIPv4(address) {
  const response = await netClient.get('/ipv4/parse', { params: { address } });
  return response.data;
}

/** GET /api/v1/network/ipv4/breakdown */
export async function getIPv4Breakdown(address) {
  const response = await netClient.get('/ipv4/breakdown', { params: { address } });
  return response.data;
}

/** GET /api/v1/network/ipv4/random */
export async function randomIPv4() {
  const response = await netClient.get('/ipv4/random');
  return response.data;
}

/** GET /api/v1/network/ipv6/parse */
export async function parseIPv6(address) {
  const response = await netClient.get('/ipv6/parse', { params: { address } });
  return response.data;
}

/** GET /api/v1/network/ipv6/structure */
export async function getIPv6Structure(address) {
  const response = await netClient.get('/ipv6/structure', { params: { address } });
  return response.data;
}

/** GET /api/v1/network/ipv6/random */
export async function randomIPv6() {
  const response = await netClient.get('/ipv6/random');
  return response.data;
}

/** GET /api/v1/network/subnet/calculate */
export async function calculateSubnet(params = {}) {
  const response = await netClient.get('/subnet/calculate', { params });
  return response.data;
}

/** GET /api/v1/network/subnet/list */
export async function listSubnets(params = {}) {
  const response = await netClient.get('/subnet/list', { params });
  return response.data;
}

/** POST /api/v1/network/subnet/vlsm */
export async function calculateVLSM(params = {}) {
  const response = await netClient.post('/subnet/vlsm', null, { params });
  return response.data;
}

/** GET /api/v1/network/arp/simulate */
export async function simulateARP(params = {}) {
  const response = await netClient.get('/arp/simulate', { params });
  return response.data;
}

/** GET /api/v1/network/dhcp/simulate */
export async function simulateDHCP(params = {}) {
  const response = await netClient.get('/dhcp/simulate', { params });
  return response.data;
}

/** GET /api/v1/network/nat/explain */
export async function getNATExplanation() {
  const response = await netClient.get('/nat/explain');
  return response.data;
}

/** POST /api/v1/network/nat/translate */
export async function simulateNAT(params = {}) {
  const response = await netClient.post('/nat/translate', null, { params });
  return response.data;
}

/** GET /api/v1/network/icmp/ping */
export async function simulatePing(params = {}) {
  const response = await netClient.get('/icmp/ping', { params });
  return response.data;
}

/** GET /api/v1/network/routing/table */
export async function getRoutingTable(params = {}) {
  const response = await netClient.get('/routing/table', { params });
  return response.data;
}

/** GET /api/v1/network/routing/forward */
export async function simulateForwarding(destination) {
  const response = await netClient.get('/routing/forward', { params: { destination } });
  return response.data;
}

/** POST /api/v1/network/routing/simulate */
export async function simulatePacketRouting(params = {}) {
  const response = await netClient.post('/routing/simulate', null, { params });
  return response.data;
}

export default netClient;
