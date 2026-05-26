/**
 * PacketVerse — Transport Layer API Service
 * Provides HTTP client methods for TCP, UDP, flow control, congestion control,
 * ports, sockets, retransmission, and interactive transport layer simulations.
 */
import axios from 'axios';

const API_BASE = '/api/v1/transport';
const TIMEOUT_MS = 15000;

const transportClient = axios.create({
  baseURL: API_BASE,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

/** GET /api/v1/transport/overview */
export async function getTransportOverview() {
  const response = await transportClient.get('/overview');
  return response.data;
}

/** GET /api/v1/transport/tcp/segment */
export async function getTCPSegmentStructure(payloadSize = 1460) {
  const response = await transportClient.get('/tcp/segment', { params: { payload_size: payloadSize } });
  return response.data;
}

/** GET /api/v1/transport/tcp/segment/sequence */
export async function getSegmentSequence() {
  const response = await transportClient.get('/tcp/segment/sequence');
  return response.data;
}

/** GET /api/v1/transport/tcp/handshake */
export async function getTCPHandshake() {
  const response = await transportClient.get('/tcp/handshake');
  return response.data;
}

/** GET /api/v1/transport/tcp/termination */
export async function getTCPTermination() {
  const response = await transportClient.get('/tcp/termination');
  return response.data;
}

/** GET /api/v1/transport/ports/ranges */
export async function getPortRanges() {
  const response = await transportClient.get('/ports/ranges');
  return response.data;
}

/** GET /api/v1/transport/ports/well-known */
export async function getWellKnownPorts() {
  const response = await transportClient.get('/ports/well-known');
  return response.data;
}

/** GET /api/v1/transport/ports/communication */
export async function getPortCommunication() {
  const response = await transportClient.get('/ports/communication');
  return response.data;
}

/** GET /api/v1/transport/sockets/info */
export async function getSocketInfo(ip = '192.168.1.100', port = 54321) {
  const response = await transportClient.get('/sockets/info', { params: { ip, port } });
  return response.data;
}

/** GET /api/v1/transport/sockets/pair */
export async function getSocketPair() {
  const response = await transportClient.get('/sockets/pair');
  return response.data;
}

/** GET /api/v1/transport/flow-control/state */
export async function getFlowControlState(windowSize = 65535, bytesInFlight = 0) {
  const response = await transportClient.get('/flow-control/state', {
    params: { window_size: windowSize, bytes_in_flight: bytesInFlight },
  });
  return response.data;
}

/** GET /api/v1/transport/flow-control/sliding-window */
export async function getSlidingWindow() {
  const response = await transportClient.get('/flow-control/sliding-window');
  return response.data;
}

/** GET /api/v1/transport/flow-control/explanation */
export async function getFlowControlExplanation() {
  const response = await transportClient.get('/flow-control/explanation');
  return response.data;
}

/** GET /api/v1/transport/congestion-control/simulate */
export async function simulateCongestionControl() {
  const response = await transportClient.get('/congestion-control/simulate');
  return response.data;
}

/** GET /api/v1/transport/congestion-control/explanation */
export async function getCongestionControlExplanation() {
  const response = await transportClient.get('/congestion-control/explanation');
  return response.data;
}

/** GET /api/v1/transport/retransmission/simulate */
export async function simulateRetransmission() {
  const response = await transportClient.get('/retransmission/simulate');
  return response.data;
}

/** GET /api/v1/transport/udp/datagram */
export async function getUDPDatagramStructure() {
  const response = await transportClient.get('/udp/datagram');
  return response.data;
}

/** GET /api/v1/transport/udp/transmission */
export async function getUDPTransmission() {
  const response = await transportClient.get('/udp/transmission');
  return response.data;
}

/** GET /api/v1/transport/compare */
export async function getTCPvsUDPComparison() {
  const response = await transportClient.get('/compare');
  return response.data;
}

/** GET /api/v1/transport/applications */
export async function getApplications() {
  const response = await transportClient.get('/applications');
  return response.data;
}

/** GET /api/v1/transport/educational-details */
export async function getEducationalDetails() {
  const response = await transportClient.get('/educational-details');
  return response.data;
}

export default transportClient;
