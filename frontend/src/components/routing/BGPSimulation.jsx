import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { simulateBGP, getASList, getBGPRouteSelection } from '../../services/routingApi';

/**
 * BGPSimulation — Interactive BGP visualization with AS path, peering, and route selection.
 */
export default function BGPSimulation() {
  const [bgpData, setBgpData] = useState(null);
  const [asData, setAsData] = useState([]);
  const [routeSelection, setRouteSelection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('peering');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [bgp, as, sel] = await Promise.all([
        simulateBGP({ local_as: 64501 }),
        getASList(),
        getBGPRouteSelection(),
      ]);
      setBgpData(bgp); setAsData(as); setRouteSelection(sel);
    } catch { /* use fallback */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <div className="p-6 text-center text-gray-500 text-[10px] font-mono">Loading BGP simulation...</div>;

  const tabs = [
    { id: 'peering', label: 'Peering', icon: '🤝' },
    { id: 'table', label: 'BGP Table', icon: '🗺️' },
    { id: 'selection', label: 'Route Selection', icon: '🏆' },
  ];

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">🌍 BGP — Border Gateway Protocol</h3>
            <p className="text-[10px] text-gray-500 mt-1">{bgpData?.description || "The routing protocol that powers the internet."}</p>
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

        {view === 'peering' && (
          <div className="space-y-4">
            {/* AS Hierarchy */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-mono text-gray-400">Autonomous Systems</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {(asData || []).map((as, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className={`p-2 rounded-lg border ${as.tier === 1 ? 'bg-red-500/5 border-red-500/20' : as.tier === 2 ? 'bg-amber-500/5 border-amber-500/20' : 'bg-cyan-500/5 border-cyan-500/20'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-mono text-gray-200">AS{as.as_number}</span>
                      <span className={`px-1 py-0.5 rounded text-[8px] font-mono ${
                        as.tier === 1 ? 'bg-red-500/20 text-red-300' :
                        as.tier === 2 ? 'bg-amber-500/20 text-amber-300' :
                        'bg-cyan-500/20 text-cyan-300'
                      }`}>Tier {as.tier}</span>
                    </div>
                    <p className="text-[9px] text-gray-400 truncate">{as.name}</p>
                    <p className="text-[8px] text-gray-600">{as.country} • Peers: {as.peers?.length || 0}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(as.ipv4_prefixes || []).map((p, j) => (
                        <span key={j} className="px-1 py-0.5 rounded bg-gray-800 text-[8px] text-gray-500 font-mono">{p}</span>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* BGP Sessions */}
            <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
              <h4 className="text-[10px] font-mono text-gray-400 mb-2">BGP Peering Sessions (AS{bgpData?.local_as || 'N/A'})</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-[9px] font-mono">
                  <thead>
                    <tr className="border-b border-[#1a1a4e]/60">
                      <th className="px-2 py-1 text-left text-gray-500">Peer AS</th>
                      <th className="px-2 py-1 text-left text-gray-500">Type</th>
                      <th className="px-2 py-1 text-left text-gray-500">State</th>
                      <th className="px-2 py-1 text-left text-gray-500">Uptime</th>
                      <th className="px-2 py-1 text-left text-gray-500">Prefixes Rx</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(bgpData?.peers || []).map((p, i) => (
                      <tr key={i} className="border-b border-[#1a1a4e]/30">
                        <td className="px-2 py-1 text-gray-200">AS{p.remote_as}</td>
                        <td className="px-2 py-1">
                          <span className={`px-1 py-0.5 rounded text-[8px] ${p.session_type === 'ebgp' ? 'bg-purple-500/20 text-purple-300' : 'bg-cyan-500/20 text-cyan-300'}`}>{p.session_type}</span>
                        </td>
                        <td className="px-2 py-1">
                          <span className={`px-1 py-0.5 rounded text-[8px] ${p.state === 'established' ? 'bg-green-500/20 text-green-300' : 'bg-amber-500/20 text-amber-300'}`}>{p.state}</span>
                        </td>
                        <td className="px-2 py-1 text-gray-400">{Math.floor(p.uptime_seconds / 86400)}d</td>
                        <td className="px-2 py-1 text-gray-400">{p.prefixes_received?.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {view === 'table' && (
          <div className="overflow-x-auto">
            <table className="w-full text-[9px] font-mono">
              <thead>
                <tr className="border-b border-[#1a1a4e]/60">
                  <th className="px-2 py-1 text-left text-gray-500">Prefix</th>
                  <th className="px-2 py-1 text-left text-gray-500">Next Hop</th>
                  <th className="px-2 py-1 text-left text-gray-500">AS Path</th>
                  <th className="px-2 py-1 text-left text-gray-500">Local Pref</th>
                  <th className="px-2 py-1 text-left text-gray-500">Best</th>
                  <th className="px-2 py-1 text-left text-gray-500">Description</th>
                </tr>
              </thead>
              <tbody>
                {(bgpData?.table?.table_entries || []).map((e, i) => (
                  <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                    className={`border-b border-[#1a1a4e]/30 ${e.best ? 'bg-green-500/5' : ''}`}>
                    <td className="px-2 py-1 text-gray-200">{e.prefix}/{e.prefix_length}</td>
                    <td className="px-2 py-1 text-cyan-400">{e.next_hop}</td>
                    <td className="px-2 py-1 text-purple-400">{[e.local_as, ...e.as_path].join(' ')}</td>
                    <td className="px-2 py-1 text-amber-400">{e.local_pref}</td>
                    <td className="px-2 py-1">{e.best ? <span className="text-green-400">✅</span> : <span className="text-gray-600">—</span>}</td>
                    <td className="px-2 py-1 text-gray-500 max-w-[200px] truncate">{e.description}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {view === 'selection' && routeSelection && (
          <div className="space-y-3">
            <div className="p-3 rounded-lg bg-gray-900/50 border border-[#1a1a4e]/60">
              <h4 className="text-[10px] font-mono text-gray-400 mb-2">🏆 BGP Best Path Selection Process</h4>
              <div className="space-y-1">
                {(routeSelection.steps || []).map((step, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="flex items-start gap-2 py-1 text-[10px] font-mono">
                    <span className="text-indigo-400 min-w-[16px]">{step.order}.</span>
                    <div>
                      <span className="text-gray-200">{step.name}</span>
                      <p className="text-gray-500 text-[9px]">{step.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/20">
              <p className="text-[10px] text-indigo-300 font-mono">{routeSelection.why_complex}</p>
            </div>
            {bgpData?.route_selection_details?.best_path && (
              <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
                <p className="text-[10px] font-mono text-green-400">Best Path: {bgpData.route_selection_details.best_path}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
