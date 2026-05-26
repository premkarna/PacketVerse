import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { simulatePing } from '../../services/networkLayerApi';

/**
 * ICMPVisualizer — Interactive ping/ICMP echo simulation.
 */
export default function ICMPVisualizer() {
  const [destination, setDestination] = useState('8.8.8.8');
  const [packetLoss, setPacketLoss] = useState(0);
  const [latency, setLatency] = useState(20);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runPing = useCallback(async () => {
    setLoading(true);
    try {
      const res = await simulatePing({
        destination, packets: 4,
        packet_loss: packetLoss / 100,
        latency_ms: latency,
      });
      setResult(res);
    } catch { /* ignore */ }
    setLoading(false);
  }, [destination, packetLoss, latency]);

  useEffect(() => { runPing(); }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> ICMP Ping Simulator
      </h3>

      <div className="flex gap-2 mb-4">
        <input value={destination} onChange={(e) => setDestination(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/60 text-gray-200 text-[10px] font-mono outline-none focus:border-red-500/50"
          placeholder="Destination IP" />
        <button onClick={runPing}
          className="px-3 py-2 rounded-lg bg-red-600/10 border border-red-500/30 text-red-400 text-[10px] font-mono hover:bg-red-600/20 transition-all">
          📡 Ping
        </button>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <p className="text-[8px] font-mono text-gray-600 mb-1">Packet Loss: {packetLoss}%</p>
          <input type="range" min={0} max={80} value={packetLoss}
            onChange={(e) => setPacketLoss(parseInt(e.target.value))}
            className="w-full accent-red-500" />
        </div>
        <div>
          <p className="text-[8px] font-mono text-gray-600 mb-1">Latency: {latency}ms</p>
          <input type="range" min={0} max={300} value={latency}
            onChange={(e) => setLatency(parseInt(e.target.value))}
            className="w-full accent-indigo-500" />
        </div>
      </div>

      {loading && <p className="text-[10px] font-mono text-gray-600">Pinging...</p>}

      {result && !loading && (
        <div className="space-y-3">
          {/* Summary */}
          <div className="grid grid-cols-4 gap-2">
            <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
              <p className="text-[8px] font-mono text-gray-600">Sent</p>
              <p className="text-xs font-mono text-gray-300">{result.packets_sent}</p>
            </div>
            <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
              <p className="text-[8px] font-mono text-gray-600">Received</p>
              <p className="text-xs font-mono text-green-400">{result.packets_received}</p>
            </div>
            <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
              <p className="text-[8px] font-mono text-gray-600">Lost</p>
              <p className={`text-xs font-mono ${result.packets_lost > 0 ? 'text-red-400' : 'text-green-400'}`}>
                {result.packets_lost}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
              <p className="text-[8px] font-mono text-gray-600">Loss %</p>
              <p className={`text-xs font-mono ${result.loss_percent > 0 ? 'text-red-400' : 'text-green-400'}`}>
                {result.loss_percent}%
              </p>
            </div>
          </div>

          {/* RTT Stats */}
          {result.packets_received > 0 && (
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
                <p className="text-[7px] font-mono text-gray-600">Min RTT</p>
                <p className="text-[10px] font-mono text-gray-300">{result.min_rtt_ms}ms</p>
              </div>
              <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
                <p className="text-[7px] font-mono text-gray-600">Avg RTT</p>
                <p className="text-[10px] font-mono text-cyan-400">{result.avg_rtt_ms}ms</p>
              </div>
              <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
                <p className="text-[7px] font-mono text-gray-600">Max RTT</p>
                <p className="text-[10px] font-mono text-gray-300">{result.max_rtt_ms}ms</p>
              </div>
            </div>
          )}

          {/* Reply List */}
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {result.replies.map((reply, i) => (
              <div key={i} className={`p-2 rounded-lg text-[8px] font-mono border ${
                reply.rtt_ms ? 'border-green-500/20 bg-green-500/5' : 'border-red-500/20 bg-red-500/5'
              }`}>
                {reply.rtt_ms
                  ? <span className="text-green-400">✓ seq={reply.sequence_number} {reply.rtt_ms}ms</span>
                  : <span className="text-red-400">✗ seq={reply.sequence_number} timeout</span>
                }
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
