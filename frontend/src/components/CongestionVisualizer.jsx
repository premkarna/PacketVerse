import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

/**
 * CongestionVisualizer — Visualizes network congestion with traffic flow animation.
 * Shows how congestion builds, packets queue, and TCP backoff works.
 */
export default function CongestionVisualizer({ data }) {
  const [congestionLevel, setCongestionLevel] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);

  if (!data) return null;

  const { name, description, error_code, browser_display, educational_explanation, retry_mechanism } = data;
  const severity = data.severity || 'warning';

  const severityConfig = {
    error: { primary: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', icon: '❌' },
    warning: { primary: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', icon: '⚠️' },
    info: { primary: '#22d3ee', bg: 'rgba(34,211,238,0.1)', border: 'rgba(34,211,238,0.3)', icon: 'ℹ️' },
    critical: { primary: '#dc2626', bg: 'rgba(220,38,38,0.15)', border: 'rgba(220,38,38,0.4)', icon: '💀' },
  };

  const sev = severityConfig[severity] || severityConfig.warning;

  // Simulate congestion levels cycling
  useEffect(() => {
    if (!isAnimating) return;
    const timer = setInterval(() => {
      setCongestionLevel((prev) => (prev >= 3 ? 0 : prev + 1));
    }, 3000);
    return () => clearInterval(timer);
  }, [isAnimating]);

  const congestionPhases = [
    { level: 'low', label: 'Low Traffic', color: '#22c55e', description: 'Packets flow freely with minimal queuing.' },
    { level: 'moderate', label: 'Moderate', color: '#f59e0b', description: 'Router buffers begin to fill as packets arrive faster than they can be forwarded.' },
    { level: 'high', label: 'High', color: '#ef4444', description: 'Buffers near capacity. Queue delay increases. Packet loss begins.' },
    { level: 'critical', label: 'Critical', color: '#dc2626', description: 'Buffers full. Packets dropped. TCP congestion control activates — window size halved.' },
  ];

  const activePhase = congestionPhases[congestionLevel];
  const bufferFillPercent = (congestionLevel + 1) * 25;

  // Generate animated packets
  const packetCount = 5 + congestionLevel * 3;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg border flex-shrink-0"
          style={{ background: sev.bg, borderColor: sev.border }}>
          <span>{sev.icon}</span>
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-gray-200">{name}</h3>
          <p className="text-[10px] font-mono text-gray-500">{error_code}</p>
        </div>
      </div>

      {/* Congestion visualization */}
      <div className="relative p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 overflow-hidden min-h-[220px]">
        {/* Level indicator */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {congestionPhases.map((phase, i) => (
            <motion.div
              key={i}
              className="w-3 h-3 rounded-full"
              style={{
                background: i <= congestionLevel ? phase.color : 'rgba(26,26,78,0.6)',
                boxShadow: i === congestionLevel ? `0 0 8px ${phase.color}66` : 'none',
              }}
              animate={i === congestionLevel ? { scale: [1, 1.3, 1] } : {}}
              transition={{ duration: 1, repeat: Infinity }}
            />
          ))}
        </div>

        {/* Pipe visualization */}
        <div className="relative mt-6" style={{ height: '120px' }}>
          {/* The pipe */}
          <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.3 }}>
            <rect x="10" y="45" width="calc(100% - 20)" height="30" rx="4"
              fill="none" stroke={activePhase.color} strokeWidth="1.5"
              strokeDasharray="4 2" />
          </svg>

          {/* Buffer visualization */}
          <div className="absolute left-[15%] top-[30px] w-[30%] h-[60px] rounded-lg border overflow-hidden"
            style={{ borderColor: activePhase.color }}>
            <div className="absolute inset-0" style={{ background: `${activePhase.color}11` }} />
            <motion.div
              className="absolute bottom-0 left-0 right-0 transition-all duration-1000"
              style={{
                height: `${bufferFillPercent}%`,
                background: `linear-gradient(to top, ${activePhase.color}88, ${activePhase.color}33)`,
                boxShadow: `0 0 15px ${activePhase.color}44`,
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[8px] font-mono" style={{ color: activePhase.color }}>{bufferFillPercent}%</span>
            </div>
            <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[7px] text-gray-600">Router Buffer</span>
          </div>

          {/* Animated packets */}
          <div className="absolute left-0 top-[35px] flex items-center h-[50px]" style={{ width: '55%' }}>
            {Array.from({ length: Math.min(packetCount, 12) }).map((_, i) => (
              <motion.div
                key={i}
                className="w-5 h-5 rounded flex items-center justify-center text-[8px] border"
                style={{
                  background: activePhase.bg,
                  borderColor: `${activePhase.color}44`,
                  position: 'absolute',
                  left: `${(i / Math.min(packetCount, 12)) * 90}%`,
                }}
                animate={{
                  x: [0, i % 2 === 0 ? 5 : -5, 0],
                  opacity: congestionLevel >= 2 && i > 5 ? [1, 0, 1] : 1,
                }}
                transition={{ duration: 0.5 + Math.random(), repeat: Infinity, delay: i * 0.1 }}
              >
                📦
              </motion.div>
            ))}
          </div>

          {/* Server */}
          <div className="absolute right-[5%] top-[28px] w-12 h-[64px] rounded-lg flex flex-col items-center justify-center border"
            style={{ borderColor: activePhase.color, background: `${activePhase.color}08` }}>
            <span className="text-lg">🖥️</span>
            <span className="text-[6px] text-gray-600 mt-0.5">Server</span>
          </div>
        </div>

        {/* Current phase info */}
        <motion.div
          key={congestionLevel}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 text-center"
        >
          <span className="text-xs font-semibold" style={{ color: activePhase.color }}>
            {activePhase.label}
          </span>
          <p className="text-[10px] text-gray-500 mt-1">{activePhase.description}</p>
        </motion.div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => { setCongestionLevel(0); setIsAnimating(true); }}
          className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-[#0a0a1a] border border-[#1a1a4e]/60 text-gray-400 hover:border-indigo-500/40 hover:text-indigo-400 transition-all"
        >
          🔄 Restart
        </button>
        <button
          onClick={() => setIsAnimating(!isAnimating)}
          className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all ${
            isAnimating
              ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-300'
              : 'bg-[#0a0a1a] border-[#1a1a4e]/60 text-gray-400'
          }`}
        >
          {isAnimating ? '⏸️ Pause' : '▶️ Play'}
        </button>
      </div>

      {/* Description */}
      <p className="text-[11px] text-gray-500 leading-relaxed">{description}</p>

      {/* Browser display */}
      <div className="p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-xs">🌐</span>
          <span className="text-[10px] font-semibold text-gray-500">Browser Behavior</span>
        </div>
        <p className="text-[10px] font-mono text-amber-400/80">{browser_display}</p>
      </div>

      {/* Details collapsible */}
      <details className="group">
        <summary className="flex items-center gap-2 cursor-pointer text-xs text-gray-500 hover:text-gray-300 transition-colors">
          <span className="text-[10px] group-open:rotate-90 transition-transform">▶</span>
          Technical Details
        </summary>
        <div className="mt-2 space-y-3 pl-4">
          <div className="flex gap-2 p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
            <span className="text-sm flex-shrink-0">💡</span>
            <div>
              <h5 className="text-[10px] font-semibold text-gray-500 mb-1">Educational Explanation</h5>
              <p className="text-[10px] text-gray-600 leading-relaxed">{educational_explanation}</p>
            </div>
          </div>

          <div className="flex gap-2 p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
            <span className="text-sm flex-shrink-0">🔄</span>
            <div>
              <h5 className="text-[10px] font-semibold text-gray-500 mb-1">TCP Congestion Control</h5>
              <p className="text-[10px] text-gray-600">{retry_mechanism}</p>
            </div>
          </div>
        </div>
      </details>
    </div>
  );
}
