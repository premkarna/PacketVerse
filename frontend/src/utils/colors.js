/**
 * PacketVerse — Color Palette
 * Centralized color definitions for consistent theming across components.
 */

export const THEME = {
  bg: {
    primary: '#0a0a1a',
    secondary: '#060612',
    card: '#0f0f2e',
    cardHover: '#151540',
    overlay: 'rgba(6, 6, 18, 0.8)',
  },
  border: {
    primary: '#1a1a4e',
    hover: 'rgba(99, 102, 241, 0.4)',
    active: '#6366f1',
  },
  text: {
    primary: '#e2e8f0',
    secondary: '#94a3b8',
    muted: '#64748b',
    accent: '#a5b4fc',
  },
  glow: {
    cyan: 'rgba(34, 211, 238, 0.15)',
    purple: 'rgba(139, 92, 246, 0.15)',
    blue: 'rgba(99, 102, 241, 0.15)',
    green: 'rgba(34, 197, 94, 0.15)',
    pink: 'rgba(236, 72, 153, 0.15)',
  },
  status: {
    success: '#22c55e',
    error: '#ef4444',
    warning: '#f59e0b',
    pending: '#6366f1',
    info: '#22d3ee',
  },
};

/**
 * Step-specific colors for the DNS resolution flow.
 * Each step in the DNS resolution chain gets a unique color identity.
 */
export const STEP_COLORS = {
  'URL Parsing & Validation': {
    primary: '#6366f1',
    gradient: 'from-indigo-500 to-purple-500',
    bg: 'rgba(99, 102, 241, 0.1)',
    border: 'rgba(99, 102, 241, 0.3)',
    icon: '🔍',
  },
  'Local DNS Cache Check': {
    primary: '#22d3ee',
    gradient: 'from-cyan-400 to-teal-400',
    bg: 'rgba(34, 211, 238, 0.1)',
    border: 'rgba(34, 211, 238, 0.3)',
    icon: '💾',
  },
  'Root DNS Server Query': {
    primary: '#f59e0b',
    gradient: 'from-amber-400 to-orange-500',
    bg: 'rgba(245, 158, 11, 0.1)',
    border: 'rgba(245, 158, 11, 0.3)',
    icon: '🌳',
  },
  'TLD Nameserver Query': {
    primary: '#22c55e',
    gradient: 'from-green-400 to-emerald-500',
    bg: 'rgba(34, 197, 94, 0.1)',
    border: 'rgba(34, 197, 94, 0.3)',
    icon: '🏛️',
  },
  'Authoritative Nameserver Query': {
    primary: '#8b5cf6',
    gradient: 'from-purple-400 to-violet-500',
    bg: 'rgba(139, 92, 246, 0.1)',
    border: 'rgba(139, 92, 246, 0.3)',
    icon: '✅',
  },
  'Recursive Resolver Response': {
    primary: '#ec4899',
    gradient: 'from-pink-400 to-rose-500',
    bg: 'rgba(236, 72, 153, 0.1)',
    border: 'rgba(236, 72, 153, 0.3)',
    icon: '📡',
  },
};

export const DEFAULT_STEP_COLOR = {
  primary: '#6366f1',
  gradient: 'from-indigo-500 to-purple-500',
  bg: 'rgba(99, 102, 241, 0.1)',
  border: 'rgba(99, 102, 241, 0.3)',
  icon: '🔵',
};

/**
 * Get color config for a step by its name.
 */
export function getStepColor(stepName) {
  return STEP_COLORS[stepName] || DEFAULT_STEP_COLOR;
}

/**
 * OSI layer colors for the 7-layer visualization.
 */
export const OSI_LAYER_COLORS = {
  7: { primary: '#6366f1', gradient: 'from-indigo-500 to-purple-500', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)', icon: '💻', pdu: 'Data' },
  6: { primary: '#22d3ee', gradient: 'from-cyan-400 to-teal-400', bg: 'rgba(34,211,238,0.1)', border: 'rgba(34,211,238,0.3)', icon: '🔒', pdu: 'Data' },
  5: { primary: '#f59e0b', gradient: 'from-amber-400 to-orange-500', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', icon: '🤝', pdu: 'Data' },
  4: { primary: '#22c55e', gradient: 'from-green-400 to-emerald-500', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.3)', icon: '📦', pdu: 'Segment' },
  3: { primary: '#8b5cf6', gradient: 'from-purple-400 to-violet-500', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.3)', icon: '🌐', pdu: 'Packet' },
  2: { primary: '#ec4899', gradient: 'from-pink-400 to-rose-500', bg: 'rgba(236,72,153,0.1)', border: 'rgba(236,72,153,0.3)', icon: '🔗', pdu: 'Frame' },
  1: { primary: '#a855f7', gradient: 'from-purple-400 to-fuchsia-500', bg: 'rgba(168,85,247,0.1)', border: 'rgba(168,85,247,0.3)', icon: '⚡', pdu: 'Bits' },
};

/**
 * Journey step type colors for the packet journey visualization.
 */
export const JOURNEY_TYPE_COLORS = {
  browser: { primary: '#6366f1', gradient: 'from-indigo-500 to-blue-500', icon: '🖥️', label: 'Browser' },
  dns: { primary: '#22d3ee', gradient: 'from-cyan-400 to-teal-400', icon: '🌐', label: 'DNS' },
  tcp: { primary: '#22c55e', gradient: 'from-green-400 to-emerald-500', icon: '🔌', label: 'TCP' },
  tls: { primary: '#f59e0b', gradient: 'from-amber-400 to-orange-500', icon: '🔒', label: 'TLS' },
  networking: { primary: '#8b5cf6', gradient: 'from-purple-400 to-violet-500', icon: '📦', label: 'Networking' },
  router: { primary: '#ec4899', gradient: 'from-pink-400 to-rose-500', icon: '📡', label: 'Router' },
  fw: { primary: '#ef4444', gradient: 'from-red-400 to-rose-500', icon: '🛡️', label: 'Firewall' },
  nat: { primary: '#f97316', gradient: 'from-orange-400 to-red-500', icon: '🔄', label: 'NAT' },
  backbone: { primary: '#14b8a6', gradient: 'from-teal-400 to-cyan-500', icon: '🌍', label: 'Backbone' },
  cdn: { primary: '#a855f7', gradient: 'from-purple-400 to-fuchsia-500', icon: '⚡', label: 'CDN' },
  server: { primary: '#3b82f6', gradient: 'from-blue-400 to-indigo-500', icon: '🖥️', label: 'Server' },
};

export function getJourneyColor(type) {
  return JOURNEY_TYPE_COLORS[type] || { primary: '#6366f1', gradient: 'from-indigo-500 to-purple-500', icon: '📍', label: 'Step' };
}

/**
 * Traceroute hop status colors.
 */
export const TRACE_STATUS_COLORS = {
  success: { primary: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.3)', icon: '✅', label: 'Success' },
  timeout: { primary: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', icon: '⏱️', label: 'Timeout' },
  filtered: { primary: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', icon: '🛡️', label: 'Filtered' },
  firewall_blocked: { primary: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', icon: '🚫', label: 'Blocked' },
  destination_reached: { primary: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)', icon: '🎯', label: 'Destination' },
};

export function getTraceStatusColor(status) {
  return TRACE_STATUS_COLORS[status] || { primary: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)', icon: '🔵', label: status };
}

/**
 * Traceroute hop type colors.
 */
export const TRACE_HOP_COLORS = {
  router: { primary: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)', icon: '📡', label: 'Router' },
  backbone: { primary: '#22d3ee', bg: 'rgba(34,211,238,0.1)', border: 'rgba(34,211,238,0.3)', icon: '🌍', label: 'Backbone' },
  isp: { primary: '#14b8a6', bg: 'rgba(20,184,166,0.1)', border: 'rgba(20,184,166,0.3)', icon: '📶', label: 'ISP' },
  cdn: { primary: '#a855f7', bg: 'rgba(168,85,247,0.1)', border: 'rgba(168,85,247,0.3)', icon: '⚡', label: 'CDN' },
  firewall: { primary: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', icon: '🛡️', label: 'Firewall' },
  destination: { primary: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.3)', icon: '🎯', label: 'Destination' },
};

export function getTraceHopColor(type) {
  return TRACE_HOP_COLORS[type] || { primary: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)', icon: '📡', label: 'Hop' };
}
