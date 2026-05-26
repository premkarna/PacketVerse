import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getFlowControlExplanation, getFlowControlState } from '../../services/transportApi';

/**
 * FlowControlAnimation — Visualizes TCP flow control with sender/receiver buffer states.
 * Shows how the receiver window (rwnd) prevents the sender from overwhelming the receiver.
 */
export default function FlowControlAnimation() {
  const [explanation, setExplanation] = useState(null);
  const [fcState, setFcState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [windowSlider, setWindowSlider] = useState(65535);
  const [bytesInFlight, setBytesInFlight] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    let mounted = true;
    getFlowControlExplanation()
      .then((e) => { if (mounted) setExplanation(e); })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  // Update flow control state when slider changes
  useEffect(() => {
    getFlowControlState(windowSlider, bytesInFlight)
      .then(setFcState)
      .catch(() => {});
  }, [windowSlider, bytesInFlight]);

  // Auto-cycle bytes in flight
  useEffect(() => {
    if (!isAnimating) return;
    const timer = setInterval(() => {
      setBytesInFlight((prev) => {
        const max = windowSlider;
        if (prev >= max) return 0;
        return Math.min(prev + Math.floor(max / 8), max);
      });
    }, 500);
    return () => clearInterval(timer);
  }, [isAnimating, windowSlider]);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600 font-mono text-xs">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block text-xl mb-2">🔄</motion.div>
        <p>Loading flow control data...</p>
      </div>
    );
  }

  const available = Math.max(0, windowSlider - bytesInFlight);
  const bufferFillPct = windowSlider > 0 ? (bytesInFlight / windowSlider) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Interactive Flow Control */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-200 mb-3">🌊 Flow Control — Interactive Simulator</h3>

        {/* Sender → Receiver visualization */}
        <div className="relative rounded-lg bg-[#060612] border border-[#1a1a4e]/40 p-4 min-h-[160px]">
          {/* Sender */}
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-600/30 to-indigo-800/30 border border-indigo-500/40 flex items-center justify-center">
              <span className="text-xl">📤</span>
            </div>
            <span className="text-[8px] text-gray-500 mt-1 font-mono">Sender</span>
            <span className="text-[7px] text-indigo-400 font-mono">{bytesInFlight}B sent</span>
          </div>

          {/* Pipe with data flow */}
          <div className="mx-20" style={{ paddingTop: '50px' }}>
            <div className="relative h-8 bg-[#0a0a1a] border border-[#1a1a4e]/40 rounded-lg overflow-hidden">
              {/* Data flow fill */}
              <motion.div
                className="absolute inset-y-0 left-0 rounded-l-lg"
                style={{
                  width: `${Math.min(bufferFillPct, 90)}%`,
                  background: `linear-gradient(90deg, rgba(34,211,238,0.3), rgba(99,102,241,0.3))`,
                  borderRight: '2px solid rgba(34,211,238,0.5)',
                }}
                layout
              >
                {/* Animated data particles */}
                {isAnimating && Array.from({ length: 5 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-cyan-400"
                    animate={{
                      left: ['0%', '100%'],
                      opacity: [0, 1, 0],
                    }}
                    transition={{
                      duration: 1.5 + i * 0.2,
                      repeat: Infinity,
                      delay: i * 0.3,
                    }}
                  />
                ))}
              </motion.div>

              {/* Labels */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[9px] font-mono text-gray-500">
                  {bytesInFlight > 0 ? `${bytesInFlight} bytes in transit` : 'Idle'}
                </span>
              </div>
            </div>
          </div>

          {/* Receiver */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-green-600/30 to-emerald-800/30 border border-green-500/40 flex items-center justify-center">
              <span className="text-xl">📥</span>
            </div>
            <span className="text-[8px] text-gray-500 mt-1 font-mono">Receiver</span>
            <span className="text-[7px] text-green-400 font-mono">Available: {available}B</span>
          </div>

          {/* Window indicator */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
            <div className="px-2 py-0.5 rounded bg-[#0a0a1a] border border-[#1a1a4e]/40">
              <span className="text-[8px] font-mono text-cyan-400">
                rwnd: {windowSlider}B | In flight: {bytesInFlight}B | Available: {available}B
              </span>
            </div>
          </div>
        </div>

        {/* Buffer visualization */}
        <div className="mt-4 p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-semibold text-gray-400">Receiver Buffer</span>
            <span className="text-[9px] font-mono" style={{ color: bufferFillPct > 80 ? '#ef4444' : '#22c55e' }}>
              {bufferFillPct.toFixed(0)}% full
            </span>
          </div>
          <div className="h-4 rounded-full bg-[#0a0a1a] border border-[#1a1a4e]/40 overflow-hidden">
            <motion.div
              className="h-full rounded-full transition-all"
              style={{
                width: `${bufferFillPct}%`,
                background: `linear-gradient(90deg, #22c55e, ${bufferFillPct > 80 ? '#ef4444' : '#f59e0b'})`,
              }}
              layout
            />
          </div>
          <div className="flex justify-between text-[7px] text-gray-700 mt-1">
            <span>0 bytes</span>
            <span>{windowSlider} bytes</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4">
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-gray-500">Window Size:</span>
            <input
              type="range" min="8192" max="131072" step="1024"
              value={windowSlider}
              onChange={(e) => {
                setWindowSlider(parseInt(e.target.value));
                setBytesInFlight(Math.min(bytesInFlight, parseInt(e.target.value)));
              }}
              className="w-24 h-1.5 appearance-none bg-[#1a1a4e] rounded-full cursor-pointer"
            />
            <span className="text-[10px] font-mono text-indigo-400 w-16">{windowSlider}</span>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => setIsAnimating(!isAnimating)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all ${
                isAnimating ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-300' : 'bg-[#0a0a1a] border-[#1a1a4e]/60 text-gray-400'
              }`}>
              {isAnimating ? '⏸️ Pause' : '▶️ Simulate'}
            </button>
            <button onClick={() => { setBytesInFlight(0); setIsAnimating(false); }}
              className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-[#0a0a1a] border border-[#1a1a4e]/60 text-gray-400 hover:border-indigo-500/40 transition-all">
              🔄 Reset
            </button>
          </div>
        </div>
      </div>

      {/* Explanation */}
      {explanation && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            <h4 className="text-sm font-semibold text-gray-200 mb-3">💡 Flow Control Concepts</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {explanation.key_concepts.map((concept, i) => (
                <div key={i} className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                  <h5 className="text-[10px] font-semibold text-cyan-400 mb-1">{concept.concept}</h5>
                  <p className="text-[9px] text-gray-500 mb-1">{concept.description}</p>
                  <p className="text-[8px] text-gray-600 italic">💡 {concept.analogy}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
              <h5 className="text-[10px] font-semibold text-gray-300 mb-1">🔧 OS Implementation</h5>
              <p className="text-[9px] text-gray-500 leading-relaxed">{explanation.os_implementation}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
              <h5 className="text-[10px] font-semibold text-gray-300 mb-1">🌐 Browser Relevance</h5>
              <p className="text-[9px] text-gray-500 leading-relaxed">{explanation.browser_relevance}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
