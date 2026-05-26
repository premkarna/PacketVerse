import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { getBackbone } from '../../services/routingApi';

/**
 * BackboneMap — Interactive visualization of the internet backbone,
 * showing Tier 1 ISPs, Internet Exchange Points, and undersea cables.
 */
export default function BackboneMap() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('overview');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try { const r = await getBackbone(); setData(r); }
    catch { setData(null); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <div className="p-6 text-center text-gray-500 text-[10px] font-mono">Loading backbone topology...</div>;
  if (!data) return <div className="p-6 text-center text-red-400 text-[10px] font-mono">Failed to load backbone data.</div>;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '🌐' },
    { id: 'ixps', label: 'IXPs', icon: '🏢' },
    { id: 'cables', label: 'Undersea Cables', icon: '🌊' },
  ];

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">🌐 Internet Backbone</h3>
            <p className="text-[10px] text-gray-500 mt-1">{data.description}</p>
          </div>
          <button onClick={fetchData} className="px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 text-[10px] font-mono hover:bg-indigo-600/30 transition-colors">↻ Refresh</button>
        </div>

        <div className="flex gap-1 p-1 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/40 mb-4">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setView(t.id)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-[10px] font-mono transition-all ${view === t.id ? 'bg-indigo-600/20 text-indigo-300' : 'text-gray-600 hover:text-gray-400'}`}>
              <span>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>

        {view === 'overview' && (
          <div className="space-y-4">
            {/* Topology graph */}
            <div className="p-4 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
              <h4 className="text-[10px] font-mono text-gray-400 mb-3">Backbone Connectivity</h4>
              <svg viewBox="0 0 500 300" className="w-full h-auto">
                {(() => {
                  const nodes = data.nodes || [];
                  const links = data.links || [];
                  const positions = {};
                  const cols = 4;
                  nodes.forEach((n, i) => {
                    const col = i % cols;
                    const row = Math.floor(i / cols);
                    positions[n.node_id] = { x: 60 + col * 110, y: 40 + row * 60 };
                  });
                  return (
                    <>
                      {links.map((l, i) => {
                        const s = positions[l.source], t = positions[l.target];
                        if (!s || !t) return null;
                        return (
                          <g key={i}>
                            <line x1={s.x} y1={s.y} x2={t.x} y2={t.y}
                              stroke={l.type === 'undersea' ? '#22d3ee' : '#6366f1'}
                              strokeWidth={Math.log2(l.bandwidth_gbps || 100) / 2} opacity={0.3} />
                            {l.type === 'undersea' && (
                              <text x={(s.x + t.x) / 2} y={(s.y + t.y) / 2 - 5} fill="#22d3ee" fontSize="6" textAnchor="middle" fontFamily="monospace">🌊</text>
                            )}
                          </g>
                        );
                      })}
                      {nodes.map((n) => {
                        const pos = positions[n.node_id];
                        if (!pos) return null;
                        const isTier1 = n.is_tier1;
                        const isIXP = n.node_type === 'ixp';
                        return (
                          <g key={n.node_id}>
                            <circle cx={pos.x} cy={pos.y} r={isIXP ? 8 : 10}
                              fill={isTier1 ? '#7f1d1d' : isIXP ? '#1e3a5f' : '#1e1b4b'}
                              stroke={isTier1 ? '#ef4444' : isIXP ? '#22d3ee' : '#6366f1'}
                              strokeWidth={2} />
                            <text x={pos.x} y={pos.y + 4} fill="#e2e8f0" fontSize="6" textAnchor="middle" fontFamily="monospace">
                              {n.name?.split(' ')[0] || n.node_id}
                            </text>
                            <text x={pos.x} y={pos.y + 16} fill="#64748b" fontSize="5" textAnchor="middle" fontFamily="monospace">
                              {n.bandwidth_gbps ? `${(n.bandwidth_gbps / 1000).toFixed(0)}Tbps` : ''}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
            </div>

            {/* Nodes list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(data.nodes || []).map((node, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className={`p-2 rounded-lg border ${
                    node.is_tier1 ? 'bg-red-500/5 border-red-500/20' :
                    node.node_type === 'ixp' ? 'bg-cyan-500/5 border-cyan-500/20' :
                    'bg-indigo-500/5 border-indigo-500/20'
                  }`}>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-gray-200">{node.name}</span>
                    <span className={`px-1 py-0.5 rounded text-[8px] font-mono ${
                      node.is_tier1 ? 'bg-red-500/20 text-red-300' :
                      node.node_type === 'ixp' ? 'bg-cyan-500/20 text-cyan-300' :
                      'bg-purple-500/20 text-purple-300'
                    }`}>{node.is_tier1 ? 'Tier 1' : node.node_type === 'ixp' ? 'IXP' : 'CDN'}</span>
                  </div>
                  <p className="text-[8px] text-gray-500 mt-0.5">{node.city}, {node.country}</p>
                  <p className="text-[8px] text-gray-600">AS{node.as_number} • {node.bandwidth_gbps ? `${(node.bandwidth_gbps / 1000).toFixed(0)} Tbps` : ''}</p>
                  {node.description && <p className="text-[8px] text-gray-600 mt-0.5">{node.description}</p>}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {view === 'ixps' && (
          <div className="space-y-3">
            {(data.ixps || []).map((ixp, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/20">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-gray-200">{ixp.name}</span>
                  <span className="text-[8px] text-cyan-300 font-mono">{ixp.short_name}</span>
                </div>
                <p className="text-[9px] text-gray-400">{ixp.city}, {ixp.country}</p>
                <div className="flex gap-3 mt-1 text-[9px] font-mono">
                  <span className="text-gray-500">Members: <span className="text-cyan-300">{ixp.member_count}</span></span>
                  <span className="text-gray-500">Throughput: <span className="text-cyan-300">{ixp.throughput_gbps} Gbps</span></span>
                </div>
                <p className="text-[8px] text-gray-600 mt-1">{ixp.description}</p>
              </motion.div>
            ))}
          </div>
        )}

        {view === 'cables' && (
          <div className="space-y-3">
            {(data.undersea_cables || []).map((cable, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="p-3 rounded-lg bg-cyan-500/5 border border-cyan-500/20">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-gray-200">🌊 {cable.name}</span>
                  <span className="text-[8px] text-cyan-300 font-mono">Live: {cable.ready_for_service}</span>
                </div>
                <div className="flex gap-3 mt-1 text-[9px] font-mono">
                  <span className="text-gray-500">Length: <span className="text-cyan-300">{cable.length_km?.toLocaleString()} km</span></span>
                  <span className="text-gray-500">Capacity: <span className="text-cyan-300">{cable.capacity_gbps?.toLocaleString()} Gbps</span></span>
                </div>
                <p className="text-[8px] text-gray-600 mt-1">Landing Points: {cable.landing_points?.join(' • ')}</p>
                <p className="text-[8px] text-gray-600">Owners: {cable.owners?.join(', ')}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
