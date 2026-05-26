import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getRoutingTable, simulateForwarding } from '../../services/networkLayerApi';

/**
 * RoutingTableViewer — Interactive routing table with longest-prefix match visualization.
 */
export default function RoutingTableViewer() {
  const [table, setTable] = useState(null);
  const [destIp, setDestIp] = useState('192.168.2.50');
  const [decision, setDecision] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getRoutingTable().then(setTable).catch(() => {});
  }, []);

  const lookup = useCallback(async () => {
    setLoading(true);
    try {
      const res = await simulateForwarding(destIp);
      setDecision(res);
    } catch { /* ignore */ }
    setLoading(false);
  }, [destIp]);

  useEffect(() => { lookup(); }, [lookup]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Routing Table Viewer
      </h3>

      <div className="flex gap-2 mb-4">
        <input value={destIp} onChange={(e) => setDestIp(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-200 text-[10px] font-mono outline-none focus:border-purple-500/50"
          placeholder="Destination IP" />
        <button onClick={lookup}
          className="px-3 py-2 rounded-lg bg-purple-600/10 border border-purple-500/30 text-purple-400 text-[10px] font-mono hover:bg-purple-600/20 transition-all">
          🔍 Lookup
        </button>
      </div>

      {decision && (
        <div className="p-3 rounded-lg mb-4 border text-[9px] font-mono text-center
          ${decision.action === 'drop' ? 'bg-red-500/5 border-red-500/20 text-red-400'
            : 'bg-green-500/5 border-green-500/20 text-green-400'}">
          <span className="font-semibold">
            {decision.action === 'forward' ? '➡️ Forward' :
             decision.action === 'forward_direct' ? '➡️ Directly Connected' :
             '❌ Drop (No Route)'}
          </span>
          {decision.next_hop && <span className="text-gray-500 ml-2">→ {decision.next_hop}</span>}
          <span className="text-gray-600 ml-2">| Match: {decision.match_type}</span>
        </div>
      )}

      {/* Routing Table */}
      {table && (
        <div className="space-y-1 max-h-72 overflow-y-auto">
          <div className="flex text-[7px] font-mono text-gray-600 px-2 pb-1 border-b border-[#1a1a4e]/40">
            <span className="w-20">Network</span>
            <span className="w-8">/Pfx</span>
            <span className="w-20">Next Hop</span>
            <span className="w-12">Interface</span>
            <span className="w-10">Metric</span>
          </div>
          {table.entries.map((entry, i) => {
            const isMatch = decision?.matched_route?.network === entry.network &&
                            decision?.matched_route?.prefix_length === entry.prefix_length;
            return (
              <div key={i} className={`flex items-center px-2 py-1.5 rounded text-[8px] font-mono border ${
                isMatch
                  ? 'bg-green-600/10 border-green-500/30'
                  : 'border-[#1a1a4e]/30 bg-[#060612]'
              }`}>
                <span className="w-20 text-gray-300">{entry.network}</span>
                <span className="w-8 text-indigo-400">/{entry.prefix_length}</span>
                <span className="w-20 text-gray-400">{entry.next_hop}</span>
                <span className="w-12 text-gray-600">{entry.interface}</span>
                <span className="w-10 text-gray-600">{entry.metric}</span>
                {isMatch && <span className="text-green-400 text-[7px] ml-auto">← MATCH</span>}
              </div>
            );
          })}
        </div>
      )}

      {decision?.matched_route && (
        <div className="mt-3 p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
          <p className="text-[9px] font-mono text-gray-500 mb-1">Longest Prefix Match</p>
          <p className="text-[8px] font-mono text-gray-400">
            Destination {destIp} matched <span className="text-green-400">{decision.matched_route.network}/{decision.matched_route.prefix_length}</span>
            {' '}via {decision.matched_route.next_hop} on {decision.matched_route.interface}
          </p>
        </div>
      )}
    </motion.div>
  );
}
