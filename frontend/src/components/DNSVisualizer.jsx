import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProtocolCard from './ProtocolCard';
import { getStepColor } from '../utils/colors';
import { fadeInUp, staggerContainer } from '../utils/animations';

/**
 * DNSVisualizer — Displays the full DNS resolution flow with animated steps,
 * server info, packet flow effects, and educational explanations.
 */
export default function DNSVisualizer({ data }) {
  const [activeStepIndex, setActiveStepIndex] = useState(null);
  const [viewMode, setViewMode] = useState('steps'); // 'steps' | 'flow' | 'servers'

  const { url_breakdown, domain_valid, resolution_steps, final_ip_addresses, dns_servers_used, total_query_time_ms, error } = data;

  const hasSteps = resolution_steps?.length > 0;
  const hasIps = final_ip_addresses?.length > 0;

  // Memoize sorted steps
  const sortedSteps = useMemo(() => {
    if (!resolution_steps) return [];
    return [...resolution_steps].sort((a, b) => a.step_number - b.step_number);
  }, [resolution_steps]);

  if (error && !hasSteps) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-16"
      >
        <div className="text-5xl mb-4">⚠️</div>
        <h2 className="text-xl font-semibold text-red-400 mb-2">Resolution Failed</h2>
        <p className="text-sm text-gray-500 font-mono max-w-lg mx-auto">{error}</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="space-y-8"
    >
      {/* Summary Header */}
      <motion.div variants={fadeInUp} className="glass-card p-5 sm:p-6 glow-blue">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-lg sm:text-xl font-bold text-white">DNS Resolution Results</h2>
              <span className={`px-2 py-0.5 rounded text-xs font-mono font-medium ${
                hasIps ? 'bg-green-500/10 text-green-400 border border-green-500/30' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30'
              }`}>
                {hasIps ? 'Resolved' : 'Partial'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
              {/* Domain */}
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Domain</span>
                <span className="font-mono text-cyan-400 font-medium">{url_breakdown?.domain || 'N/A'}</span>
              </div>

              {/* Protocol */}
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Protocol</span>
                <span className="protocol-tag">{url_breakdown?.protocol || 'https'}</span>
              </div>

              {/* Port */}
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Port</span>
                <span className="font-mono text-gray-300">{url_breakdown?.port || 443}</span>
              </div>

              {/* Query Time */}
              <div className="flex items-center gap-2">
                <span className="text-gray-500">Time</span>
                <span className="font-mono text-cyan-400">{total_query_time_ms?.toFixed(1) || '0'}ms</span>
              </div>
            </div>
          </div>

          {/* Path + Query */}
          {url_breakdown?.path && url_breakdown.path !== '/' && (
            <div className="hidden sm:block max-w-xs">
              <span className="text-xs text-gray-500 block mb-1">Path</span>
              <span className="text-xs font-mono text-gray-400 truncate block">{url_breakdown.path}</span>
              {url_breakdown.query && (
                <span className="text-xs font-mono text-gray-600 truncate block">?{url_breakdown.query}</span>
              )}
            </div>
          )}
        </div>

        {/* Resolved IPs */}
        {hasIps && (
          <div className="mt-4 pt-4 border-t border-[#1a1a4e]/60">
            <div className="flex items-center flex-wrap gap-3">
              <span className="text-xs text-gray-500 font-medium">Resolved IP Addresses:</span>
              {final_ip_addresses.map((ip, i) => (
                <code
                  key={i}
                  className="px-3 py-1.5 rounded-lg text-sm font-mono bg-indigo-500/10 border border-indigo-500/30 text-indigo-300"
                >
                  {ip}
                </code>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {/* View Mode Tabs */}
      <motion.div variants={fadeInUp} className="flex gap-1 p-1 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 w-fit">
        {[
          { id: 'steps', label: 'Step-by-Step', icon: '📋' },
          { id: 'flow', label: 'Flow View', icon: '🔄' },
          { id: 'servers', label: 'Servers', icon: '🖥️' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setViewMode(tab.id)}
            className={`
              px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200
              ${viewMode === tab.id
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 shadow-lg'
                : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 border border-transparent'
              }
            `}
          >
            <span className="mr-1.5">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </motion.div>

      {/* Error banner (non-blocking) */}
      {error && hasSteps && (
        <motion.div variants={fadeInUp} className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
          <div className="flex items-center gap-2">
            <span>⚠️</span>
            <span className="text-xs font-mono text-yellow-400">{error}</span>
          </div>
        </motion.div>
      )}

      {/* === Steps View === */}
      {viewMode === 'steps' && (
        <div className="space-y-0">
          {sortedSteps.map((step, index) => (
            <div key={step.step_number || index}>
              {/* Connector line between steps */}
              {index > 0 && (
                <div className="flex justify-center py-1">
                  <div className="relative w-0.5 h-8">
                    <motion.div
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ delay: index * 0.15, duration: 0.3 }}
                      className="w-full h-full bg-gradient-to-b from-indigo-500/40 to-cyan-400/40 origin-top"
                    />
                    {/* Animated packet dot */}
                    <motion.div
                      className="absolute -left-1 top-0 w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]"
                      animate={{
                        top: ['0%', '100%'],
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear', delay: index * 0.5 }}
                      style={{ marginTop: '-4px' }}
                    />
                  </div>
                </div>
              )}

              <ProtocolCard
                step={step}
                index={index}
                isActive={activeStepIndex === index}
                onHover={setActiveStepIndex}
              />
            </div>
          ))}
        </div>
      )}

      {/* === Flow View === */}
      {viewMode === 'flow' && (
        <motion.div variants={fadeInUp} className="glass-card p-5 sm:p-6 overflow-hidden">
          <h3 className="text-sm font-semibold text-gray-300 mb-6">DNS Resolution Flow</h3>

          <div className="relative">
            {/* Flow path */}
            <svg className="w-full h-auto" viewBox={`0 0 800 ${Math.max(500, sortedSteps.length * 70 + 100)}`} fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Background grid */}
              <defs>
                <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(99,102,241,0.05)" strokeWidth="0.5" />
                </pattern>
                <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.1" />
                  <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.1" />
                </linearGradient>
                {sortedSteps.map((step, i) => {
                  const color = getStepColor(step.step_name);
                  return (
                    <filter key={i} id={`glow-${i}`}>
                      <feGaussianBlur stdDeviation="3" result="blur" />
                      <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                  );
                })}
              </defs>

              <rect width="800" height="500" fill="url(#grid)" rx="12" />

              {/* Connection lines */}
              {(() => {
                // Simple node positions in a vertical-ish layout
                const nodes = sortedSteps.map((_, i) => ({
                  x: 400,
                  y: 50 + i * 70,
                }));

                return nodes.slice(0, -1).map((node, i) => {
                  const nextNode = nodes[i + 1];
                  const midX = (node.x + nextNode.x) / 2;
                  const midY = (node.y + nextNode.y) / 2;
                  return (
                    <g key={`conn-${i}`}>
                      <line
                        x1={node.x} y1={node.y + 20}
                        x2={nextNode.x} y2={nextNode.y - 20}
                        stroke="url(#lineGrad)"
                        strokeWidth="1.5"
                        strokeDasharray="6 4"
                      />
                      {/* Animated dot on line */}
                      <motion.circle
                        cx={midX} cy={midY}
                        r="4"
                        fill="#22d3ee"
                        filter="url(#glow-0)"
                        animate={{
                          cx: [node.x, nextNode.x],
                          cy: [node.y + 20, nextNode.y - 20],
                          opacity: [0, 1, 0],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          delay: i * 0.3,
                          ease: 'easeInOut',
                        }}
                      />
                    </g>
                  );
                });
              })()}

              {/* Nodes */}
              {sortedSteps.map((step, i) => {
                const colors = getStepColor(step.step_name);
                const y = 50 + i * 70;
                return (
                  <g key={`node-${i}`}>
                    <motion.circle
                      cx={400} cy={y}
                      r="24"
                      fill={colors.bg}
                      stroke={colors.primary}
                      strokeWidth="2"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.15, type: 'spring' }}
                    />
                    <text x={400} y={y + 1} textAnchor="middle" dominantBaseline="central" fontSize="18">
                      {colors.icon}
                    </text>
                    <text x={400} y={y + 40} textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                      {step.step_name.length > 25 ? step.step_name.slice(0, 23) + '...' : step.step_name}
                    </text>
                    <text x={400} y={y + 52} textAnchor="middle" fill={step.status === 'success' ? '#22c55e' : '#ef4444'} fontSize="8" fontFamily="monospace">
                      {step.duration_ms.toFixed(0)}ms
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </motion.div>
      )}

      {/* === Servers View === */}
      {viewMode === 'servers' && dns_servers_used && (
        <motion.div variants={fadeInUp}>
          <h3 className="text-sm font-semibold text-gray-300 mb-4">DNS Servers Queried</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {dns_servers_used.map((server, i) => {
              const typeColors = {
                root: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-400', label: 'Root' },
                tld: { bg: 'bg-green-500/10', border: 'border-green-500/30', text: 'text-green-400', label: 'TLD' },
                authoritative: { bg: 'bg-purple-500/10', border: 'border-purple-500/30', text: 'text-purple-400', label: 'Authoritative' },
                recursive: { bg: 'bg-pink-500/10', border: 'border-pink-500/30', text: 'text-pink-400', label: 'Recursive' },
              };
              const tc = typeColors[server.type] || typeColors.recursive;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={`${tc.bg} ${tc.border} border rounded-xl p-4`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-mono font-medium px-2 py-0.5 rounded ${tc.bg} ${tc.text} border ${tc.border}`}>
                      {tc.label}
                    </span>
                    <code className="text-xs font-mono text-gray-500">{server.ip_address}</code>
                  </div>
                  <h4 className="text-sm font-medium text-gray-200 mb-1">{server.name}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{server.description}</p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Summary footer */}
      <motion.div variants={fadeInUp} className="text-center pt-4">
        <div className="flex items-center justify-center gap-4 text-xs text-gray-600">
          <span>
            Steps: <span className="text-gray-400 font-mono">{sortedSteps.length}</span>
          </span>
          <span>·</span>
          <span>
            Servers: <span className="text-gray-400 font-mono">{dns_servers_used?.length || 0}</span>
          </span>
          <span>·</span>
          <span>
            Total: <span className="text-cyan-400 font-mono">{total_query_time_ms?.toFixed(1) || '0'}ms</span>
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
