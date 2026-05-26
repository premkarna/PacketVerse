/**
 * PacketVerse — Data Link Layer API Service
 * Provides HTTP client methods for Ethernet frames, MAC addressing, switch simulation,
 * CRC/error detection, collision handling, and channelization education.
 */
import axios from 'axios';

const API_BASE = '/api/v1/datalink';
const TIMEOUT_MS = 15000;

const dlClient = axios.create({
  baseURL: API_BASE,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Get Data Link Layer educational overview.
 * GET /api/v1/datalink/overview
 */
export async function getDatalinkOverview() {
  const response = await dlClient.get('/overview');
  return response.data;
}

/**
 * Parse and analyze a MAC address.
 * GET /api/v1/datalink/mac/parse
 */
export async function parseMac(mac) {
  const response = await dlClient.get('/mac/parse', { params: { mac } });
  return response.data;
}

/**
 * Generate and analyze a random MAC address.
 * GET /api/v1/datalink/mac/random
 */
export async function randomMac(params = {}) {
  const response = await dlClient.get('/mac/random', { params });
  return response.data;
}

/**
 * Build an Ethernet frame structure.
 * GET /api/v1/datalink/frame
 */
export async function getEthernetFrame(params = {}) {
  const response = await dlClient.get('/frame', { params });
  return response.data;
}

/**
 * Get switch information with MAC table.
 * GET /api/v1/datalink/switch
 */
export async function getSwitchInfo(params = {}) {
  const response = await dlClient.get('/switch', { params });
  return response.data;
}

/**
 * Get CSMA/CD explanation.
 * GET /api/v1/datalink/csmacd
 */
export async function getCSMACD() {
  const response = await dlClient.get('/csmacd');
  return response.data;
}

/**
 * Simulate a collision event.
 * POST /api/v1/datalink/collision
 */
export async function simulateCollision() {
  const response = await dlClient.post('/collision');
  return response.data;
}

/**
 * Simulate CRC-32 check.
 * GET /api/v1/datalink/crc
 */
export async function getCRC(params = {}) {
  const response = await dlClient.get('/crc', { params });
  return response.data;
}

/**
 * Get retransmission flow.
 * GET /api/v1/datalink/retransmission
 */
export async function getRetransmissionFlow(params = {}) {
  const response = await dlClient.get('/retransmission', { params });
  return response.data;
}

/**
 * Get channelization explanations (TDMA, FDMA, CDMA).
 * GET /api/v1/datalink/channelization
 */
export async function getChannelization() {
  const response = await dlClient.get('/channelization');
  return response.data;
}

/**
 * Run a LAN simulation.
 * POST /api/v1/datalink/lan/simulate
 */
export async function simulateLAN(params = {}) {
  const response = await dlClient.post('/lan/simulate', null, { params });
  return response.data;
}

export default dlClient;
