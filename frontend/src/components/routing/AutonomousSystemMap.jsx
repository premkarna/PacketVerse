import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { getASList } from '../../services/routingApi';

/**
 * AutonomousSystemMap — Interactive visualization of AS peering relationships.
 */
export default function AutonomousSystemMap() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAS, setSelectedAS] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try { const r = await getASList(); setData(r); }
    catch { setData([]); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <div className="p-6 text-center text-gray-500 text-[10px] font-mono">Loading Autonomous Systems...</div>;

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">🏛️ Autonomous System Peering Map</h3>
            <p className="text-[10px] text-gray-500 mt-1">AS peering relationships showing internet hierarchy from Tier 1 to edge networks.</p>
          </div>
          <button onClick={fetchData} className="px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 text-[10px] font-mono hover:bg-indigo-600/30 transition-colors">↻ Refresh</button>
        </div>

        {/* Tier Legend */}
        <div className="flex flex-wrap gap-3 mb-4 text-[10px] font-mono">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-500"></span> Tier 1</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Tier 2</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span> Tier 3</span>
          <span className="text-gray-600 ml-auto">Click an AS to see details</span>
        </div>

        {/* AS Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(data || []).map((as, i) => {
            const isSelected = selectedAS?.as_number === as.as_number;
            return (
              <motion.button key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedAS(isSelected ? null : as)}
                className={`text-left p-3 rounded-lg border transition-all ${
                  as.tier === 1
                    ? 'bg-red-500/5 border-red-500/20 hover:border-red-500/40'
                    : as.tier === 2
                    ? 'bg-amber-500/5 border-amber-500/20 hover:border-amber-500/40'
                    : 'bg-cyan-500/5 border-cyan-500/20 hover:border-cyan-500/40'
                } ${isSelected ? 'ring-2 ring-indigo-500/40' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-mono text-gray-200 font-semibold">AS{as.as_number}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono ${
                    as.tier === 1 ? 'bg-red-500/20 text-red-300' :
                    as.tier === 2 ? 'bg-amber-500/20 text-amber-300' :
                    'bg-cyan-500/20 text-cyan-300'
                  }`}>Tier {as.tier}</span>
                </div>
                <p className="text-[9px] text-gray-400 truncate mb-1">{as.name}</p>
                <p className="text-[8px] text-gray-600">{as.country}</p>
                <div className="flex items-center gap-1 mt-1.5 text-[8px] text-gray-600">
                  <span>Peers: {as.peers?.length || 0}</span>
                  {as.upstream?.length > 0 && <span>• Upstream: {as.upstream.length}</span>}
                  {as.downstream?.length > 0 && <span>• Downstream: {as.downstream.length}</span>}
                </div>
                {isSelected && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    className="mt-2 pt-2 border-t border-[#1a1a4e]/60">
                    {(as.ipv4_prefixes || []).length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-1">
                        {(as.ipv4_prefixes || []).map((p, j) => (
                          <span key={j} className="px-1 py-0.5 rounded bg-gray-800 text-[8px] text-gray-500 font-mono">{p}</span>
                        ))}
                      </div>
                    )}
                    <p className="text-[9px] text-gray-500">{as.description}</p>
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Peering Visualization */}
        <div className="mt-4 p-4 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
          <h4 className="text-[10px] font-mono text-gray-400 mb-3">Peering Graph</h4>
          <svg viewBox="0 0 500 300" className="w-full h-auto">
            {(() => {
              const tiers = { 1: [], 2: [], 3: [] };
              data.forEach((as, i) => tiers[as.tier]?.push({ ...as, idx: i }));
              const tierPositions = {};
              const yPositions = { 1: 60, 2: 150, 3: 250 };
              Object.entries(tiers).forEach(([tier, asns]) => {
                asns.forEach((as, i) => {
                  tierPositions[as.as_number] = { x: (i + 1) * (500 / (asns.length + 1)), y: yPositions[tier] };
                });
              });
              return (
                <>
                  {/* Edges */}
                  {data.map((as) => {
                    const pos = tierPositions[as.as_number];
                    if (!pos) return null;
                    const allPeers = [...(as.peers || []), ...(as.upstream || [])];
                    return allPeers.map((peer, j) => {
                      const peerPos = tierPositions[peer];
                      if (!peerPos) return null;
                      return (
                        <line key={`${as.as_number}-${peer}`} x1={pos.x} y1={pos.y} x2={peerPos.x} y2={peerPos.y}
                          stroke={selectedAS?.as_number === as.as_number ? '#6366f1' : '#1a1a4e'}
                          strokeWidth={selectedAS?.as_number === as.as_number ? 2 : 0.5} opacity={0.3} />
                      );
                    });
                  })}
                  {/* Nodes */}
                  {data.map((as) => {
                    const pos = tierPositions[as.as_number];
                    if (!pos) return null;
                    return (
                      <g key={as.as_number} onClick={() => setSelectedAS(selectedAS?.as_number === as.as_number ? null : as)} style={{ cursor: 'pointer' }}>
                        <circle cx={pos.x} cy={pos.y} r={12}
                          fill={selectedAS?.as_number === as.as_number ? '#6366f1' : as.tier === 1 ? '#7f1d1d' : as.tier === 2 ? '#78350f' : '#164e63'}
                          stroke={as.tier === 1 ? '#ef4444' : as.tier === 2 ? '#f59e0b' : '#22d3ee'}
                          strokeWidth={selectedAS?.as_number === as.as_number ? 3 : 1.5} />
                        <text x={pos.x} y={pos.y + 4} fill="#e2e8f0" fontSize="7" textAnchor="middle" fontFamily="monospace">AS{as.as_number}</text>
                        <text x={pos.x} y={pos.y + 22} fill="#64748b" fontSize="6" textAnchor="middle">{as.name?.split(' - ')[0] || ''}</text>
                      </g>
                    );
                  })}
                </>
              );
            })()}
          </svg>
        </div>
      </div>
    </div>
  );
}
