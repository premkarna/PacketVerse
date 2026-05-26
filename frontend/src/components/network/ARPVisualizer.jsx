import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { simulateARP } from '../../services/networkLayerApi';

/**
 * ARPVisualizer — Interactive ARP request/reply simulation with cache viewer.
 */
export default function ARPVisualizer() {
  const [senderIp, setSenderIp] = useState('192.168.1.10');
  const [targetIp, setTargetIp] = useState('192.168.1.20');
  const [exchange, setExchange] = useState(null);
  const [loading, setLoading] = useState(false);

  const runARP = useCallback(async () => {
    setLoading(true);
    try {
      const res = await simulateARP({ sender_ip: senderIp, target_ip: targetIp });
      setExchange(res);
    } catch { /* ignore */ }
    setLoading(false);
  }, [senderIp, targetIp]);

  useEffect(() => { runARP(); }, [runARP]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-yellow-500" /> ARP Simulation
      </h3>

      <div className="flex gap-2 mb-4">
        <input value={senderIp} onChange={(e) => setSenderIp(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-200 text-[10px] font-mono outline-none focus:border-yellow-500/50"
          placeholder="Sender IP" />
        <input value={targetIp} onChange={(e) => setTargetIp(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-200 text-[10px] font-mono outline-none focus:border-yellow-500/50"
          placeholder="Target IP" />
        <button onClick={runARP}
          className="px-3 py-2 rounded-lg bg-yellow-600/10 border border-yellow-500/30 text-yellow-400 text-[10px] font-mono hover:bg-yellow-600/20 transition-all">
          🔄 Send ARP
        </button>
      </div>

      {exchange && !loading && (
        <div className="space-y-3">
          {/* ARP Request */}
          <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/20">
            <p className="text-[9px] font-mono text-indigo-400 mb-1">📤 ARP Request</p>
            <p className="text-[9px] font-mono text-gray-400">{exchange.request.description}</p>
            <div className="text-[8px] font-mono text-gray-600 mt-1">
              Sender: {exchange.request.sender_ip} ({exchange.request.sender_mac})
            </div>
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <motion.div animate={{ y: [0, 3, 0] }} transition={{ duration: 1, repeat: Infinity }}
              className="text-xl">⬇️</motion.div>
          </div>

          {/* ARP Reply */}
          {exchange.reply && (
            <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
              <p className="text-[9px] font-mono text-green-400 mb-1">📥 ARP Reply</p>
              <p className="text-[9px] font-mono text-gray-400">{exchange.reply.description}</p>
              <div className="text-[8px] font-mono text-gray-600 mt-1">
                Target: {exchange.reply.sender_ip} is at {exchange.reply.sender_mac}
              </div>
            </div>
          )}

          {/* ARP Cache */}
          <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <p className="text-[9px] font-mono text-gray-500 mb-2">📋 ARP Cache</p>
            {exchange.cached_entries.map((entry, i) => (
              <div key={i} className="flex items-center gap-3 py-1 border-b border-[#1a1a4e]/30 last:border-0">
                <span className="text-[8px] font-mono text-yellow-400">{entry.ip_address}</span>
                <span className="text-[8px] font-mono text-gray-500">→</span>
                <span className="text-[8px] font-mono text-gray-400">{entry.mac_address}</span>
              </div>
            ))}
          </div>

          <p className="text-[8px] font-mono text-gray-600">
            Exchange time: {exchange.exchange_time_ms}ms
          </p>
        </div>
      )}
    </motion.div>
  );
}
