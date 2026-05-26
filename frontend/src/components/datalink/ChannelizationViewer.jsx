import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getChannelization } from '../../services/datalinkApi';

/**
 * ChannelizationViewer — Interactive comparison of TDMA, FDMA, and CDMA.
 * Shows how each technique divides the shared medium among multiple users.
 */
export default function ChannelizationViewer() {
  const [channels, setChannels] = useState([]);
  const [activeType, setActiveType] = useState('tdma');
  const [time, setTime] = useState(0);

  useEffect(() => {
    getChannelization().then(setChannels).catch(() => {});
  }, []);

  // Animation tick — requestAnimationFrame for smooth timing
  const animRef = useRef(null);
  const lastTickRef = useRef(0);
  const animate = useCallback((timestamp) => {
    if (!lastTickRef.current) lastTickRef.current = timestamp;
    const delta = timestamp - lastTickRef.current;
    if (delta >= 600) {
      setTime((prev) => (prev + 1) % 8);
      lastTickRef.current = timestamp;
    }
    animRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    animRef.current = requestAnimationFrame(animate);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [animate]);

  const active = channels.find((c) => c.type === activeType);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        Channelization — TDMA / FDMA / CDMA
      </h3>

      {/* Channel type selector */}
      <div className="flex gap-1 p-0.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 mb-4">
        {channels.map((ch) => (
          <button
            key={ch.type}
            onClick={() => setActiveType(ch.type)}
            className={`flex-1 px-3 py-2 rounded-lg text-[9px] font-mono transition-all ${
              activeType === ch.type
                ? 'bg-indigo-600/20 text-indigo-300'
                : 'text-gray-700 hover:text-gray-500'
            }`}
          >
            {ch.icon} {ch.type.toUpperCase()}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeType}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="space-y-4"
        >
          {/* Visualization */}
          <div className="rounded-lg border border-[#1a1a4e]/40 bg-[#060612] p-6 min-h-[140px]">
            {activeType === 'tdma' && <TDMADiagram time={time} />}
            {activeType === 'fdma' && <FDMADiagram />}
            {activeType === 'cdma' && <CDMADiagram />}
          </div>

          {/* Description */}
          <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <p className="text-[10px] font-mono text-gray-400 leading-relaxed">{active?.description}</p>
          </div>

          {/* How it works */}
          <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <p className="text-[9px] font-mono text-gray-500 mb-2">How It Works</p>
            <p className="text-[9px] font-mono text-gray-400 leading-relaxed whitespace-pre-line">
              {active?.how_it_works}
            </p>
          </div>

          {/* Pros/Cons */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[9px] font-mono text-green-500/60 mb-1">Advantages</p>
              <ul className="space-y-0.5">
                {active?.advantages?.map((a) => (
                  <li key={a} className="text-[8px] font-mono text-gray-500 flex items-start gap-1">
                    <span className="text-green-400 mt-0.5">+</span> {a}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[9px] font-mono text-red-500/60 mb-1">Disadvantages</p>
              <ul className="space-y-0.5">
                {active?.disadvantages?.map((d) => (
                  <li key={d} className="text-[8px] font-mono text-gray-500 flex items-start gap-1">
                    <span className="text-red-400 mt-0.5">−</span> {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Real-world examples */}
          {active?.real_world_examples?.length > 0 && (
            <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <p className="text-[9px] font-mono text-gray-500 mb-1">Real-World Examples</p>
              <div className="flex flex-wrap gap-1">
                {active.real_world_examples.map((ex) => (
                  <span key={ex} className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[8px] font-mono">
                    {ex}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

/* ─── TDMA Diagram ─── */
function TDMADiagram({ time }) {
  const users = ['User 1', 'User 2', 'User 3', 'User 4'];
  const colors = ['#6366f1', '#22d3ee', '#22c55e', '#f59e0b'];
  const slotWidth = 80;
  const activeSlot = time % 4;

  return (
    <svg viewBox="0 0 400 130" className="w-full h-32">
      {/* Time slots */}
      {users.map((user, i) => (
        <g key={i}>
          <rect
            x={20 + i * slotWidth}
            y="30"
            width={slotWidth - 8}
            height="50"
            rx="4"
            fill={activeSlot === i ? `${colors[i]}33` : 'rgba(26, 26, 78, 0.4)'}
            stroke={activeSlot === i ? colors[i] : '#1a1a4e'}
            strokeWidth={activeSlot === i ? 2 : 1}
          >
            {activeSlot === i && (
              <animate attributeName="opacity" values="0.4;1;0.4" dur="0.6s" repeatCount="indefinite" />
            )}
          </rect>
          <text
            x={20 + i * slotWidth + (slotWidth - 8) / 2}
            y="60"
            textAnchor="middle"
            className="text-[7px] font-mono"
            fill={activeSlot === i ? '#fff' : '#4a4a6a'}
          >
            {activeSlot === i ? '📤' : '⏳'}
          </text>
          <text
            x={20 + i * slotWidth + (slotWidth - 8) / 2}
            y="98"
            textAnchor="middle"
            className="text-[7px] font-mono"
            fill={activeSlot === i ? colors[i] : '#3a3a5a'}
          >
            {user}
          </text>
        </g>
      ))}

      {/* Time arrow */}
      <line x1="10" y1="20" x2="330" y2="20" stroke="#1a1a4e" strokeWidth="1" />
      <text x="340" y="23" className="text-[6px] font-mono" fill="#4a4a6a">Time →</text>

      {/* Slot label */}
      <text x="135" y="115" className="text-[7px] font-mono" fill="#6366f1" opacity="0.6">
        Each user gets a dedicated time slot
      </text>
    </svg>
  );
}

/* ─── FDMA Diagram ─── */
function FDMADiagram() {
  const channels = [
    { name: 'Ch 1', freq: '100 MHz', color: '#6366f1', y: 25 },
    { name: 'Ch 2', freq: '101 MHz', color: '#22d3ee', y: 50 },
    { name: 'Ch 3', freq: '102 MHz', color: '#22c55e', y: 75 },
    { name: 'Ch 4', freq: '103 MHz', color: '#f59e0b', y: 100 },
  ];

  return (
    <svg viewBox="0 0 400 130" className="w-full h-32">
      {/* Frequency axis */}
      <line x1="60" y1="15" x2="60" y2="115" stroke="#1a1a4e" strokeWidth="1" />
      <text x="5" y="60" className="text-[6px] font-mono" fill="#4a4a6a" transform="rotate(-90, 10, 60)">Frequency</text>

      {/* Channels */}
      {channels.map((ch) => (
        <g key={ch.name}>
          <rect
            x="65"
            y={ch.y}
            width="280"
            height="18"
            rx="3"
            fill={`${ch.color}15`}
            stroke={ch.color}
            strokeWidth="1"
          >
            <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />
          </rect>
          <text x="70" y={ch.y + 12} className="text-[7px] font-mono" fill={ch.color} opacity="0.8">
            {ch.name}
          </text>
          {/* Data flowing */}
          <circle cx={120} cy={ch.y + 9} r="3" fill={ch.color} opacity="0.6">
            <animate attributeName="cx" values="120;320;120" dur={`${3 + channels.indexOf(ch) * 0.5}s`} repeatCount="indefinite" />
          </circle>
        </g>
      ))}

      <text x="185" y="125" className="text-[7px] font-mono" fill="#22d3ee" opacity="0.6">
        Each user gets a dedicated frequency
      </text>
    </svg>
  );
}

/* ─── CDMA Diagram ─── */
function CDMADiagram() {
  return (
    <svg viewBox="0 0 400 130" className="w-full h-32">
      {/* Shared frequency */}
      <rect x="60" y="40" width="300" height="40" rx="6" fill="rgba(99, 102, 241, 0.08)" stroke="#6366f1" strokeWidth="1" strokeDasharray="4,2" />
      <text x="160" y="63" className="text-[8px] font-mono" fill="#6366f1" opacity="0.5">Shared Frequency</text>

      {/* Unique codes */}
      {[
        { code: '0101', color: '#6366f1', y: 15 },
        { code: '1010', color: '#22d3ee', y: 95 },
      ].map((user, i) => (
        <g key={i}>
          <text x="10" y={user.y + 5} className="text-[6px] font-mono" fill={user.color}>
            Code {i + 1}: {user.code}
          </text>
          {/* Spread signal */}
          <motion.rect
            x={100}
            y={user.y}
            width={10}
            height={10}
            rx={2}
            fill={user.color}
            opacity={0.7}
            animate={{ x: [100, 350, 100] }}
            transition={{ duration: 2 + i * 0.5, repeat: Infinity }}
          />
        </g>
      ))}

      <text x="120" y="120" className="text-[7px] font-mono" fill="#22c55e" opacity="0.6">
        All users share bandwidth using unique codes
      </text>
    </svg>
  );
}
