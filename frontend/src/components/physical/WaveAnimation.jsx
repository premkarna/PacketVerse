import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * WaveAnimation — Animated wave propagation visualizations.
 * Shows fiber optic light pulses, wireless propagation, and electrical signals.
 */
export default function WaveAnimation() {
  const [activeAnim, setActiveAnim] = useState('fiber');
  const [time, setTime] = useState(0);
  const animRef = useRef(null);

  useEffect(() => {
    const animate = () => {
      setTime((prev) => (prev + 0.02) % (2 * Math.PI));
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const tabs = [
    { id: 'fiber', label: 'Fiber Optic', icon: '💡' },
    { id: 'wireless', label: 'Wireless', icon: '📶' },
    { id: 'electrical', label: 'Electrical', icon: '⚡' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        Signal Propagation Animation
      </h3>

      {/* Tabs */}
      <div className="flex gap-1 p-0.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveAnim(tab.id)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded text-[9px] font-mono transition-all ${
              activeAnim === tab.id
                ? 'bg-indigo-600/20 text-indigo-300'
                : 'text-gray-700 hover:text-gray-500'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="rounded-lg overflow-hidden border border-[#1a1a4e]/40 bg-[#060612] p-6 min-h-[200px]">
        {activeAnim === 'fiber' && <FiberAnimation time={time} />}
        {activeAnim === 'wireless' && <WirelessAnimation time={time} />}
        {activeAnim === 'electrical' && <ElectricalAnimation time={time} />}
      </div>

      <p className="text-[9px] font-mono text-gray-700 mt-3 text-center">
        {activeAnim === 'fiber' && 'Light pulses traveling through fiber optic glass strands'}
        {activeAnim === 'wireless' && 'Radio waves propagating outward from an antenna'}
        {activeAnim === 'electrical' && 'Electrical signal traveling through copper wire'}
      </p>
    </motion.div>
  );
}

/* ─── Fiber Optic Animation ─── */
function FiberAnimation({ time }) {
  const fiberY = 80;
  const numPulses = 3;

  return (
    <svg viewBox="0 0 400 160" className="w-full h-40">
      {/* Fiber strand */}
      <defs>
        <linearGradient id="fiberCore" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.3" />
          <stop offset="50%" stopColor="#22d3ee" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="fiberClad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#6366f1" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Cladding */}
      <rect x="0" y={fiberY - 12} width="400" height="24" rx="12" fill="url(#fiberClad)" />

      {/* Core */}
      <rect x="0" y={fiberY - 4} width="400" height="8" rx="4" fill="url(#fiberCore)" /> {/* Light pulses */}{Array.from({ length: numPulses }).map((_, i) => {
        const offset = ((time / (2 * Math.PI) + i / numPulses) % 1) * 400;
        return (
          <g key={i}>
            <circle
              cx={offset}
              cy={fiberY}
              r={8}
              fill="#22d3ee"
              opacity={0.6}
            >
              <animate attributeName="opacity" values="0.1;0.8;0.1" dur="1.5s" repeatCount="indefinite" />
            </circle>
            <ellipse
              cx={offset}
              cy={fiberY}
              rx={20}
              ry={6}
              fill="#22d3ee"
              opacity={0.15}
            >
              <animate attributeName="opacity" values="0.05;0.25;0.05" dur="1.5s" repeatCount="indefinite" />
            </ellipse>
          </g>
        );
      })}

      {/* Direction indicator */}
      <text x="360" y={fiberY - 20} className="text-[8px] font-mono" fill="#22d3ee" opacity="0.5">
        → Light
      </text>
    </svg>
  );
}

/* ─── Wireless Propagation Animation ─── */
function WirelessAnimation({ time }) {
  const cx = 200, cy = 80;

  return (
    <svg viewBox="0 0 400 160" className="w-full h-40">
      {/* Antenna */}
      <line x1={cx} y1={cy + 30} x2={cx} y2={cy - 20} stroke="#6366f1" strokeWidth="2" />
      <line x1={cx - 10} y1={cy - 10} x2={cx + 10} y2={cy - 10} stroke="#6366f1" strokeWidth="1.5" />
      <line x1={cx - 8} y1={cy - 15} x2={cx + 8} y2={cy - 15} stroke="#6366f1" strokeWidth="1" />

      {/* Propagation rings */}
      {[1, 2, 3, 4].map((ring) => {
        const radius = (time / (2 * Math.PI) + ring / 4) % 1;
        const r = radius * 100;
        const opacity = Math.max(0, 1 - radius);
        return (
          <circle
            key={ring}
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="#22d3ee"
            strokeWidth={2}
            opacity={opacity * 0.5}
          />
        );
      })}

      {/* Ripples */}
      {[0, 1, 2].map((i) => {
        const angle = (time + i * 2.1) % (2 * Math.PI);
        const r = 40 + Math.sin(time * 2 + i) * 20;
        return (
          <circle
            key={`ripple-${i}`}
            cx={cx + Math.cos(angle) * r}
            cy={cy + Math.sin(angle) * r}
            r={3}
            fill="#22d3ee"
            opacity={0.4}
          />
        );
      })}

      {/* Signal strength indicator */}
      <text x={cx + 30} y={cy - 40} className="text-[7px] font-mono" fill="#22d3ee" opacity="0.4">
        📶 Signal
      </text>
    </svg>
  );
}

/* ─── Electrical Signal Animation ─── */
function ElectricalAnimation({ time }) {
  const points = [];
  const width = 400;
  const height = 120;
  const amplitude = 35;
  const frequency = 3;
  const numPoints = 150;

  for (let i = 0; i < numPoints; i++) {
    const t = (i / numPoints) * width;
    let y = height / 2 + amplitude * Math.sin(2 * Math.PI * frequency * (t / width) + time);
    // Add slight distortion
    y += 5 * Math.sin(2 * Math.PI * 7 * (t / width) + time * 1.3);
    points.push({ x: t, y });
  }

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-32">
      {/* Wire */}
      <line x1="0" y1={height / 2} x2={width} y2={height / 2} stroke="#1a1a4e" strokeWidth="1" strokeDasharray="4,4" />

      {/* Signal */}
      <path
        d={pathD}
        fill="none"
        stroke="#f59e0b"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Glow */}
      <path
        d={pathD}
        fill="none"
        stroke="#f59e0b"
        strokeWidth="8"
        opacity="0.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Voltage labels */}
      <text x="10" y="18" className="text-[8px] font-mono" fill="#f59e0b" opacity="0.5">+V</text>
      <text x="10" y={height - 4} className="text-[8px] font-mono" fill="#f59e0b" opacity="0.5">-V</text>
    </svg>
  );
}
