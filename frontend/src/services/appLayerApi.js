/**
 * PacketVerse — Application Layer API Service
 * Provides HTTP client methods for all application layer educational content.
 */
import axios from 'axios';

const API_BASE = '/api/v1/app';
const TIMEOUT_MS = 15000;

const appClient = axios.create({
  baseURL: API_BASE,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Get application layer overview with all concepts and categories.
 * GET /api/v1/app/overview
 */
export async function getAppOverview() {
  try {
    const response = await appClient.get('/overview');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || `Overview fetch failed: ${error.message}`);
  }
}

/**
 * Get comprehensive HTTP educational data.
 * GET /api/v1/app/http
 */
export async function getHTTPData() {
  try {
    const response = await appClient.get('/http');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || `HTTP data fetch failed: ${error.message}`);
  }
}

/**
 * Get HTTPS educational data.
 * GET /api/v1/app/https
 */
export async function getHTTPSData() {
  try {
    const response = await appClient.get('/https');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || `HTTPS data fetch failed: ${error.message}`);
  }
}

/**
 * Get DNS deep dive data — record types, query types, caching.
 * GET /api/v1/app/dns-records
 */
export async function getDNSRecordsData() {
  try {
    const response = await appClient.get('/dns-records');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || `DNS records fetch failed: ${error.message}`);
  }
}

/**
 * Get email protocol data.
 * GET /api/v1/app/email
 */
export async function getEmailData() {
  try {
    const response = await appClient.get('/email');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || `Email data fetch failed: ${error.message}`);
  }
}

/**
 * Get FTP educational data.
 * GET /api/v1/app/ftp
 */
export async function getFTPData() {
  try {
    const response = await appClient.get('/ftp');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || `FTP data fetch failed: ${error.message}`);
  }
}

/**
 * Get API communication data.
 * GET /api/v1/app/api
 */
export async function getAPIData() {
  try {
    const response = await appClient.get('/api');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || `API data fetch failed: ${error.message}`);
  }
}

/**
 * Get WebSocket simulation data.
 * GET /api/v1/app/websocket
 */
export async function getWebSocketData() {
  try {
    const response = await appClient.get('/websocket');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || `WebSocket data fetch failed: ${error.message}`);
  }
}

/**
 * Get CDN and load balancing data.
 * GET /api/v1/app/cdn
 */
export async function getCDNData() {
  try {
    const response = await appClient.get('/cdn');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || `CDN data fetch failed: ${error.message}`);
  }
}

/**
 * Get sessions & cookies educational data.
 * GET /api/v1/app/sessions
 */
export async function getSessionData() {
  try {
    const response = await appClient.get('/sessions');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || `Session data fetch failed: ${error.message}`);
  }
}

/**
 * Get application security basics.
 * GET /api/v1/app/security
 */
export async function getSecurityData() {
  try {
    const response = await appClient.get('/security');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || `Security data fetch failed: ${error.message}`);
  }
}

// ─── SessionCookieViewer-specific helpers ───

/**
 * Get session management data (session lifecycle, establishment steps).
 * GET /api/v1/app/sessions — returns { name, sessionId, ttl, tokenType, lifecycle }
 */
export async function getSessionManagement() {
  const data = await getSessionData();
  const establishment = data?.session_establishment || [];
  return {
    name: 'Web Session',
    sessionId: 'sess_' + Math.random().toString(36).substring(2, 8),
    ttl: '3600s',
    tokenType: 'JWT Bearer Token',
    lifecycle: establishment.map((step, i) => ({
      phase: step.name,
      step: step.description,
      state: i < 3 ? 'active' : i < establishment.length - 1 ? 'pending' : 'terminated',
    })),
  };
}

/**
 * Get cookie flow data.
 * GET /api/v1/app/sessions — returns array of { name, value, domain, path, secure, httpOnly, flags }
 */
export async function getCookieFlow() {
  const data = await getSessionData();
  const attributes = data?.cookie_attributes || [];
  return attributes.map((attr, i) => ({
    name: attr.attribute || `cookie_${i}`,
    value: 'enabled',
    domain: '.packetverse.app',
    path: '/',
    secure: !!attr.recommended && attr.recommended !== 'Omit',
    httpOnly: attr.attribute === 'HttpOnly',
    flags: [attr.attribute].filter(Boolean),
  }));
}

/**
 * Get authentication basics.
 * GET /api/v1/app/security — returns { methods, flows }
 */
export async function getAuthenticationBasics() {
  const data = await getSecurityData();
  const concepts = data?.authentication_concepts || [];
  return {
    methods: concepts.map((c) => c.concept),
    flows: concepts.map((c, i) => ({
      step: i + 1,
      action: c.description,
      status: 'pending',
    })),
  };
}

/**
 * Get security headers.
 * GET /api/v1/app/security — returns array of { name, value, severity, description, example }
 */
export async function getSecurityHeaders() {
  const data = await getSecurityData();
  const headers = data?.secure_headers || [];
  return headers.map((h) => ({
    name: h.header,
    value: h.example || '',
    severity: h.header === 'Content-Security-Policy' ? 'critical' :
              h.header === 'Strict-Transport-Security' ? 'critical' :
              h.header === 'X-Content-Type-Options' ? 'important' :
              h.header === 'X-Frame-Options' ? 'important' :
              h.header === 'Referrer-Policy' ? 'recommended' : 'recommended',
    description: h.purpose,
    example: h.example,
  }));
}

export default appClient;
