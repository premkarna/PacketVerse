import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * FirewallBlockView — Visualizes firewall rules blocking/rejecting traffic.
 * Shows packet flow through firewall with allow/drop/reject actions.
 */
export default function FirewallBlockView({ data }) {
  const [selectedRule, setSelectedRule] = useState(null);
  const [animatePacket, setAnimatePacket] = useState(false);

  if (!data) return null;

  const { name, description, error_code, browser_display, systems_affected, packet_flow, educational_explanation, retry_mechanism } = data;
  const severity = data.severity || 'warning';

  const severityConfig = {
    error: { primary: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', icon: '❌', label: 'Blocked' },
    warning: { primary: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', icon: '⚠️', label: 'Warning' },
    info: { primary: '#22d3ee', bg: 'rgba(34,211,238,0.1)', border: 'rgba(34,211,238,0.3)', icon: 'ℹ️', label: 'Info' },
    critical: { primary: '#dc2626', bg: 'rgba(220,38,38,0.15)', border: 'rgba(220,38,38,0.4)', icon: '💀', label: 'Critical' },
  };

  const sev = severityConfig[severity] || severityConfig.warning;

  // Simulated firewall rules for visualization
  const simulatedRules = [
    { id: 1, action: 'DROP', source: '0.0.0.0/0', destination: '10.0.0.1', port: 22, protocol: 'TCP', reason: 'SSH management access restricted' },
    { id: 2, action: 'DROP', source: '0.0.0.0/0', destination: '10.0.0.1', port: 25, protocol: 'TCP', reason: 'SMTP outbound blocked (spam prevention)' },
    { id: 3, action: 'ALLOW', source: '10.0.0.0/8', destination: '0.0.0.0/0', port: 80, protocol: 'TCP', reason: 'Internal HTTP access' },
    { id: 4, action: 'ALLOW', source: '10.0.0.0/8', destination: '0.0.0.0/0', port: 443, protocol: 'TCP', reason: 'Internal HTTPS access' },
    { id: 5, action: 'DROP', source: '10.0.0.0/8', destination: '10.0.0.1', port: 3306, protocol: 'TCP', reason: 'Database port blocked from web tier' },
    { id: 6, action: 'REJECT', source: '0.0.0.0/0', destination: '10.0.0.1', port: 8080, protocol: 'TCP', reason: 'Admin panel external access denied' },
  ];

  const actionColors = {
    ALLOW: { primary: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.3)' },
    DROP: { primary: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)' },
    REJECT: { primary: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)' },
  };

  const triggerPacketAnimation = () => {
    setAnimatePacket(true);
    setTimeout(() => setAnimatePacket(false), 3000);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg border flex-shrink-0"
          style={{ background: sev.bg, borderColor: sev.border }}>
          <span>{sev.icon}</span>
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-gray-200">{name}</h3>
          <p className="text-[10px] font-mono text-gray-500">{error_code}</p>
        </div>
      </div>

      {/* Firewall visualization */}
      <div className="relative p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-red-950/10 to-transparent" />

        {/* Firewall diagram */}
        <div className="relative flex items-center justify-center gap-4 py-6">
          {/* Client */}
          <motion.div
            animate={animatePacket ? { x: [0, 30, 30, 0] } : {}}
            transition={{ duration: 2, ease: 'easeInOut' }}
            className="w-16 h-16 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex flex-col items-center justify-center"
          >
            <span className="text-lg">💻</span>
            <span className="text-[7px] font-mono text-indigo-400 mt-0.5">Client</span>
          </motion.div>

          {/* Packet animation */}
          <AnimatePresence>
            {animatePacket && (
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  scale: [0, 1, 1, 0],
                  x: [0, 0, 0, 0],
                }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{ duration: 2, ease: 'easeInOut' }}
                className="absolute w-8 h-8 rounded-lg bg-red-500/20 border border-red-500/40 flex items-center justify-center"
                style={{ left: 'calc(50% - 60px)' }}
              >
                <span className="text-xs">📦</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Firewall */}
          <motion.div
            animate={animatePacket ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 0.5, repeat: animatePacket ? 3 : 0 }}
            className="w-20 h-20 rounded-xl flex flex-col items-center justify-center border-2"
            style={{
              background: 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(220,38,38,0.08))',
              borderColor: sev.border,
              boxShadow: animatePacket ? `0 0 20px ${sev.primary}33` : 'none',
            }}
          >
            <span className="text-2xl">🛡️</span>
            <span className="text-[7px] font-mono text-red-400 mt-0.5 font-bold">FIREWALL</span>
            <span className="text-[7px] font-mono text-red-500/70">{sev.label.toUpperCase()}</span>
          </motion.div>

          {/* Server */}
          <motion.div
            animate={animatePacket ? { x: [0, -30, -30, 0] } : {}}
            transition={{ duration: 2, ease: 'easeInOut' }}
            className="w-16 h-16 rounded-xl bg-green-500/10 border border-green-500/30 flex flex-col items-center justify-center"
          >
            <span className="text-lg">🖥️</span>
            <span className="text-[7px] font-mono text-green-400 mt-0.5">Server</span>
          </motion.div>
        </div>

        {/* Block indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <motion.div
            animate={animatePacket ? { rotate: [0, -10, 10, -10, 0] } : {}}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono"
            style={{ background: sev.bg, border: `1px solid ${sev.border}`, color: sev.primary }}
          >
            <span>🚫</span>
            <span>{sev.label.toUpperCase()}: Packet Dropped</span>
          </motion.div>
        </motion.div>

        <button
          onClick={triggerPacketAnimation}
          className="mt-2 w-full py-1.5 rounded-lg text-[10px] font-medium bg-[#060612] border border-[#1a1a4e]/60 text-gray-500 hover:text-indigo-400 hover:border-indigo-500/30 transition-all"
        >
          ▶️ Animate Packet Flow
        </button>
      </div>

      {/* Firewall Rules Table */}
      <div className="rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 overflow-hidden">
        <div className="p-2.5 border-b border-[#1a1a4e]/40">
          <h4 className="text-xs font-semibold text-gray-400">Firewall Rules</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[10px] font-mono">
            <thead>
              <tr className="border-b border-[#1a1a4e]/40">
                <th className="p-2 text-left text-gray-600 font-medium">Action</th>
                <th className="p-2 text-left text-gray-600 font-medium">Source</th>
                <th className="p-2 text-left text-gray-600 font-medium">Dest</th>
                <th className="p-2 text-left text-gray-600 font-medium">Port</th>
                <th className="p-2 text-left text-gray-600 font-medium">Proto</th>
                <th className="p-2 text-left text-gray-600 font-medium hidden sm:table-cell">Reason</th>
              </tr>
            </thead>
            <tbody>
              {simulatedRules.map((rule) => (
                <tr
                  key={rule.id}
                  onClick={() => setSelectedRule(selectedRule === rule.id ? null : rule.id)}
                  className="border-b border-[#1a1a4e]/20 cursor-pointer hover:bg-gray-900/30 transition-colors"
                  style={{
                    background: selectedRule === rule.id ? 'rgba(99,102,241,0.05)' : 'transparent',
                  }}
                >
                  <td className="p-2">
                    <span
                      className="px-1.5 py-0.5 rounded text-[8px] font-bold"
                      style={{
                        background: actionColors[rule.action]?.bg,
                        color: actionColors[rule.action]?.primary,
                        border: `1px solid ${actionColors[rule.action]?.border}`,
                      }}
                    >
                      {rule.action}
                    </span>
                  </td>
                  <td className="p-2 text-gray-400">{rule.source}</td>
                  <td className="p-2 text-gray-400">{rule.destination}</td>
                  <td className="p-2">
                    <span className="text-cyan-400">{rule.port}</span>
                  </td>
                  <td className="p-2 text-gray-500">{rule.protocol}</td>
                  <td className="p-2 text-gray-600 hidden sm:table-cell">{rule.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {selectedRule && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="p-2.5 bg-[#060612] border-t border-[#1a1a4e]/40"
          >
            <p className="text-[10px] text-gray-500">Rule #{selectedRule} selected — click to close</p>
          </motion.div>
        )}
      </div>

      {/* Description */}
      <p className="text-[11px] text-gray-500 leading-relaxed">{description}</p>

      {/* Browser display */}
      <div className="p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-xs">🌐</span>
          <span className="text-[10px] font-semibold text-gray-500">Browser Behavior</span>
        </div>
        <p className="text-[10px] font-mono text-amber-400/80">{browser_display}</p>
      </div>

      {/* Details collapsible */}
      <details className="group">
        <summary className="flex items-center gap-2 cursor-pointer text-xs text-gray-500 hover:text-gray-300 transition-colors">
          <span className="text-[10px] group-open:rotate-90 transition-transform">▶</span>
          Technical Details
        </summary>
        <div className="mt-2 space-y-3 pl-4">
          <div className="p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
            <h5 className="text-[10px] font-semibold text-gray-500 mb-1">📦 Packet Flow</h5>
            <p className="text-[10px] font-mono text-gray-600">{packet_flow}</p>
          </div>

          <div className="flex gap-2 p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
            <span className="text-sm flex-shrink-0">💡</span>
            <div>
              <h5 className="text-[10px] font-semibold text-gray-500 mb-1">Educational Explanation</h5>
              <p className="text-[10px] text-gray-600 leading-relaxed">{educational_explanation}</p>
            </div>
          </div>

          <div className="flex gap-2 p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
            <span className="text-sm flex-shrink-0">🔄</span>
            <div>
              <h5 className="text-[10px] font-semibold text-gray-500 mb-1">Retry Mechanism</h5>
              <p className="text-[10px] text-gray-600">{retry_mechanism}</p>
            </div>
          </div>

          {systems_affected && (
            <div className="p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
              <h5 className="text-[10px] font-semibold text-gray-500 mb-1">Systems Affected</h5>
              <div className="flex flex-wrap gap-1">
                {systems_affected.map((sys, i) => (
                  <span key={i} className="px-1.5 py-0.5 rounded text-[8px] font-mono bg-gray-800/50 text-gray-500 border border-gray-700/50">
                    {sys}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </details>
    </div>
  );
}
