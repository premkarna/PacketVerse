/**
 * PacketVerse — Interactive Network Lab API Service
 * HTTP client for topology builder, packet simulation, switching/routing labs,
 * device configuration, event simulation, guided labs, and troubleshooting.
 */
import axios from 'axios';

const API_BASE = '/api/v1/lab';
const TIMEOUT_MS = 15000;

const labClient = axios.create({
  baseURL: API_BASE,
  timeout: TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
});

/** GET /api/v1/lab/overview */
export async function getLabOverview() {
  const response = await labClient.get('/overview');
  return response.data;
}

/** GET /api/v1/lab/devices */
export async function getDeviceTemplates() {
  const response = await labClient.get('/devices');
  return response.data;
}

/** GET /api/v1/lab/topologies */
export async function getPrebuiltTopologies() {
  const response = await labClient.get('/topologies');
  return response.data;
}

/** GET /api/v1/lab/topologies/:id */
export async function getTopology(topologyId) {
  const response = await labClient.get(`/topologies/${topologyId}`);
  return response.data;
}

/** POST /api/v1/lab/simulate/ping */
export async function simulatePing(srcId, dstIp) {
  const response = await labClient.post('/simulate/ping', null, {
    params: { src_id: srcId, dst_ip: dstIp },
  });
  return response.data;
}

/** GET /api/v1/lab/switch-lab */
export async function getSwitchLabState() {
  const response = await labClient.get('/switch-lab');
  return response.data;
}

/** POST /api/v1/lab/switch-lab/learn-mac */
export async function learnMac(switchId, srcMac, interfaceName) {
  const response = await labClient.post('/switch-lab/learn-mac', null, {
    params: { switch_id: switchId, src_mac: srcMac, interface: interfaceName },
  });
  return response.data;
}

/** GET /api/v1/lab/routing-lab */
export async function getRoutingLabState(protocol = 'static') {
  const response = await labClient.get('/routing-lab', { params: { protocol } });
  return response.data;
}

/** GET /api/v1/lab/guided-labs */
export async function getGuidedLabs() {
  const response = await labClient.get('/guided-labs');
  return response.data;
}

/** GET /api/v1/lab/troubleshooting */
export async function getTroubleshootingHints() {
  const response = await labClient.get('/troubleshooting');
  return response.data;
}

export default labClient;
