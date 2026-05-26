/**
 * PacketVerse — Routing Protocol API Service
 * Provides HTTP client methods for static routing, RIP, OSPF, BGP, Dijkstra/SPF,
 * autonomous systems, backbone, route propagation, convergence, and failover.
 */
import axios from 'axios';

const API_BASE = '/api/v1/routing';
const TIMEOUT_MS = 15000;

const routingClient = axios.create({
  baseURL: API_BASE,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

/** GET /api/v1/routing/overview */
export async function getRoutingOverview() {
  const response = await routingClient.get('/overview');
  return response.data;
}

/** GET /api/v1/routing/static */
export async function getStaticRouting(params = {}) {
  const response = await routingClient.get('/static', { params });
  return response.data;
}

/** GET /api/v1/routing/rip/simulate */
export async function simulateRIP() {
  const response = await routingClient.get('/rip/simulate');
  return response.data;
}

/** GET /api/v1/routing/ospf/simulate */
export async function simulateOSPF() {
  const response = await routingClient.get('/ospf/simulate');
  return response.data;
}

/** GET /api/v1/routing/bgp/simulate */
export async function simulateBGP(params = {}) {
  const response = await routingClient.get('/bgp/simulate', { params });
  return response.data;
}

/** GET /api/v1/routing/bgp/as-list */
export async function getASList() {
  const response = await routingClient.get('/bgp/as-list');
  return response.data;
}

/** GET /api/v1/routing/bgp/route-selection */
export async function getBGPRouteSelection() {
  const response = await routingClient.get('/bgp/route-selection');
  return response.data;
}

/** GET /api/v1/routing/dijkstra */
export async function runDijkstra(params = {}) {
  const response = await routingClient.get('/dijkstra', { params });
  return response.data;
}

/** GET /api/v1/routing/backbone */
export async function getBackbone() {
  const response = await routingClient.get('/backbone');
  return response.data;
}

/** GET /api/v1/routing/propagate */
export async function simulatePropagation(params = {}) {
  const response = await routingClient.get('/propagate', { params });
  return response.data;
}

/** GET /api/v1/routing/convergence */
export async function simulateConvergence(params = {}) {
  const response = await routingClient.get('/convergence', { params });
  return response.data;
}

/** GET /api/v1/routing/failover */
export async function simulateFailover() {
  const response = await routingClient.get('/failover');
  return response.data;
}

/** GET /api/v1/routing/load-balancing */
export async function getLoadBalancing() {
  const response = await routingClient.get('/load-balancing');
  return response.data;
}

/** GET /api/v1/routing/failures */
export async function getRoutingFailures() {
  const response = await routingClient.get('/failures');
  return response.data;
}

export default routingClient;
