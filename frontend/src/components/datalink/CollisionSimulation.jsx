import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getCSMACD, simulateCollision } from '../../services/datalinkApi';

/**
 * CollisionSimulation — Interactive CSMA/CD collision visualization.
 * Shows carrier sense, collision detection, jam signal, exponential backoff, retransmission.
 */
export default function CollisionSimulation() {
  const [csmacd, setCsmacd] = useState(null);
  const [activePhase, setActivePhase] = useState(0);
  const [collision, setCollision] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [exploding, setExploding] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    getCSMACD().then(setCsmacd).catch(() => {});
  }, []);

  const triggerCollision = async () => {
    setIsAnimating(true);
    setActivePhase(0);
    const result = await simulateCollision().catch(() => null);
    setCollision(result);

    // Animate through phases
    let phase = 0;
    const phases = csmacd?.phases || [];
    intervalRef.current = setInterval(() => {
      phase++;
      if (phase < phases.length) {
        setActivePhase(phase);
        if (phase === 2) setExploding(true);
      } else {
        clearInterval(intervalRef.current);
        setIsAnimating(false);
      }
    }, 800);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const phases = csmacd?.phases || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        CSMA/CD — Collision Detection & Backoff
      </h3>

      {/* Description */}
      <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 mb-4">
        <p className="text-[9px] font-mono text-gray-500 leading-relaxed">{csmacd?.description}</p>
      </div>

      {/* Collision animation area */}
      <div className="relative rounded-lg border border-[#1a1a4e]/40 bg-[#060612] p-6 mb-4 min-h-[120px] overflow-hidden">
        <svg viewBox="0 0 400 100" className="w-full h-24">
          {/* Bus topology wire */}
          <line x1="30" y1="50" x2="370" y2="50" stroke="#1a1a4e" strokeWidth="2" />

          {/* Device A */}
          <rect x="80" y="35" width="40" height="16" rx="3" fill="rgba(99, 102, 241, 0.2)" stroke="#6366f1" strokeWidth="1" />
          <text x="88" y="46" className="text-[7px] font-mono" fill="#a5b4fc">A</text>

          {/* Device B */}
          <rect x="280" y="35" width="40" height="16" rx="3" fill="rgba(34, 211, 238, 0.2)" stroke="#22d3ee" strokeWidth="1" />
          <text x="288" y="46" className="text-[7px] font-mono" fill="#67e8f9">B</text>

          {/* Collision explosion */}
          <AnimatePresence>
            {exploding && (
              <motion.g
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <circle cx="200" cy="50" r="25" fill="rgba(239, 68, 68, 0.2)" stroke="#ef4444" strokeWidth="1">
                  <animate attributeName="r" values="15;30;15" dur="1s" repeatCount="indefinite" />
                </circle>
                <text x="185" y="54" className="text-[10px]" fill="#ef4444" opacity="0.8">💥</text>
              </motion.g>
            )}
          </AnimatePresence>

          {/* Jam signal indicator */}
          {activePhase >= 3 && (
            <text x="170" y="30" className="text-[7px] font-mono" fill="#f59e0b" opacity="0.7">
              🔊 JAM SIGNAL
            </text>
          )}

          {/* Backoff indicator */}
          {activePhase >= 4 && (
            <text x="155" y="85" className="text-[7px] font-mono" fill="#8b5cf6" opacity="0.7">
              ⏱️ Backoff: {collision?.backoff_time_ms?.toFixed(0) || '?'}ms
            </text>
          )}

          {/* Collision info */}
          {collision && (
            <text x="120" y="18" className="text-[6px] font-mono" fill="#ef4444" opacity="0.5">
              {collision.collision_id} — Retry #{collision.retry_count}
            </text>
          )}
        </svg>
      </div>

      {/* Trigger button */}
      <button
        onClick={triggerCollision}
        disabled={isAnimating}
        className="w-full px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600/20 to-cyan-600/20 text-indigo-300 border border-indigo-500/30 text-[10px] font-mono hover:from-indigo-600/30 hover:to-cyan-600/30 transition-all disabled:opacity-50 mb-4"
      >
        {isAnimating ? '⏳ Simulating...' : '💥 Trigger Collision'}
      </button>

      {/* CSMA/CD Phases */}
      <div className="space-y-2">
        {phases.map((phase, i) => (
          <div
            key={phase.name}
            className={`p-3 rounded-lg transition-all cursor-pointer ${
              activePhase === i
                ? 'bg-indigo-600/15 border border-indigo-500/40'
                : activePhase > i
                  ? 'bg-green-500/10 border border-green-500/20'
                  : 'bg-[#060612] border border-[#1a1a4e]/40'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className={`text-base ${activePhase > i ? '' : 'opacity-50'}`}>
                {activePhase > i ? '✅' : phase.icon || '⏳'}
              </span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="text-[10px] font-semibold text-gray-300">{phase.name}</h4>
                  {activePhase === i && (
                    <motion.span
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="w-1.5 h-1.5 rounded-full bg-indigo-400"
                    />
                  )}
                </div>
                <p className="text-[8px] font-mono text-gray-600 mt-0.5">{phase.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Advantages/Disadvantages */}
      {csmacd && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <p className="text-[9px] font-mono text-green-500/60 mb-1">Advantages</p>
            <ul className="space-y-0.5">
              {csmacd.advantages?.map((a) => (
                <li key={a} className="text-[8px] font-mono text-gray-500 flex items-start gap-1">
                  <span className="text-green-400 mt-0.5">+</span> {a}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[9px] font-mono text-red-500/60 mb-1">Disadvantages</p>
            <ul className="space-y-0.5">
              {csmacd.disadvantages?.map((d) => (
                <li key={d} className="text-[8px] font-mono text-gray-500 flex items-start gap-1">
                  <span className="text-red-400 mt-0.5">−</span> {d}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Real-world usage */}
      {csmacd?.real_world_usage && (
        <div className="mt-3 p-3 rounded-lg bg-gradient-to-r from-indigo-500/5 to-amber-500/5 border border-indigo-500/20">
          <p className="text-[9px] font-mono text-gray-500 leading-relaxed">{csmacd.real_world_usage}</p>
        </div>
      )}
    </motion.div>
  );
}
