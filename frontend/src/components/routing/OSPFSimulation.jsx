import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { simulateOSPF } from '../../services/routingApi';

/**
 * OSPFSimulation — Interactive OSPF visualization with areas, LSAs, neighbors, and SPF tree.
 */
export default function OSPFSimulation() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('topology'); // topology, neighbors, lsdb, spf

  const fetchData = useCallback(async () => {
    setLoading(true);
    try { const r = await simulateOSPF(); setData(r); }
    catch { setData(null); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <div className="p-6 text-center text-gray-500 text-[10px] font-mono">Loading OSPF simulation...</div>;
  if (!data) return <div className="p-6 text-center text-red-400 text-[10px] font-mono">Failed to load OSPF data.</div>;

  const tabs = [
    { id: 'topology', label: 'Topology', icon: '🔄' },
    { id: 'neighbors', label: 'Neighbors', icon: '🤝' },
    { id: 'lsdb', label: 'LS Database', icon: '🗃️' },
    { id: 'spf', label: 'SPF Tree', icon: '🌳' },
  ];

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">🔄 OSPF — Open Shortest Path First</h3>
            <p className="text-[10px] text-gray-500 mt-1">{data.description}</p>
          </div>
          <button onClick={fetchData} className="px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 text-[10px] font-mono hover:bg-indigo-600/30 transition-colors">↻ Refresh</button>
        </div>

        {/* Sub-tabs */}
        <div className="flex gap-1 p-1 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/40 mb-4">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setView(t.id)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-[10px] font-mono transition-all ${view === t.id ? 'bg-indigo-600/20 text-indigo-300' : 'text-gray-600 hover:text-gray-400'}`}>
              <span>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>

        {view === 'topology' && (
          <div className="space-y-4">
            {/* Areas */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(data.areas || []).map((area, i) => (
                <motion.div key={i} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
                  className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${
                      area.area_type === 'backbone' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                      area.area_type === 'stub' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    }`}>{area.area_type.toUpperCase()}</span>
                  </div>
                  <p className="text-xs font-mono text-gray-200">Area {area.area_id}</p>
                  <p className="text-[10px] text-gray-500">Routers: {area.routers?.join(', ') || '—'}</p>
                  <p className="text-[10px] text-gray-500">LSAs: {area.lsdb_count} | SPF runs: {area.spf_runs}</p>
                </motion.div>
              ))}
            </div>

            {/* Topology links */}
            <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
              <h4 className="text-[10px] font-mono text-gray-400 mb-2">Network Links</h4>
              <div className="space-y-1">
                {(data.topology?.links || []).map((link, i) => (
                  <div key={i} className="flex items-center gap-2 text-[10px] font-mono">
                    <span className="text-purple-400">{link.source}</span>
                    <span className="text-gray-600">——({link.cost})——</span>
                    <span className="text-cyan-400">{link.target}</span>
                    <span className="text-gray-600 ml-2">{link.network}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {view === 'neighbors' && (
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] font-mono">
              <thead>
                <tr className="border-b border-[#1a1a4e]/60">
                  <th className="px-3 py-2 text-left text-gray-500">Router ID</th>
                  <th className="px-3 py-2 text-left text-gray-500">State</th>
                  <th className="px-3 py-2 text-left text-gray-500">Interface</th>
                  <th className="px-3 py-2 text-left text-gray-500">Neighbor IP</th>
                  <th className="px-3 py-2 text-left text-gray-500">Area</th>
                </tr>
              </thead>
              <tbody>
                {(data.neighbors || []).map((n, i) => (
                  <tr key={i} className="border-b border-[#1a1a4e]/30">
                    <td className="px-3 py-2 text-gray-200">{n.router_id}</td>
                    <td className="px-3 py-2">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] ${
                        n.state === 'full' ? 'bg-green-500/20 text-green-300' :
                        n.state === 'two_way' ? 'bg-cyan-500/20 text-cyan-300' :
                        'bg-amber-500/20 text-amber-300'
                      }`}>{n.state}</span>
                    </td>
                    <td className="px-3 py-2 text-gray-400">{n.interface}</td>
                    <td className="px-3 py-2 text-gray-400">{n.neighbor_ip}</td>
                    <td className="px-3 py-2 text-gray-400">{n.area_id}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {view === 'lsdb' && data.database && (
          <div className="space-y-3">
            <p className="text-[10px] text-gray-500 font-mono">Link State Database — Area {data.database.area_id} | Total LSAs: {data.database.total_lsas}</p>
            {(data.database.lsas || []).map((lsa, i) => (
              <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.1 }}
                className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
                <p className="text-[10px] font-mono text-purple-400 mb-1">{lsa.header.type_name} — {lsa.header.ls_id}</p>
                <p className="text-[9px] text-gray-500">Advertising Router: {lsa.header.advertising_router} | Age: {lsa.header.age_seconds}s | Seq: 0x{lsa.header.sequence_number.toString(16)}</p>
                <div className="mt-1 space-y-0.5">
                  {lsa.links?.map((link, j) => (
                    <p key={j} className="text-[9px] text-gray-500 font-mono">  {link.type_name}: {link.link_id} → {link.link_data} (cost: {link.metric})</p>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {view === 'spf' && (
          <div className="space-y-3">
            <p className="text-[10px] text-gray-500 font-mono">SPF Tree — Shortest Path First calculation from R1 (10.0.0.1)</p>
            <div className="p-4 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
              {(data.spf_tree || []).map((node, i) => {
                const depth = node.cost / 10;
                return (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}
                    className="flex items-center gap-2 py-1 text-[10px] font-mono" style={{ paddingLeft: `${depth * 20 + 8}px` }}>
                    <span className="text-gray-500">└─</span>
                    <span className={node.parent === 'root' ? 'text-cyan-400 font-semibold' : 'text-gray-300'}>{node.node}</span>
                    <span className="text-gray-600">cost: {node.cost}</span>
                    {node.parent !== 'root' && <span className="text-gray-600">via {node.parent}</span>}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
