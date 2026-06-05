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
    if (error.response) {
      throw new Error(error.response.data?.detail || `Packet sample error: ${error.response.status}`);
    }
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
  } catch (error) {
    if (error.response) {
      console.error(`Health check returned ${error.response.status}:`, error.response.data);
      return { status: 'error', code: error.response.status, detail: error.response.data?.detail || 'Server error' };
    }
    if (error.code === 'ECONNABORTED') {
      console.error('Health check timed out');
      return { status: 'timeout' };
    }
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

/**
 * TLS & Encryption API calls
 */

/**
 * Full TLS/HTTPS educational explanation for a URL.
 * POST /api/v1/tls/explain
 */
export async function getTLSExplanations(url) {
  try {
    const response = await apiClient.post('/tls/explain', { url });
    return response.data;
  } catch (error) {
    if (error.response) throw new Error(error.response.data?.detail || `TLS error: ${error.response.status}`);
    if (error.code === 'ECONNABORTED') throw new Error('TLS request timed out.');
    throw new Error(`TLS explanation failed: ${error.message}`);
  }
}

/**
 * Get TLS handshake step-by-step data.
 * GET /api/v1/tls/handshake
 */
export async function getTLSHandshake() {
  try {
    const response = await apiClient.get('/tls/handshake');
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `TLS handshake error: ${error.response.status}`);
    }
    throw new Error(`TLS handshake failed: ${error.message}`);
  }
}

/**
 * Get TLS version comparison data.
 * GET /api/v1/tls/versions
 */
export async function getTLSVersions() {
  try {
    const response = await apiClient.get('/tls/versions');
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `TLS versions error: ${error.response.status}`);
    }
    throw new Error(`TLS versions failed: ${error.message}`);
  }
}

/**
 * Get cipher suite explanations.
 * GET /api/v1/tls/ciphers
 */
export async function getTLSCiphers() {
  try {
    const response = await apiClient.get('/tls/ciphers');
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Cipher suites error: ${error.response.status}`);
    }
    throw new Error(`Cipher suites failed: ${error.message}`);
  }
}

/**
 * Get certificate educational data.
 * GET /api/v1/tls/certificate
 */
export async function getTLSCertificate() {
  try {
    const response = await apiClient.get('/tls/certificate');
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Certificate data error: ${error.response.status}`);
    }
    throw new Error(`Certificate data failed: ${error.message}`);
  }
}

/**
 * Get HTTP vs HTTPS comparison.
 * GET /api/v1/tls/comparison
 */
export async function getTLSComparison() {
  try {
    const response = await apiClient.get('/tls/comparison');
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `HTTPS comparison error: ${error.response.status}`);
    }
    throw new Error(`HTTPS comparison failed: ${error.message}`);
  }
}

/**
 * Get encryption concept explanations.
 * GET /api/v1/tls/encryption
 */
export async function getTLSEncryption() {
  try {
    const response = await apiClient.get('/tls/encryption');
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Encryption data error: ${error.response.status}`);
    }
    throw new Error(`Encryption data failed: ${error.message}`);
  }
}

/**
 * Get encryption flow for a specific domain.
 * POST /api/v1/tls/encryption/flow
 */
export async function getEncryptionFlow(url) {
  try {
    const response = await apiClient.post('/tls/encryption/flow', { url });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Encryption flow error: ${error.response.status}`);
    }
    throw new Error(`Encryption flow failed: ${error.message}`);
  }
}

/**
 * Get secure packet transfer visualization data.
 * POST /api/v1/tls/secure-packet
 */
export async function getSecurePacket(url) {
  try {
    const response = await apiClient.post('/tls/secure-packet', { url });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Secure packet error: ${error.response.status}`);
    }
    throw new Error(`Secure packet data failed: ${error.message}`);
  }
}

/**
 * Failure Simulation API calls
 */

/**
 * Get all failure categories with educational explanations.
 * GET /api/v1/failure/categories
 */
export async function getFailureCategories() {
  try {
    const response = await apiClient.get('/failure/categories');
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Failure categories error: ${error.response.status}`);
    }
    throw new Error(`Failure categories failed: ${error.message}`);
  }
}

/**
 * Get a specific failure category by ID (dns, tcp, tls, firewall, network, http, nat).
 * GET /api/v1/failure/category/{categoryId}
 */
export async function getFailureCategory(categoryId) {
  try {
    const response = await apiClient.get(`/failure/category/${categoryId}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Failure category '${categoryId}' error: ${error.response.status}`);
    }
    throw new Error(`Failure category '${categoryId}' failed: ${error.message}`);
  }
}

/**
 * Get a specific failure scenario.
 * GET /api/v1/failure/category/{categoryId}/scenario/{failureId}
 */
export async function getFailureScenario(categoryId, failureId) {
  try {
    const response = await apiClient.get(`/failure/category/${categoryId}/scenario/${failureId}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Failure scenario error: ${error.response.status}`);
    }
    throw new Error(`Failure scenario failed: ${error.message}`);
  }
}

/**
 * Get failures at a specific OSI layer (1-7).
 * GET /api/v1/failure/osi-layer/{osiLayer}
 */
export async function getFailuresByOSILayer(osiLayer) {
  try {
    const response = await apiClient.get(`/failure/osi-layer/${osiLayer}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `OSI layer failures error: ${error.response.status}`);
    }
    throw new Error(`OSI layer failures failed: ${error.message}`);
  }
}

/**
 * Get failures by severity (info, warning, error, critical).
 * GET /api/v1/failure/severity/{severity}
 */
export async function getFailuresBySeverity(severity) {
  try {
    const response = await apiClient.get(`/failure/severity/${severity}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Severity failures error: ${error.response.status}`);
    }
    throw new Error(`Severity failures failed: ${error.message}`);
  }
}

/**
 * Simulate a packet drop scenario for a URL/domain.
 * POST /api/v1/failure/simulate/packet-drop
 */
export async function simulatePacketDrop(url) {
  try {
    const response = await apiClient.post('/failure/simulate/packet-drop', { url });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Packet drop simulation error: ${error.response.status}`);
    }
    throw new Error(`Packet drop simulation failed: ${error.message}`);
  }
}

/**
 * Generate comprehensive failure simulation for a URL.
 * POST /api/v1/failure/explain
 */
export async function explainFailure(url) {
  try {
    const response = await apiClient.post('/failure/explain', { url });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.detail || `Failure explanation error: ${error.response.status}`);
    }
    throw new Error(`Failure explanation failed: ${error.message}`);
  }
}

export default apiClient;
