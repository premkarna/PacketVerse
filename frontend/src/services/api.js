/**
 * PacketVerse — API Service
 * Axios-based HTTP client for communicating with the FastAPI backend.
 */
import axios from 'axios';
import { apiRequest } from './apiHelpers';

const API_BASE = '/api/v1';
const TIMEOUT_MS = 30000;

const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Resolve a domain/URL with full step-by-step DNS trace.
 * POST /api/v1/dns/resolve
 */
export function resolveDNS(url) {
  return apiRequest(() => apiClient.post('/dns/resolve', { url }), 'DNS resolution');
}

/**
 * Quick DNS lookup (simple summary without full trace).
 * POST /api/v1/dns/resolve/simple
 */
export function resolveDNSSimple(url) {
  return apiRequest(() => apiClient.post('/dns/resolve/simple', { url }), 'DNS lookup');
}

/**
 * Get full OSI 7-layer model breakdown for a URL.
 * POST /api/v1/osi/breakdown
 */
export function getOSIBreakdown(url) {
  return apiRequest(() => apiClient.post('/osi/breakdown', { url }), 'OSI breakdown');
}

/**
 * Get TCP/IP 4-layer model breakdown.
 * POST /api/v1/osi/tcpip
 */
export function getTCPIPBreakdown(url) {
  return apiRequest(() => apiClient.post('/osi/tcpip', { url }), 'TCP/IP breakdown');
}

/**
 * Get TCP 3-way handshake + TLS handshake data.
 * POST /api/v1/tcp/handshake
 */
export function getTCPHandshake(url) {
  return apiRequest(() => apiClient.post('/tcp/handshake', { url }), 'TCP handshake');
}

/**
 * Get full packet journey simulation.
 * POST /api/v1/packets/journey
 */
export function getPacketJourney(url) {
  return apiRequest(() => apiClient.post('/packets/journey', { url }), 'Packet journey');
}

/**
 * Get raw packet sample for a protocol.
 * GET /api/v1/packets/sample/{protocol}
 */
export function getPacketSample(protocol) {
  return apiRequest(() => apiClient.get(`/packets/sample/${protocol}`), 'Packet sample');
}

/**
 * Check if the backend server is reachable.
 * GET /
 */
export async function checkHealth() {
  try {
    const response = await axios.get('/api/', { timeout: 5000 });
    return response.data;
  } catch {
    return { status: 'offline' };
  }
}

/**
 * Start a traceroute to a URL/domain with full educational hop data.
 * POST /api/v1/trace/start
 */
export function startTraceroute(url) {
  return apiRequest(() => apiClient.post('/trace/start', { url }), 'Traceroute');
}

/**
 * Full TLS/HTTPS educational explanation for a URL.
 * POST /api/v1/tls/explain
 */
export function getTLSExplanations(url) {
  return apiRequest(() => apiClient.post('/tls/explain', { url }), 'TLS explanation');
}

/**
 * Get TLS handshake step-by-step data.
 * GET /api/v1/tls/handshake
 */
export function getTLSHandshake() {
  return apiRequest(() => apiClient.get('/tls/handshake'), 'TLS handshake');
}

/**
 * Get TLS version comparison data.
 * GET /api/v1/tls/versions
 */
export function getTLSVersions() {
  return apiRequest(() => apiClient.get('/tls/versions'), 'TLS versions');
}

/**
 * Get cipher suite explanations.
 * GET /api/v1/tls/ciphers
 */
export function getTLSCiphers() {
  return apiRequest(() => apiClient.get('/tls/ciphers'), 'Cipher suites');
}

/**
 * Get certificate educational data.
 * GET /api/v1/tls/certificate
 */
export function getTLSCertificate() {
  return apiRequest(() => apiClient.get('/tls/certificate'), 'Certificate data');
}

/**
 * Get HTTP vs HTTPS comparison.
 * GET /api/v1/tls/comparison
 */
export function getTLSComparison() {
  return apiRequest(() => apiClient.get('/tls/comparison'), 'HTTPS comparison');
}

/**
 * Get encryption concept explanations.
 * GET /api/v1/tls/encryption
 */
export function getTLSEncryption() {
  return apiRequest(() => apiClient.get('/tls/encryption'), 'Encryption data');
}

/**
 * Get encryption flow for a specific domain.
 * POST /api/v1/tls/encryption/flow
 */
export function getEncryptionFlow(url) {
  return apiRequest(() => apiClient.post('/tls/encryption/flow', { url }), 'Encryption flow');
}

/**
 * Get secure packet transfer visualization data.
 * POST /api/v1/tls/secure-packet
 */
export function getSecurePacket(url) {
  return apiRequest(() => apiClient.post('/tls/secure-packet', { url }), 'Secure packet');
}

/**
 * Get all failure categories with educational explanations.
 * GET /api/v1/failure/categories
 */
export function getFailureCategories() {
  return apiRequest(() => apiClient.get('/failure/categories'), 'Failure categories');
}

/**
 * Get a specific failure category by ID.
 * GET /api/v1/failure/category/{categoryId}
 */
export function getFailureCategory(categoryId) {
  return apiRequest(() => apiClient.get(`/failure/category/${categoryId}`), `Failure category '${categoryId}'`);
}

/**
 * Get a specific failure scenario.
 * GET /api/v1/failure/category/{categoryId}/scenario/{failureId}
 */
export function getFailureScenario(categoryId, failureId) {
  return apiRequest(() => apiClient.get(`/failure/category/${categoryId}/scenario/${failureId}`), 'Failure scenario');
}

/**
 * Get failures at a specific OSI layer (1-7).
 * GET /api/v1/failure/osi-layer/{osiLayer}
 */
export function getFailuresByOSILayer(osiLayer) {
  return apiRequest(() => apiClient.get(`/failure/osi-layer/${osiLayer}`), 'OSI layer failures');
}

/**
 * Get failures by severity (info, warning, error, critical).
 * GET /api/v1/failure/severity/{severity}
 */
export function getFailuresBySeverity(severity) {
  return apiRequest(() => apiClient.get(`/failure/severity/${severity}`), 'Severity failures');
}

/**
 * Simulate a packet drop scenario for a URL/domain.
 * POST /api/v1/failure/simulate/packet-drop
 */
export function simulatePacketDrop(url) {
  return apiRequest(() => apiClient.post('/failure/simulate/packet-drop', { url }), 'Packet drop simulation');
}

/**
 * Generate comprehensive failure simulation for a URL.
 * POST /api/v1/failure/explain
 */
export function explainFailure(url) {
  return apiRequest(() => apiClient.post('/failure/explain', { url }), 'Failure explanation');
}

export default apiClient;
