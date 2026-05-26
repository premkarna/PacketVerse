import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * PacketDropAnimation — Visualizes packet loss, retransmission, and TCP recovery.
 * Shows animated packets being transmitted, dropped, and retransmitted.
 */
export default function PacketDropAnimation({ data }) {
  const [activePhase, setActivePhase] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [packets, setPackets] = useState([]);

  const phases = data?.phases || [];
  const totalPhases = phases.length;

  // Auto-advance through phases
  useEffect(() => {
    if (!isPlaying || totalPhases === 0) return;
    const timer = setInterval(() => {
      setActivePhase((prev) => {
        if (prev >= totalPhases - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2500);
    return () => clearInterval(timer);
  }, [isPlaying, totalPhases]);

  // Generate packet visualization based on active phase
  useEffect(() => {
    if (!phases[activePhase]) return;
    const phase = phases[activePhase];
    const total = Math.min(phase.packets_sent || 0, 12);
    const lost = phase.packets_lost || 0;
    const newPackets = [];
    for (let i = 0; i < total; i++) {
      newPackets.push({
        id: i,
        lost: i < lost,
        delay: i * 0.15,
      });
    }
    setPackets(newPackets);
  }, [activePhase, phases]);

  if (!data) return null;

  const currentPhase = phases[activePhase];
  const phaseColors = [
    { primary: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.3)' },
    { primary: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)' },
    { primary: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)' },
    { primary: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)' },
    { primary: '#22d3ee', bg: 'rgba(34,211,238,0.1)', border: 'rgba(34,211,238,0.3)' },
  ];

  const getColor = (idx) => phaseColors[idx] || phaseColors[0];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-lg font-bold text-white mb-1">
          Packet Drop <span className="heading-gradient">Simulation</span>
        </h3>
        <p className="text-xs text-gray-500">{data.domain}</p>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Total Sent', value: data.total_packets_sent, icon: '📤', color: 'text-indigo-400' },
          { label: 'Total Lost', value: data.total_packets_lost, icon: '💔', color: 'text-red-400' },
          { label: 'Loss Rate', value: `${data.loss_percentage}%`, icon: '📊', color: 'text-amber-400' },
          { label: 'Impact', value: data.loss_percentage > 5 ? 'Severe' : 'Moderate', icon: '⚡', color: 'text-cyan-400' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-2.5 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center"
          >
            <span className="text-base block mb-0.5">{stat.icon}</span>
            <span className={`text-sm font-bold font-mono ${stat.color}`}>{stat.value}</span>
            <span className="text-[9px] text-gray-600 block mt-0.5">{stat.label}</span>
          </motion.div>
        ))}
      </div>

      {/* Phase progression bar */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0a0a1a]/80 border border-[#1a1a4e]/40">
        {phases.map((phase, i) => {
          const color = getColor(i);
          const isActive = activePhase === i;
          const isDone = activePhase > i;
          return (
            <button
              key={i}
              onClick={() => { setActivePhase(i); setIsPlaying(false); }}
              className={`flex-1 py-1.5 px-1 rounded-lg text-center transition-all ${
                isActive ? 'shadow-sm' : isDone ? '' : 'opacity-40'
              }`}
              style={{ background: isActive || isDone ? color.bg : 'transparent' }}
            >
              <span className="text-[16px] block">{phase.icon}</span>
              <span className={`text-[7px] font-medium block mt-0.5 ${isActive ? '' : 'text-gray-600'}`}
                style={{ color: isActive ? color.primary : undefined }}
              >
                {phase.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Current phase visualization */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activePhase}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="p-4 rounded-xl border"
          style={{ borderColor: getColor(activePhase).border, background: `linear-gradient(135deg, ${getColor(activePhase).bg}, rgba(6,6,18,0.8))` }}
        >
          {/* Phase info */}
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg border flex-shrink-0"
              style={{ background: getColor(activePhase).bg, borderColor: getColor(activePhase).border }}>
              {currentPhase.icon}
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-semibold text-gray-200">
                Phase {currentPhase.phase}: {currentPhase.name}
              </h4>
              <p className="text-[11px] text-gray-500 mt-0.5">{currentPhase.description}</p>
            </div>
          </div>

          {/* Packet visualization grid */}
          <div className="flex items-center justify-center gap-2 min-h-[80px] flex-wrap">
            {packets.map((p, i) => (
              <motion.div
                key={`${activePhase}-${p.id}`}
                initial={{ opacity: 0, scale: 0, y: -20 }}
                animate={{
                  opacity: p.lost ? [1, 1, 0] : 1,
                  scale: p.lost ? [1, 1.2, 0] : 1,
                  y: p.lost ? [0, -10, 20] : 0,
                  x: p.lost ? [0, 5, -10] : 0,
                }}
                transition={{
                  duration: 1.5,
                  delay: p.delay,
                  ease: 'easeInOut',
                }}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-xs border"
                style={{
                  background: p.lost
                    ? 'rgba(239,68,68,0.15)'
                    : getColor(activePhase).bg,
                  borderColor: p.lost
                    ? 'rgba(239,68,68,0.4)'
                    : getColor(activePhase).border,
                  boxShadow: p.lost
                    ? '0 0 10px rgba(239,68,68,0.2)'
                    : 'none',
                }}
              >
                <span className="text-[9px]">{p.lost ? '💥' : '📦'}</span>
              </motion.div>
            ))}
          </div>

          {/* Phase stats */}
          <div className="flex items-center justify-center gap-4 mt-3 text-[10px] font-mono">
            <span className="text-gray-500">
              Sent: <span className="text-indigo-400">{currentPhase.packets_sent}</span>
            </span>
            <span className="text-gray-500">
              Lost: <span className="text-red-400">{currentPhase.packets_lost}</span>
            </span>
            <span className="text-gray-500">
              Latency: <span className="text-cyan-400">{currentPhase.latency_ms}ms</span>
            </span>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => { setActivePhase(0); setIsPlaying(true); }}
          className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-[#0a0a1a] border border-[#1a1a4e]/60 text-gray-400 hover:border-indigo-500/40 hover:text-indigo-400 transition-all"
        >
          🔄 Restart
        </button>
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all ${
            isPlaying
              ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-300'
              : 'bg-[#0a0a1a] border-[#1a1a4e]/60 text-gray-400'
          }`}
        >
          {isPlaying ? '⏸️ Pause' : '▶️ Play'}
        </button>
      </div>

      {/* Educational note */}
      {data.educational_note && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex gap-2 p-3 rounded-lg bg-[#060612] border border-gray-800/50"
        >
          <span className="text-sm flex-shrink-0">💡</span>
          <p className="text-[10px] text-gray-500 leading-relaxed">{data.educational_note}</p>
        </motion.div>
      )}
    </div>
  );
}
