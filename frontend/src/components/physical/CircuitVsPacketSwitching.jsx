import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSwitchingComparison } from '../../services/physicalLayerApi';

/**
 * CircuitVsPacketSwitching — Interactive comparison of circuit switching and packet switching.
 * Shows how each technique works with visual diagrams and detailed comparison.
 */
export default function CircuitVsPacketSwitching() {
  const [data, setData] = useState(null);
  const [activeView, setActiveView] = useState('circuit');

  useEffect(() => {
    getSwitchingComparison().then(setData).catch(() => {});
  }, []);

  const circuit = data?.circuit_switching;
  const packet = data?.packet_switching;
  const activeSw = activeView === 'circuit' ? circuit : packet;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
    >
      <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
        Circuit Switching vs Packet Switching
      </h3>

      {/* Toggle */}
      <div className="flex gap-1 p-0.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 mb-4">
        <button
          onClick={() => setActiveView('circuit')}
          className={`flex-1 px-3 py-2 rounded-lg text-[9px] font-mono transition-all ${
            activeView === 'circuit'
              ? 'bg-indigo-600/20 text-indigo-300'
              : 'text-gray-700 hover:text-gray-500'
          }`}
        >
          🟢 Circuit Switching
        </button>
        <button
          onClick={() => setActiveView('packet')}
          className={`flex-1 px-3 py-2 rounded-lg text-[9px] font-mono transition-all ${
            activeView === 'packet'
              ? 'bg-cyan-600/20 text-cyan-300'
              : 'text-gray-700 hover:text-gray-500'
          }`}
        >
          📦 Packet Switching
        </button>
      </div>

      {/* Visual diagram */}
      <div className="rounded-lg overflow-hidden border border-[#1a1a4e]/40 bg-[#060612] p-6 mb-4 min-h-[120px]">
        {activeView === 'circuit' ? <CircuitDiagram /> : <PacketDiagram />}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="space-y-3"
        >
          {/* Description */}
          <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <p className="text-[10px] font-mono text-gray-400 leading-relaxed">{activeSw?.description}</p>
          </div>

          {/* How it works */}
          <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <p className="text-[9px] font-mono text-gray-500 mb-2">How It Works</p>
            <div className="text-[9px] font-mono text-gray-400 leading-relaxed whitespace-pre-line">
              {activeSw?.how_it_works}
            </div>
          </div>

          {/* Pros/Cons */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[9px] font-mono text-green-500/60 mb-1">Advantages</p>
              <ul className="space-y-0.5">
                {(activeSw?.advantages || []).map((a) => (
                  <li key={a} className="text-[8px] font-mono text-gray-500 flex items-start gap-1">
                    <span className="text-green-400 mt-0.5">+</span> {a}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[9px] font-mono text-red-500/60 mb-1">Disadvantages</p>
              <ul className="space-y-0.5">
                {(activeSw?.disadvantages || []).map((d) => (
                  <li key={d} className="text-[8px] font-mono text-gray-500 flex items-start gap-1">
                    <span className="text-red-400 mt-0.5">−</span> {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Comparison table */}
      {data?.differences?.length > 0 && (
        <div className="mt-4 p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
          <p className="text-[9px] font-mono text-gray-500 mb-2">Side-by-Side Comparison</p>
          <table className="w-full text-[8px] font-mono">
            <thead>
              <tr className="border-b border-[#1a1a4e]/60">
                <th className="px-2 py-1 text-left text-gray-400">Aspect</th>
                <th className="px-2 py-1 text-left text-indigo-400">Circuit</th>
                <th className="px-2 py-1 text-left text-cyan-400">Packet</th>
              </tr>
            </thead>
            <tbody>
              {data.differences.map((d, i) => (
                <tr key={i} className="border-b border-[#1a1a4e]/30 hover:bg-indigo-500/5">
                  <td className="px-2 py-1 text-gray-500">{d.aspect}</td>
                  <td className="px-2 py-1 text-gray-400">{d.circuit}</td>
                  <td className="px-2 py-1 text-gray-400">{d.packet}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* When to use */}
      {data?.when_to_use_each && (
        <div className="mt-3 p-3 rounded-lg bg-gradient-to-r from-indigo-500/5 to-cyan-500/5 border border-indigo-500/20">
          <p className="text-[9px] font-mono text-gray-500 leading-relaxed">{data.when_to_use_each}</p>
        </div>
      )}
    </motion.div>
  );
}

/* ─── Circuit Switching Diagram ─── */
function CircuitDiagram() {
  return (
    <svg viewBox="0 0 400 100" className="w-full h-24">
      {/* Dedicated path */}
      <rect x="10" y="38" width="380" height="24" rx="12" fill="rgba(99, 102, 241, 0.15)" stroke="#6366f1" strokeWidth="1" strokeDasharray="4,2" />
      <text x="160" y="55" className="text-[9px] font-mono" fill="#6366f1" opacity="0.6">Dedicated Circuit</text>

      {/* Nodes */}
      <circle cx="30" cy="50" r="12" fill="rgba(99, 102, 241, 0.3)" stroke="#6366f1" strokeWidth="1.5" />
      <text x="24" y="54" className="text-[8px] font-mono" fill="#a5b4fc">A</text>
      <circle cx="370" cy="50" r="12" fill="rgba(99, 102, 241, 0.3)" stroke="#6366f1" strokeWidth="1.5" />
      <text x="364" y="54" className="text-[8px] font-mono" fill="#a5b4fc">B</text>

      {/* Flowing data */}
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          cx={30}
          cy={50}
          r={3}
          fill="#22d3ee"
          opacity={0.6}
          animate={{
            cx: [30, 370],
            opacity: [0.8, 0.2, 0.8],
          }}
          transition={{
            duration: 2,
            delay: i * 0.4,
            repeat: Infinity,
          }}
        />
      ))}

      <text x="10" y="88" className="text-[7px] font-mono" fill="#6366f1" opacity="0.4">Guaranteed bandwidth · Fixed path · Traditional telephony</text>
    </svg>
  );
}

/* ─── Packet Switching Diagram ─── */
function PacketDiagram() {
  const paths = [
    { label: 'P1', x1: 30, y1: 30, x2: 370, y2: 30, color: '#22d3ee' },
    { label: 'P2', x1: 30, y1: 50, x2: 370, y2: 50, color: '#22c55e' },
    { label: 'P3', x1: 30, y1: 70, x2: 370, y2: 70, color: '#f59e0b' },
  ];

  return (
    <svg viewBox="0 0 400 100" className="w-full h-24">
      {/* Network cloud */}
      <rect x="100" y="15" width="200" height="70" rx="10" fill="rgba(34, 211, 238, 0.05)" stroke="#22d3ee" strokeWidth="1" strokeDasharray="3,3" />
      <text x="175" y="55" className="text-[8px] font-mono" fill="#22d3ee" opacity="0.4">Network</text>

      {/* Nodes */}
      <circle cx="30" cy="50" r="12" fill="rgba(99, 102, 241, 0.3)" stroke="#6366f1" strokeWidth="1.5" />
      <text x="24" y="54" className="text-[8px] font-mono" fill="#a5b4fc">A</text>
      <circle cx="370" cy="50" r="12" fill="rgba(99, 102, 241, 0.3)" stroke="#6366f1" strokeWidth="1.5" />
      <text x="364" y="54" className="text-[8px] font-mono" fill="#a5b4fc">B</text>

      {/* Independent packet paths */}
      {paths.map((p) => (
        <g key={p.label}>
          <motion.rect
            x={p.x1}
            y={p.y1 - 4}
            width={14}
            height={8}
            rx={2}
            fill={p.color}
            opacity={0.6}
            animate={{ x: [0, 340] }}
            transition={{
              duration: 2,
              delay: paths.indexOf(p) * 0.3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
          <text x={p.x1 + 2} y={p.y1 + 1} className="text-[6px] font-mono" fill="#fff" opacity="0.8">
            {p.label}
          </text>
        </g>
      ))}

      <text x="10" y="88" className="text-[7px] font-mono" fill="#22d3ee" opacity="0.4">Shared resources · Variable paths · The Internet</text>
    </svg>
  );
}
