import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { simulateCongestionControl, getCongestionControlExplanation } from '../../services/transportApi';

/**
 * CongestionControlVisualizer — Visualizes TCP congestion control with a real-time
 * chart showing cwnd over time, Slow Start, Congestion Avoidance, and Fast Recovery phases.
 */
export default function CongestionControlVisualizer() {
  const [simulation, setSimulation] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([simulateCongestionControl(), getCongestionControlExplanation()])
      .then(([s, e]) => {
        if (mounted) { setSimulation(s); setExplanation(e); }
      })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  // Auto-advance through RTTs
  useEffect(() => {
    if (!isPlaying || !simulation || !simulation.points) return;
    const delay = Math.max(50, 200 - speed * 30);
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev < simulation.points.length - 1 ? prev + 1 : prev));
    }, delay);
    return () => clearInterval(timer);
  }, [isPlaying, simulation, speed]);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600 font-mono text-xs">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block text-xl mb-2">🔄</motion.div>
        <p>Loading congestion control simulation...</p>
      </div>
    );
  }

  if (!simulation || !simulation.points) return null;

  const points = simulation.points.slice(0, currentIndex + 1);
  const maxCwnd = Math.max(simulation.max_cwnd, 100);
  const chartWidth = 100;
  const chartHeight = 120;

  const phaseColors = {
    slow_start: { color: '#22d3ee', label: 'Slow Start', gradient: 'from-cyan-400 to-teal-400' },
    congestion_avoidance: { color: '#22c55e', label: 'Congestion Avoidance', gradient: 'from-green-400 to-emerald-500' },
    fast_retransmit: { color: '#f59e0b', label: 'Fast Retransmit', gradient: 'from-amber-400 to-orange-500' },
    fast_recovery: { color: '#8b5cf6', label: 'Fast Recovery', gradient: 'from-purple-400 to-violet-500' },
  };

  const currentPoint = points[points.length - 1];
  const phaseInfo = phaseColors[currentPoint?.phase] || phaseColors.slow_start;

  // Build SVG path
  const buildPath = () => {
    if (points.length < 2) return '';
    const stepX = chartWidth / Math.max(simulation.points.length - 1, 1);
    return points.map((p, i) => {
      const x = i * stepX;
      const y = chartHeight - (p.cwnd / maxCwnd) * chartHeight;
      return `${i === 0 ? 'M' : 'L'}${x},${y}`;
    }).join(' ');
  };

  const currentLatencyMs = 50;

  return (
    <div className="space-y-6">
      {/* Chart */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-200 mb-3">🚦 Congestion Window (cwnd) Over Time</h3>

        {/* SVG Chart */}
        <div className="relative rounded-lg bg-[#060612] border border-[#1a1a4e]/40 p-3" style={{ minHeight: '160px' }}>
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full" style={{ height: '140px' }}>
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((f, i) => (
              <g key={i}>
                <line x1={0} y1={chartHeight * (1 - f)} x2={chartWidth} y2={chartHeight * (1 - f)}
                  stroke="rgba(26,26,78,0.5)" strokeWidth="0.3" strokeDasharray="2 2" />
                <text x={0} y={chartHeight * (1 - f) + 2} fill="#64748b" fontSize="3">
                  {(maxCwnd * f).toFixed(0)}
                </text>
              </g>
            ))}

            {/* ssthresh line */}
            {currentPoint && (
              <line x1={0} y1={chartHeight - (currentPoint.ssthresh / maxCwnd) * chartHeight}
                x2={chartWidth} y2={chartHeight - (currentPoint.ssthresh / maxCwnd) * chartHeight}
                stroke="#f59e0b" strokeWidth="0.5" strokeDasharray="3 2" opacity="0.6" />
            )}

            {/* Data line */}
            {points.length > 1 && (
              <path d={buildPath()} fill="none" stroke={phaseInfo.color} strokeWidth="1.5"
                strokeLinejoin="round" strokeLinecap="round" />
            )}

            {/* Data points colored by phase */}
            {points.map((p, i) => {
              const pc = phaseColors[p.phase] || phaseColors.slow_start;
              const x = i * (chartWidth / Math.max(simulation.points.length - 1, 1));
              const y = chartHeight - (p.cwnd / maxCwnd) * chartHeight;
              return (
                <g key={i}>
                  {i === points.length - 1 && (
                    <circle cx={x} cy={y} r="2" fill={pc.color} stroke="#fff" strokeWidth="0.3" />
                  )}
                </g>
              );
            })}

            {/* Current point glow */}
            {points.length > 0 && (() => {
              const lastX = (points.length - 1) * (chartWidth / Math.max(simulation.points.length - 1, 1));
              const lastY = chartHeight - (currentPoint.cwnd / maxCwnd) * chartHeight;
              return (
                <circle cx={lastX} cy={lastY} r="3" fill={phaseInfo.color} opacity="0.6">
                  <animate attributeName="r" values="2;4;2" dur="1s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.6;0.2;0.6" dur="1s" repeatCount="indefinite" />
                </circle>
              );
            })()}
          </svg>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mt-3">
          {Object.entries(phaseColors).map(([key, val]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm" style={{ background: val.color }} />
              <span className="text-[8px] font-mono text-gray-500">{val.label}</span>
            </div>
          ))}
          {currentPoint && currentPoint.ssthresh > 0 && (
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 rounded-sm bg-amber-400" />
              <span className="text-[8px] font-mono text-gray-500">ssthresh</span>
            </div>
          )}
        </div>

        {/* Current state */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
          <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
            <span className={`text-xs font-bold font-mono`} style={{ color: phaseInfo.color }}>{currentPoint.cwnd.toFixed(1)}</span>
            <span className="text-[8px] text-gray-600 block mt-0.5">cwnd (segments)</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
            <span className="text-xs font-bold font-mono text-amber-400">{currentPoint.ssthresh.toFixed(1)}</span>
            <span className="text-[8px] text-gray-600 block mt-0.5">ssthresh</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
            <span className="text-xs font-bold font-mono" style={{ color: phaseInfo.color }}>{phaseInfo.label}</span>
            <span className="text-[8px] text-gray-600 block mt-0.5">Phase</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
            <span className="text-xs font-bold font-mono text-pink-400">{currentPoint.rtt_index}</span>
            <span className="text-[8px] text-gray-600 block mt-0.5">RTT #{simulation.total_rtts}</span>
          </div>
        </div>

        {/* Event description */}
        {currentPoint.event && (
          <motion.div
            key={currentPoint.rtt_index}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 p-2 rounded-lg bg-red-500/5 border border-red-500/20"
          >
            <p className="text-[9px] text-red-400 font-mono">⚠️ {currentPoint.event === 'packet_loss' ? 'Packet Loss Detected!' : currentPoint.event}</p>
            <p className="text-[8px] text-gray-500 mt-0.5">{currentPoint.description}</p>
          </motion.div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 mt-4">
          <button onClick={() => { setCurrentIndex(0); setIsPlaying(true); }}
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-[#0a0a1a] border border-[#1a1a4e]/60 text-gray-400 hover:border-indigo-500/40 hover:text-indigo-400 transition-all">
            🔄 Restart
          </button>
          <button onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all ${
              isPlaying ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-300' : 'bg-[#0a0a1a] border-[#1a1a4e]/60 text-gray-400'
            }`}>
            {isPlaying ? '⏸️ Pause' : '▶️ Play'}
          </button>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] text-gray-600">🐢</span>
            <input
              type="range" min="1" max="5" value={speed}
              onChange={(e) => setSpeed(parseInt(e.target.value))}
              className="w-16 h-1 appearance-none bg-[#1a1a4e] rounded-full cursor-pointer"
            />
            <span className="text-[9px] text-gray-600">🐇</span>
          </div>
          <span className="text-[10px] text-gray-600 font-mono">
            RTT {currentIndex + 1}/{simulation.total_rtts}
          </span>
        </div>
      </div>

      {/* Explanation */}
      {explanation && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            <h4 className="text-xs font-semibold text-gray-200 mb-2">💡 What is Congestion Control?</h4>
            <p className="text-[9px] text-gray-500 leading-relaxed mb-2">{explanation.what_it_is}</p>
            <p className="text-[9px] text-gray-500 leading-relaxed">{explanation.why_it_exists}</p>
          </div>

          <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            <h4 className="text-xs font-semibold text-gray-200 mb-2">🔄 Algorithms</h4>
            <div className="space-y-1.5">
              {explanation.algorithms.map((algo, i) => (
                <div key={i} className="flex items-start gap-2 p-1.5 rounded bg-[#060612] border border-[#1a1a4e]/40">
                  <span className="text-sm">{algo.icon}</span>
                  <div>
                    <span className="text-[9px] font-semibold text-gray-300">{algo.name}</span>
                    <p className="text-[8px] text-gray-600">{algo.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
