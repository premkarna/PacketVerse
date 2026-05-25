import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OSI_LAYER_COLORS } from '../utils/colors';

/**
 * OSIVisualizer — Shows OSI 7-layer model and TCP/IP 4-layer model with
 * encapsulation/decapsulation animations and detailed educational data.
 */
export default function OSIVisualizer({ osiData, tcpipData }) {
  const [activeView, setActiveView] = useState('layers');
  const [expandedLayer, setExpandedLayer] = useState(null);
  const [showEncapsulation, setShowEncapsulation] = useState(false);

  if (!osiData) return null;

  const { osi_layers, encapsulation_steps, decapsulation_steps, domain, dest_ip, protocol, summary } = osiData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-1">
          OSI <span className="heading-gradient">Model</span> Visualization
        </h2>
        <p className="text-xs text-gray-500 font-mono">
          {domain} &rarr; {dest_ip} &middot; {protocol}
        </p>
      </div>

      {/* View Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {[
          { id: 'layers', label: '7 Layers', icon: '📚' },
          { id: 'tcpip', label: 'TCP/IP Model', icon: '🌐' },
          { id: 'encapsulation', label: 'Encapsulation', icon: '📦' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveView(tab.id); setShowEncapsulation(tab.id === 'encapsulation'); }}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
              activeView === tab.id
                ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shadow-lg shadow-indigo-500/10'
                : 'text-gray-500 border border-[#1a1a4e]/40 hover:border-indigo-500/30 hover:text-gray-300'
            }`}
          >
            <span className="mr-1.5">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
      >
        <div className="flex items-start gap-3">
          <span className="text-lg flex-shrink-0 mt-0.5">💡</span>
          <p className="text-xs text-gray-400 leading-relaxed">{summary}</p>
        </div>
      </motion.div>

      {/* OSI Layers View */}
      {activeView === 'layers' && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-300 text-center mb-4">
            OSI 7-Layer Model <span className="text-gray-600 font-normal">(Application &rarr; Physical)</span>
          </h3>
          {osi_layers.map((layer, i) => {
            const colors = OSI_LAYER_COLORS[layer.layer] || OSI_LAYER_COLORS[7];
            const isExpanded = expandedLayer === layer.layer;
            return (
              <motion.div
                key={layer.layer}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08, duration: 0.3 }}
                className="relative"
              >
                {/* Connector line */}
                {i < osi_layers.length - 1 && (
                  <div className="absolute left-6 top-14 bottom-0 w-px bg-gradient-to-b from-indigo-500/30 to-transparent" />
                )}
                <div
                  onClick={() => setExpandedLayer(isExpanded ? null : layer.layer)}
                  className={`relative overflow-hidden rounded-xl border transition-all duration-300 cursor-pointer ${
                    isExpanded ? 'border-indigo-500/50 shadow-[0_0_25px_rgba(99,102,241,0.15)]' : 'border-[#1a1a4e]/60 hover:border-indigo-500/30'
                  }`}
                  style={{ background: `linear-gradient(135deg, ${colors.bg}, rgba(6,6,18,0.8))` }}
                >
                  {/* Accent bar */}
                  <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: `linear-gradient(90deg, ${colors.primary}, transparent)` }} />

                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {/* Layer badge */}
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 border"
                          style={{ background: colors.bg, borderColor: colors.border }}>
                          {colors.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-800/50 text-gray-500 border border-gray-700/30">
                              Layer {layer.layer}
                            </span>
                            <span className="text-[10px] font-mono text-gray-500">{layer.pdu}</span>
                          </div>
                          <h4 className="text-sm font-semibold text-gray-200 mt-0.5">{layer.name}</h4>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[10px] font-mono px-2 py-1 rounded bg-gray-800/50 text-cyan-400 border border-gray-700/30">
                          {layer.protocol}
                        </span>
                        <motion.span
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                          className="text-gray-600 text-sm"
                        >
                          ▼
                        </motion.span>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: 'easeInOut' }}
                          className="overflow-hidden"
                        >
                          <div className="mt-4 pt-4 border-t border-gray-800/50 space-y-4">
                            {/* Description */}
                            <p className="text-xs text-gray-400 leading-relaxed">{layer.description}</p>

                            {/* Encapsulation */}
                            <div className="p-3 rounded-lg bg-gray-900/50 border border-gray-800/50">
                              <div className="flex items-center gap-2 mb-2">
                                <svg className="w-3.5 h-3.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Encapsulation</span>
                              </div>
                              <p className="text-xs text-gray-500">{layer.encapsulation_detail}</p>
                            </div>

                            {/* Key Headers */}
                            <div>
                              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-2 block">Key Headers</span>
                              <div className="flex flex-wrap gap-1.5">
                                {layer.key_headers.map((header, j) => (
                                  <span key={j} className="px-2 py-1 rounded-md bg-gray-800/50 border border-gray-700/30 text-[10px] font-mono text-gray-400">
                                    {header}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Devices */}
                            <div>
                              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-2 block">Operating Devices</span>
                              <div className="flex flex-wrap gap-1.5">
                                {layer.devices.map((device, j) => (
                                  <span key={j} className="px-2 py-1 rounded-md bg-indigo-900/20 border border-indigo-800/30 text-[10px] font-mono text-indigo-400">
                                    {device}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Visual representation */}
                            <div className="p-3 rounded-lg bg-gray-950 border border-gray-800/50">
                              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-2 block">Packet Structure</span>
                              <code className="text-[10px] font-mono text-gray-500 break-all">
                                {layer.layer === 7 && '[ HTTP GET / HTTP/1.1 ]'}
                                {layer.layer === 6 && '[ TLS Record | Encrypted HTTP data ]'}
                                {layer.layer === 5 && '[ Session | TLS Record | Encrypted HTTP data ]'}
                                {layer.layer === 4 && '[ TCP | SrcPort:54321 | DstPort:443 | ↑ data from above ]'}
                                {layer.layer === 3 && '[ IP | Src:192.168.1.100 | Dst:' + dest_ip + ' | ↑ TCP segment ]'}
                                {layer.layer === 2 && '[ Eth | SrcMAC:AA:BB:CC:DD:EE:FF | DstMAC:GW-MAC | ↑ IP packet | FCS ]'}
                                {layer.layer === 1 && '[ ... 10110010 01101001 ... (raw bits on wire) ]'}
                              </code>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* TCP/IP Model View */}
      {activeView === 'tcpip' && tcpipData && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-300 text-center mb-4">
            TCP/IP Model <span className="text-gray-600 font-normal">(4 Layers)</span>
          </h3>
          {tcpipData.tcp_ip_layers.map((layer, i) => {
            const colors = OSI_LAYER_COLORS[layer.layer === 4 ? 7 : layer.layer === 3 ? 4 : layer.layer === 2 ? 3 : 1];
            return (
              <motion.div
                key={layer.layer}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="relative overflow-hidden rounded-xl border border-[#1a1a4e]/60 p-4"
                style={{ background: `linear-gradient(135deg, ${colors.bg}, rgba(6,6,18,0.8))` }}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 border"
                    style={{ background: colors.bg, borderColor: colors.border }}>
                    {colors.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-800/50 text-gray-500 border border-gray-700/30">
                        Layer {layer.layer}
                      </span>
                      <span className="text-xs font-semibold text-gray-200">{layer.name}</span>
                      <span className="text-[10px] font-mono text-gray-500">{layer.pdu}</span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-2 leading-relaxed">{layer.description}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="text-[10px] font-mono text-cyan-400">Protocols:</span>
                      <span className="text-[10px] font-mono text-gray-400">{layer.protocols}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <span className="text-[10px] font-mono text-gray-600">OSI equivalent:</span>
                      <span className="text-[10px] font-mono text-gray-500">{layer.osi_equivalent}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Encapsulation / Decapsulation View */}
      {activeView === 'encapsulation' && (
        <div className="space-y-4">
          {/* Toggle between encapsulation and decapsulation */}
          <div className="flex items-center justify-center gap-4 mb-4">
            <button
              onClick={() => setShowEncapsulation(true)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                showEncapsulation ? 'bg-green-600/30 text-green-300 border border-green-500/40' : 'text-gray-500 border border-[#1a1a4e]/40'
              }`}
            >
              📥 Encapsulation (Send)
            </button>
            <button
              onClick={() => setShowEncapsulation(false)}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                !showEncapsulation ? 'bg-cyan-600/30 text-cyan-300 border border-cyan-500/40' : 'text-gray-500 border border-[#1a1a4e]/40'
              }`}
            >
              📤 Decapsulation (Receive)
            </button>
          </div>

          <h3 className="text-sm font-semibold text-gray-300 text-center mb-2">
            {showEncapsulation ? 'Encapsulation' : 'Decapsulation'}
            <span className="text-gray-600 font-normal">
              {' '}— {showEncapsulation ? 'Adding headers from L7 to L1' : 'Removing headers from L1 to L7'}
            </span>
          </h3>

          {/* Encapsulation/Decapsulation steps as a stacked visual */}
          <div className="space-y-2">
            {(showEncapsulation ? encapsulation_steps : decapsulation_steps).map((step, i) => {
              const layerNum = parseInt(step.layer_name.match(/L(\d)/)?.[1] || '1');
              const colors = OSI_LAYER_COLORS[layerNum] || OSI_LAYER_COLORS[7];
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="relative"
                >
                  {/* Arrow connector */}
                  {i < (showEncapsulation ? encapsulation_steps : decapsulation_steps).length - 1 && (
                    <div className="flex justify-center py-1">
                      <motion.div
                        animate={{ y: [0, 3, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="text-gray-700 text-xs"
                      >
                        {showEncapsulation ? '⬇' : '⬆'}
                      </motion.div>
                    </div>
                  )}
                  <div className="p-3 rounded-lg border border-[#1a1a4e]/60"
                    style={{ background: `linear-gradient(135deg, ${colors.bg}, rgba(6,6,18,0.8))` }}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0 border"
                        style={{ background: colors.bg, borderColor: colors.border }}>
                        {colors.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-mono text-gray-500">Step {step.step}</span>
                          <span className="text-xs font-medium text-gray-200">{step.layer_name}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-800/50 text-gray-500 border border-gray-700/30">
                            {step.pdu}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-1">{step.data_added}</p>
                        <div className="mt-1.5 p-1.5 rounded bg-[#060612] border border-gray-800/50">
                          <code className="text-[9px] font-mono text-gray-600 break-all">{step.visual_representation}</code>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
