/**
 * PacketVerse — Physical Layer API Service
 * Provides HTTP client methods for signal visualization, bandwidth/latency simulation,
 * transmission media comparison, and interactive physical layer education.
 */
import axios from 'axios';

const API_BASE = '/api/v1/physical';
const TIMEOUT_MS = 15000;

const physClient = axios.create({
  baseURL: API_BASE,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Generate analog or digital signal wave data.
 * GET /api/v1/physical/signal/generate
 */
export async function generateSignal(params = {}) {
  try {
    const response = await physClient.get('/signal/generate', { params });
    return response.data;
  } catch (error) {
    throw new Error(`Signal generation failed: ${error.message}`);
  }
}

/**
 * Simulate bandwidth and throughput with impairments.
 * POST /api/v1/physical/bandwidth/simulate
 */
export async function simulateBandwidth(inputData) {
  try {
    const response = await physClient.post('/bandwidth/simulate', inputData);
    return response.data;
  } catch (error) {
    throw new Error(`Bandwidth simulation failed: ${error.message}`);
  }
}

/**
 * Simulate latency with full breakdown.
 * POST /api/v1/physical/latency/simulate
 */
export async function simulateLatency(params = {}) {
  try {
    const response = await physClient.post('/latency/simulate', null, { params });
    return response.data;
  } catch (error) {
    throw new Error(`Latency simulation failed: ${error.message}`);
  }
}

/**
 * Compare analog vs digital signals.
 * GET /api/v1/physical/signals/compare
 */
export async function compareSignals() {
  try {
    const response = await physClient.get('/signals/compare');
    return response.data;
  } catch (error) {
    throw new Error(`Signal comparison failed: ${error.message}`);
  }
}

/**
 * Get transmission impairment simulations.
 * GET /api/v1/physical/impairments
 */
export async function getImpairments() {
  try {
    const response = await physClient.get('/impairments');
    return response.data;
  } catch (error) {
    throw new Error(`Impairments fetch failed: ${error.message}`);
  }
}

/**
 * Compare all transmission media types.
 * GET /api/v1/physical/media/compare
 */
export async function compareMedia() {
  try {
    const response = await physClient.get('/media/compare');
    return response.data;
  } catch (error) {
    throw new Error(`Media comparison failed: ${error.message}`);
  }
}

/**
 * Compare circuit switching vs packet switching.
 * GET /api/v1/physical/switching/compare
 */
export async function getSwitchingComparison() {
  try {
    const response = await physClient.get('/switching/compare');
    return response.data;
  } catch (error) {
    throw new Error(`Switching comparison failed: ${error.message}`);
  }
}

/**
 * Get physical layer educational overview.
 * GET /api/v1/physical/overview
 */
export async function getPhysicalOverview() {
  try {
    const response = await physClient.get('/overview');
    return response.data;
  } catch (error) {
    throw new Error(`Overview fetch failed: ${error.message}`);
  }
}

export default physClient;
