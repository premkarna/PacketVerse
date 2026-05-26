import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { simulateRIP } from '../../services/routingApi';

/**
 * RIPSimulation — Interactive RIP visualization showing distance vector routing,
 * hop count metrics, and periodic route updates.
 */
export default function RIPSimulation() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRouter, setSelectedRouter] = useState('R1');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try { const r = await simulateRIP(); setData(r); }
    catch { setData(null); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <div className="p-6 text-center text-gray-500 text-[10px] font-mono">Loading RIP simulation...</div>;
  if (!data) return <div className="p-6 text-center text-red-400 text-[10px] font-mono">Failed to load RIP data.</div>;

  const currentTable = data.routing_tables?.[selectedRouter] || [];

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">📏 RIP — Routing Information Protocol</h3>
            <p className="text-[10px] text-gray-500 mt-1">{data.description}</p>
          </div>
          <button onClick={fetchData} className="px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 text-[10px] font-mono hover:bg-indigo-600/30 transition-colors">↻ Refresh</button>
        </div>

        {/* Network Topology */}
        <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 mb-4">
          <h4 className="text-[10px] font-mono text-gray-400 mb-2">Network Topology</h4>
          <div className="flex flex-wrap gap-2">
            {(data.routers || []).map((r, i) => (
              <motion.button key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }}
                onClick={() => setSelectedRouter(r.id)}
                className={`px-3 py-2 rounded-lg text-[10px] font-mono border transition-all ${
                  selectedRouter === r.id
                    ? 'bg-cyan-600/20 border-cyan-500/40 text-cyan-300'
                    : 'bg-gray-900 border-[#1a1a4e]/60 text-gray-400 hover:border-gray-600'
                }`}>
                <p className="font-semibold">{r.name}</p>
                <p className="text-[8px] text-gray-600">{r.networks?.join(', ')}</p>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Routing Table */}
        <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60 mb-4">
          <h4 className="text-[10px] font-mono text-gray-400 mb-2">RIP Routing Table — {selectedRouter} (hop count metric)</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-[9px] font-mono">
              <thead>
                <tr className="border-b border-[#1a1a4e]/60">
                  <th className="px-2 py-1 text-left text-gray-500">Network</th>
                  <th className="px-2 py-1 text-left text-gray-500">Next Hop</th>
                  <th className="px-2 py-1 text-left text-gray-500">Interface</th>
                  <th className="px-2 py-1 text-left text-gray-500">Metric</th>
                  <th className="px-2 py-1 text-left text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {(currentTable || []).map((route, i) => (
                  <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className={`border-b border-[#1a1a4e]/30 ${route.metric <= 1 ? 'bg-green-500/5' : route.metric <= 3 ? 'bg-amber-500/5' : 'bg-red-500/5'}`}>
                    <td className="px-2 py-1 text-gray-200">{route.network}/{route.prefix_length}</td>
                    <td className="px-2 py-1 text-cyan-400">{route.next_hop}</td>
                    <td className="px-2 py-1 text-gray-400">{route.interface}</td>
                    <td className="px-2 py-1">
                      <span className={`px-1.5 py-0.5 rounded text-[8px] ${
                        route.metric <= 1 ? 'bg-green-500/20 text-green-300' :
                        route.metric <= 3 ? 'bg-amber-500/20 text-amber-300' :
                        'bg-red-500/20 text-red-300'
                      }`}>{route.metric} hop{route.metric !== 1 ? 's' : ''}</span>
                    </td>
                    <td className="px-2 py-1">
                      {route.metric <= 15
                        ? <span className="text-green-400">✅ Valid</span>
                        : <span className="text-red-400">💀 Unreachable (&gt;15)</span>}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Route Updates Timeline */}
        <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
          <h4 className="text-[10px] font-mono text-gray-400 mb-2">📡 Route Update Propagation</h4>
          <div className="space-y-2">
            {(data.updates || []).map((update, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="flex items-start gap-3 p-2 rounded-lg bg-gray-900/30">
                <div className="min-w-[48px]">
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono ${
                    update.update_type === 'triggered' ? 'bg-amber-500/20 text-amber-300' : 'bg-cyan-500/20 text-cyan-300'
                  }`}>{update.update_type}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-mono text-gray-300">{update.router_id} — Update v{update.table_version}</p>
                  <p className="text-[9px] text-gray-500">{update.advertised_routes?.length || 0} routes advertised</p>
                  <p className="text-[8px] text-gray-600">Interval: every {update.update_interval_seconds}s</p>
                </div>
                <div className="text-right">
                  <span className="text-[9px] text-gray-500">+{i * 30}s</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-4 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
          <p className="text-[10px] text-amber-300 font-mono flex items-center gap-2">
            <span>⚠️</span> RIP limitations: max 15 hops, slow convergence (30s updates), classful routing. OSPF and EIGRP are preferred for modern networks.
          </p>
        </div>
      </div>
    </div>
  );
}
