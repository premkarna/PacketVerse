import { useState, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { simulatePacketRouting } from '../../services/networkLayerApi';

/**
 * PacketForwardingAnimation — Animated packet traversal through multiple routers.
 */
export default function PacketForwardingAnimation() {
  const [source, setSource] = useState('192.168.1.10');
  const [dest, setDest] = useState('8.8.8.8');
  const [sim, setSim] = useState(null);
  const [activeHop, setActiveHop] = useState(-1);
  const timerRef = useRef(null);

  const runSim = useCallback(async () => {
    try {
      const res = await simulatePacketRouting({ source, dest });
      setSim(res);
      setActiveHop(-1);
      // Animate through hops
      if (timerRef.current) clearInterval(timerRef.current);
      let hop = 0;
      timerRef.current = setInterval(() => {
        setActiveHop(hop);
        hop++;
        if (hop >= res.total_hops) {
          clearInterval(timerRef.current);
        }
      }, 500);
    } catch { /* ignore */ }
  }, [source, dest]);

  useEffect(() => {
    runSim();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-pink-500" /> Packet Routing Animation
      </h3>

      <div className="flex gap-2 mb-4">
        <input value={source} onChange={(e) => setSource(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-200 text-[10px] font-mono outline-none focus:border-pink-500/50"
          placeholder="Source IP" />
        <input value={dest} onChange={(e) => setDest(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-200 text-[10px] font-mono outline-none focus:border-pink-500/50"
          placeholder="Destination IP" />
        <button onClick={runSim}
          className="px-3 py-2 rounded-lg bg-pink-600/10 border border-pink-500/30 text-pink-400 text-[10px] font-mono hover:bg-pink-600/20 transition-all">
          🚀 Route
        </button>
      </div>

      {/* Hop Animation */}
      <div className="relative mb-4">
        <svg viewBox="0 0 400 80" className="w-full h-20">
          {/* Path line */}
          <line x1="30" y1="30" x2="370" y2="30" stroke="#1a1a4e" strokeWidth="2" strokeDasharray="6,4" />
          {/* Source */}
          <rect x="5" y="20" width="30" height="20" rx="4" fill="rgba(99,102,241,0.2)" stroke="#6366f1" strokeWidth="1" />
          <text x="10" y="33" className="text-[6px] font-mono" fill="#a5b4fc">SRC</text>

          {/* Hop circles */}
          {sim && sim.hops.map((hop, i) => (
            <g key={i}>
              <circle cx={50 + i * (310 / Math.max(sim.total_hops, 1))} cy="30" r="10"
                fill={activeHop >= i ? '#22d3ee33' : '#1a1a4e'}
                stroke={activeHop >= i ? '#22d3ee' : '#1a1a4e'}
                strokeWidth={activeHop === i ? 2 : 1}>
                {activeHop === i && <animate attributeName="r" values="10;14;10" dur="0.8s" repeatCount="indefinite" />}
              </circle>
              <text x={48 + i * (310 / Math.max(sim.total_hops, 1))} y="33"
                className="text-[6px] font-mono" fill={activeHop >= i ? '#22d3ee' : '#3a3a5a'}>
                {i + 1}
              </text>
            </g>
          ))}
          {/* Dest */}
          <rect x="365" y="20" width="30" height="20" rx="4" fill="rgba(34,197,94,0.2)" stroke="#22c55e" strokeWidth="1" />
          <text x="370" y="33" className="text-[6px] font-mono" fill="#86efac">DST</text>

          {/* Moving packet */}
          {activeHop >= 0 && sim && (
            <motion.rect
              x={50}
              y="52"
              width="10"
              height="6"
              rx="2"
              fill="#22d3ee"
              animate={{ x: 50 + activeHop * (310 / Math.max(sim.total_hops, 1)) }}
              transition={{ duration: 0.3 }}
              opacity={0.7}
            />
          )}
        </svg>
      </div>

      {/* Hop Details */}
      {sim && (
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {sim.hops.map((hop, i) => (
            <div key={i} className={`p-2 rounded-lg border text-[8px] font-mono transition-all ${
              activeHop === i
                ? 'bg-indigo-600/10 border-indigo-500/30'
                : activeHop > i
                  ? 'bg-green-500/5 border-green-500/20'
                  : 'bg-[#060612] border-[#1a1a4e]/40'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">
                  {hop.router} ({hop.router_ip})
                </span>
                <span className="text-gray-600">{hop.rtt_ms}ms</span>
              </div>
              <div className="text-gray-600 mt-0.5">
                {hop.incoming_interface} → {hop.outgoing_interface}
                {' | '}Route: {hop.matched_route}
              </div>
            </div>
          ))}
        </div>
      )}

      {sim && (
        <p className="mt-3 text-[9px] font-mono text-gray-600 text-center">{sim.description}</p>
      )}
    </motion.div>
  );
}
