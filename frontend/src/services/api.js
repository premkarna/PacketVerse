/**
 * PacketVerse — API Service
 * Axios-based HTTP client for communicating with the FastAPI backend.
 */
import axios from 'axios';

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
export async function resolveDNS(url) {
  try {
    const response = await apiClient.post('/dns/resolve', { url });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.detail || `Server error: ${error.response.status}`
      );
    }
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timed out. The DNS resolution took too long.');
    }
    if (!error.response) {
      throw new Error(
        'Cannot connect to backend. Make sure the server is running on port 8000.'
      );
    }
    throw new Error(`Network error: ${error.message}`);
  }
}

/**
 * Quick DNS lookup (simple summary without full trace).
 * POST /api/v1/dns/resolve/simple
 */
export async function resolveDNSSimple(url) {
  try {
    const response = await apiClient.post('/dns/resolve/simple', { url });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.detail || `Server error: ${error.response.status}`
      );
    }
    throw new Error(`DNS lookup failed: ${error.message}`);
  }
}

/**
 * Get full OSI 7-layer model breakdown for a URL.
 * POST /api/v1/osi/breakdown
 */
export async function getOSIBreakdown(url) {
  try {
    const response = await apiClient.post('/osi/breakdown', { url });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `OSI error: ${error.response.status}`);
    }
    if (error.code === 'ECONNABORTED') throw new Error('OSI request timed out.');
    throw new Error(`OSI breakdown failed: ${error.message}`);
  }
}

/**
 * Get TCP/IP 4-layer model breakdown.
 * POST /api/v1/osi/tcpip
 */
export async function getTCPIPBreakdown(url) {
  try {
    const response = await apiClient.post('/osi/tcpip', { url });
    return response.data;
  } catch (error) {
    if (error.response) throw new Error(error.response.data?.detail || `TCP/IP error: ${error.response.status}`);
    throw new Error(`TCP/IP breakdown failed: ${error.message}`);
  }
}

/**
 * Get TCP 3-way handshake + TLS handshake data.
 * POST /api/v1/tcp/handshake
 */
export async function getTCPHandshake(url) {
  try {
    const response = await apiClient.post('/tcp/handshake', { url });
    return response.data;
  } catch (error) {
    if (error.response) throw new Error(error.response.data?.detail || `TCP error: ${error.response.status}`);
    if (error.code === 'ECONNABORTED') throw new Error('TCP handshake request timed out.');
    throw new Error(`TCP handshake failed: ${error.message}`);
  }
}

/**
 * Get full packet journey simulation.
 * POST /api/v1/packets/journey
 */
export async function getPacketJourney(url) {
  try {
    const response = await apiClient.post('/packets/journey', { url });
    return response.data;
  } catch (error) {
    if (error.response) throw new Error(error.response.data?.detail || `Packet journey error: ${error.response.status}`);
    if (error.code === 'ECONNABORTED') throw new Error('Packet journey request timed out.');
    throw new Error(`Packet journey failed: ${error.message}`);
  }
}

/**
 * Get raw packet sample for a protocol.
 * GET /api/v1/packets/sample/{protocol}
 */
export async function getPacketSample(protocol) {
  try {
    const response = await apiClient.get(`/packets/sample/${protocol}`);
    return response.data;
  } catch (error) {
    throw new Error(`Packet sample failed: ${error.message}`);
  }
}

/**
 * Check if the backend server is reachable.
 * GET /
 */
export async function checkHealth() {
  try {
    const response = await axios.get('/api/', {
      timeout: 5000,
    });
    return response.data;
  } catch {
    return { status: 'offline' };
  }
}

/**
 * Start a traceroute to a URL/domain with full educational hop data.
 * POST /api/v1/trace/start
 */
export async function startTraceroute(url) {
  try {
    const response = await apiClient.post('/trace/start', { url });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Traceroute error: ${error.response.status}`);
    }
    if (error.code === 'ECONNABORTED') throw new Error('Traceroute request timed out. Traceroute may take 30-60 seconds.');
    throw new Error(`Traceroute failed: ${error.message}`);
  }
}

export default apiClient;
