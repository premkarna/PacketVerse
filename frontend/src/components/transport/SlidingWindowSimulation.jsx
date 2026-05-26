import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getSlidingWindow, getFlowControlExplanation } from '../../services/transportApi';

/**
 * SlidingWindowSimulation — Visualizes the TCP sliding window protocol.
 * Shows how the window moves across the data stream as ACKs arrive.
 */
export default function SlidingWindowSimulation() {
  const [data, setData] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [stateIndex, setStateIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([getSlidingWindow(), getFlowControlExplanation()])
      .then(([s, e]) => {
        if (mounted) { setData(s); setExplanation(e); }
      })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  // Auto-advance
  useEffect(() => {
    if (!isPlaying || !data || !data.states) return;
    const timer = setInterval(() => {
      setStateIndex((prev) => (prev < data.states.length - 1 ? prev + 1 : 0));
    }, 800);
    return () => clearInterval(timer);
  }, [isPlaying, data]);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600 font-mono text-xs">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block text-xl mb-2">🔄</motion.div>
        <p>Loading sliding window data...</p>
      </div>
    );
  }

  if (!data || !data.states) return null;

  const state = data.states[stateIndex];
  const barWidth = 600;
  const totalBytes = data.total_bytes || 100000;
  const maxWindow = data.max_window || 65535;

  const leftPct = state ? (state.left_edge / totalBytes) * 100 : 0;
  const windowPct = state ? (state.window_size / totalBytes) * 100 : 0;
  const ackedPct = state ? (state.bytes_acked / totalBytes) * 100 : 0;
  const inFlightPct = state ? (state.bytes_sent_unacked / totalBytes) * 100 : 0;

  // Get color for current phase
  const phaseColors = {
    normal: { text: 'text-green-400', bar: '#22c55e', bg: 'rgba(34,197,94,0.15)' },
    reduced: { text: 'text-amber-400', bar: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
  };
  const colors = phaseColors[state?.phase] || phaseColors.normal;

  return (
    <div className="space-y-6">
      {/* Window visualization */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-200 mb-3">📐 Sliding Window Progression</h3>

        {/* Data stream bar */}
        <div className="relative w-full overflow-hidden rounded-lg border border-[#1a1a4e]/40 bg-[#060612] p-3" style={{ minHeight: '100px' }}>
          {/* Full data stream */}
          <div className="relative h-12 rounded-md bg-[#0a0a1a] border border-[#1a1a4e]/30 overflow-hidden">
            {/* Acknowledged bytes */}
            <motion.div
              className="absolute inset-y-0 left-0 rounded-l-md"
              style={{ width: `${ackedPct}%`, background: 'rgba(99,102,241,0.3)', borderRight: '2px solid rgba(99,102,241,0.6)' }}
              layout
            />

            {/* In-flight bytes */}
            <motion.div
              className="absolute inset-y-0"
              style={{
                left: `${ackedPct}%`,
                width: `${inFlightPct}%`,
                background: 'rgba(34,211,238,0.2)',
                borderRight: '2px solid rgba(34,211,238,0.5)',
              }}
              layout
            />

            {/* Window outline */}
            <motion.div
              className="absolute inset-y-0 border-2 rounded-md"
              style={{
                left: `${leftPct}%`,
                width: `${windowPct}%`,
                borderColor: colors.bar,
                boxShadow: `inset 0 0 15px ${colors.bar}22`,
              }}
              layout
            />

            {/* Window label */}
            <motion.div
              className="absolute -bottom-5 font-mono text-[8px] whitespace-nowrap"
              style={{ left: `${leftPct}%`, color: colors.bar }}
              layout
            >
              ▼ Window ({state?.window_size}B)
            </motion.div>
          </div>

          {/* Byte labels */}
          <div className="flex justify-between mt-6 text-[8px] font-mono text-gray-700">
            <span>0</span>
            <span>{(totalBytes / 4).toFixed(0)}</span>
            <span>{(totalBytes / 2).toFixed(0)}</span>
            <span>{(totalBytes * 0.75).toFixed(0)}</span>
            <span>{totalBytes}</span>
          </div>
        </div>

        {/* State metrics */}
        {state && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
            <MetricCard label="Left Edge" value={state.left_edge.toLocaleString()} color="text-indigo-400" icon="⬅️" />
            <MetricCard label="Right Edge" value={state.right_edge.toLocaleString()} color="text-cyan-400" icon="➡️" />
            <MetricCard label="Window Size" value={`${state.window_size.toLocaleString()} B`} color={colors.text} icon="📐" />
            <MetricCard label="Bytes ACKed" value={state.bytes_acked.toLocaleString()} color="text-green-400" icon="✅" />
            <MetricCard label="In Flight" value={state.bytes_sent_unacked.toLocaleString()} color="text-amber-400" icon="✈️" />
            <MetricCard label="Not Yet Sent" value={state.bytes_not_sent.toLocaleString()} color="text-purple-400" icon="📋" />
            <MetricCard label="Phase" value={state.phase === 'normal' ? 'Normal' : 'Reduced'} color={colors.text} icon={state.phase === 'normal' ? '🟢' : '🟡'} />
            <MetricCard label="RTT" value={`${state.time_ms.toFixed(0)}ms`} color="text-pink-400" icon="⏱️" />
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 mt-4">
          <button onClick={() => { setStateIndex(0); setIsPlaying(true); }}
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-[#0a0a1a] border border-[#1a1a4e]/60 text-gray-400 hover:border-indigo-500/40 hover:text-indigo-400 transition-all">
            🔄 Restart
          </button>
          <button onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all ${
              isPlaying ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-300' : 'bg-[#0a0a1a] border-[#1a1a4e]/60 text-gray-400'
            }`}>
            {isPlaying ? '⏸️ Pause' : '▶️ Play'}
          </button>
          <span className="text-[10px] text-gray-600 font-mono">
            State {stateIndex + 1} / {data.states.length}
          </span>
        </div>
      </div>

      {/* Explanation */}
      {explanation && (
        <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
          <h3 className="text-sm font-semibold text-gray-200 mb-3">💡 How the Sliding Window Works</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <h4 className="text-[10px] font-semibold text-green-400 mb-1">Left of Window (ACKed)</h4>
              <p className="text-[9px] text-gray-500 leading-relaxed">
                Bytes the receiver has confirmed. These are safe — they won't be retransmitted.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <h4 className="text-[10px] font-semibold text-cyan-400 mb-1">Inside Window (In Flight)</h4>
              <p className="text-[9px] text-gray-500 leading-relaxed">
                Bytes sent but not yet acknowledged. The sender waits for ACKs before sliding forward.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <h4 className="text-[10px] font-semibold text-amber-400 mb-1">Right of Window (Waiting)</h4>
              <p className="text-[9px] text-gray-500 leading-relaxed">
                Bytes not yet sent. The sender is waiting for ACKs to free up window space.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <h4 className="text-[10px] font-semibold text-purple-400 mb-1">Window Sliding</h4>
              <p className="text-[9px] text-gray-500 leading-relaxed">
                Each ACK slides the window forward, allowing new bytes to be sent. This creates
                a continuous, controlled flow of data.
              </p>
            </div>
          </div>

          <p className="text-[9px] text-gray-600 mt-3 p-2 rounded bg-indigo-500/5 border border-indigo-500/10">
            <span className="text-indigo-400 font-semibold">🔑 Key Insight:</span> The sliding window
            allows multiple bytes to be in flight simultaneously, dramatically improving throughput
            compared to stop-and-wait protocols. The window size limits how much unACKed data can be
            outstanding at any time.
          </p>
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, value, color, icon }) {
  return (
    <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
      <span className="text-base block mb-0.5">{icon}</span>
      <span className={`text-xs font-bold font-mono ${color}`}>{value}</span>
      <span className="text-[8px] text-gray-600 block mt-0.5">{label}</span>
    </div>
  );
}
