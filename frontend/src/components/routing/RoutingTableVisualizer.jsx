import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { getStaticRouting } from '../../services/routingApi';

/**
 * RoutingTableVisualizer — Interactive routing table with longest-prefix match demonstration.
 */
const PROTOCOL_COLORS = {
  connected: { bg: 'rgba(34,197,94,0.15)', text: '#22c55e', border: 'rgba(34,197,94,0.3)' },
  static: { bg: 'rgba(99,102,241,0.15)', text: '#6366f1', border: 'rgba(99,102,241,0.3)' },
  default: { bg: 'rgba(245,158,11,0.15)', text: '#f59e0b', border: 'rgba(245,158,11,0.3)' },
  rip: { bg: 'rgba(34,211,238,0.15)', text: '#22d3ee', border: 'rgba(34,211,238,0.3)' },
  ospf: { bg: 'rgba(139,92,246,0.15)', text: '#8b5cf6', border: 'rgba(139,92,246,0.3)' },
  bgp: { bg: 'rgba(236,72,153,0.15)', text: '#ec4899', border: 'rgba(236,72,153,0.3)' },
};

export default function RoutingTableVisualizer() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [destIP, setDestIP] = useState('192.168.2.50');
  const [forwardResult, setForwardResult] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getStaticRouting();
      setData(result);
    } catch (e) {
      // fallback
      setData({
        router_name: 'Router-1',
        routes: [
          { network: '0.0.0.0', prefix_length: 0, next_hop: '203.0.113.1', interface: 'Gig0/0', is_default: true, description: 'Default route to ISP' },
          { network: '192.168.1.0', prefix_length: 24, next_hop: '10.0.0.2', interface: 'Gig0/1', description: 'Branch network' },
          { network: '10.0.0.0', prefix_length: 8, next_hop: '10.0.0.3', interface: 'Gig0/2', description: 'Corporate backbone' },
          { network: '172.16.0.0', prefix_length: 16, next_hop: '10.0.0.4', interface: 'Gig0/3', description: 'DMZ network' },
        ],
        description: 'Sample routing table for education purposes.',
      });
    }
    setLoading(false);
  }, []);

  const lookupRoute = useCallback(() => {
    const parts = destIP.split('.').map(Number);
    const destInt = ((parts[0]||0)<<24)|((parts[1]||0)<<16)|((parts[2]||0)<<8)|(parts[3]||0);
    let best = null, bestPrefix = -1;
    const routes = data?.routes || [];
    for (const r of routes) {
      const net = r.network.split('.').map(Number);
      const mask = ~(2**(32 - r.prefix_length) - 1) >>> 0;
      const netInt = ((net[0]||0)<<24)|((net[1]||0)<<16)|((net[2]||0)<<8)|(net[3]||0);
      if ((destInt & mask) === (netInt & mask) && r.prefix_length > bestPrefix) {
        best = r; bestPrefix = r.prefix_length;
      }
    }
    setForwardResult({
      destination_ip: destIP,
      matched_route: best || null,
      action: best ? (best.next_hop === '0.0.0.0' ? 'forward_direct' : 'forward') : 'drop',
      next_hop: best?.next_hop || '',
      match_type: bestPrefix === 0 ? 'default' : bestPrefix > 0 ? 'longest_prefix' : 'no_match',
      longest_prefix_match: bestPrefix,
    });
  }, [destIP, data]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) {
    return <div className="p-6 text-center text-gray-500 text-sm font-mono">Loading routing table...</div>;
  }

  const routes = data?.routes || [];

  return (
    <div className="space-y-6">
      <div className="p-4 sm:p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-200 flex items-center gap-2">
              🗺️ Routing Table — {data?.router_name || 'Router'}
            </h3>
            <p className="text-[10px] text-gray-500 mt-1">{data?.description}</p>
          </div>
          <button onClick={fetchData} className="px-3 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 text-[10px] font-mono hover:bg-indigo-600/30 transition-colors">
            ↻ Refresh
          </button>
        </div>

        {/* Routing Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-[10px] font-mono">
            <thead>
              <tr className="border-b border-[#1a1a4e]/60">
                <th className="px-3 py-2 text-left text-gray-500 font-medium">Network</th>
                <th className="px-3 py-2 text-left text-gray-500 font-medium">Next Hop</th>
                <th className="px-3 py-2 text-left text-gray-500 font-medium">Interface</th>
                <th className="px-3 py-2 text-left text-gray-500 font-medium">Type</th>
                <th className="px-3 py-2 text-left text-gray-500 font-medium">AD</th>
                <th className="px-3 py-2 text-left text-gray-500 font-medium">Description</th>
              </tr>
            </thead>
            <tbody>
              {routes.map((route, i) => {
                const proto = route.is_default ? 'default' : 'static';
                const colors = PROTOCOL_COLORS[proto];
                const isDefault = route.is_default;
                return (
                  <motion.tr key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className={`border-b border-[#1a1a4e]/30 hover:bg-gray-800/20 transition-colors ${isDefault ? 'bg-amber-500/5' : ''}`}>
                    <td className="px-3 py-2 text-gray-200 whitespace-nowrap">
                      {route.network}/{route.prefix_length}
                      {isDefault && <span className="ml-1.5 text-amber-400">(default)</span>}
                    </td>
                    <td className="px-3 py-2 text-gray-400">{route.next_hop}</td>
                    <td className="px-3 py-2 text-gray-400">{route.interface || '—'}</td>
                    <td className="px-3 py-2">
                      <span className="px-1.5 py-0.5 rounded text-[9px]" style={{ background: colors.bg, color: colors.text, border: `1px solid ${colors.border}` }}>
                        {proto.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-gray-400">{route.admin_distance || 1}</td>
                    <td className="px-3 py-2 text-gray-500 max-w-[200px] truncate">{route.description}</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Longest Prefix Match Simulator */}
      <div className="p-4 sm:p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-200 mb-3 flex items-center gap-2">🎯 Longest Prefix Match Simulator</h3>
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <div className="flex items-center gap-2">
            <label className="text-[10px] text-gray-500 font-mono">Destination IP:</label>
            <input type="text" value={destIP} onChange={(e) => setDestIP(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-gray-900 border border-[#1a1a4e]/60 text-gray-200 text-xs font-mono w-40 focus:outline-none focus:border-indigo-500/40" />
          </div>
          <button onClick={lookupRoute} className="px-4 py-1.5 rounded-lg bg-indigo-600/20 text-indigo-300 text-[10px] font-mono hover:bg-indigo-600/30 transition-colors">
            🔍 Lookup
          </button>
        </div>

        {forwardResult && (
          <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
            className={`p-3 rounded-lg border ${forwardResult.action === 'drop' ? 'bg-red-500/5 border-red-500/20' : 'bg-green-500/5 border-green-500/20'}`}>
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-lg ${forwardResult.action === 'drop' ? 'text-red-400' : 'text-green-400'}`}>
                {forwardResult.action === 'drop' ? '❌' : '✅'}
              </span>
              <span className="text-xs font-mono text-gray-300">
                Destination: <span className="text-cyan-400">{forwardResult.destination_ip}</span>
              </span>
            </div>
            {forwardResult.matched_route ? (
              <div className="space-y-1 text-[10px] font-mono">
                <p className="text-gray-400">Matched Route: <span className="text-green-400">{forwardResult.matched_route.network}/{forwardResult.matched_route.prefix_length}</span></p>
                <p className="text-gray-400">Match Type: <span className="text-cyan-400">{forwardResult.match_type}</span></p>
                <p className="text-gray-400">Prefix Length: <span className="text-amber-400">/{forwardResult.longest_prefix_match}</span></p>
                <p className="text-gray-400">Action: <span className={forwardResult.action === 'drop' ? 'text-red-400' : 'text-green-400'}>{forwardResult.action}</span></p>
                {forwardResult.next_hop && <p className="text-gray-400">Next Hop: <span className="text-purple-400">{forwardResult.next_hop}</span></p>}
                {forwardResult.interface && <p className="text-gray-400">Interface: <span className="text-gray-300">{forwardResult.interface}</span></p>}
              </div>
            ) : (
              <p className="text-[10px] text-red-400 font-mono">No matching route — packet will be dropped!</p>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
