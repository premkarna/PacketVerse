import { motion } from 'framer-motion';

/**
 * AnimationBlock — Renders educational animations based on animation_type.
 * Displays animated representations of networking concepts.
 */
export default function AnimationBlock({ block }) {
  const { animation_type, title } = block;

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      {title && (
        <h4 className="text-sm font-semibold text-gray-200 mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 flex-shrink-0" />
          {title}
        </h4>
      )}

      <div className="rounded-xl overflow-hidden border border-[#1a1a4e]/40 bg-[#060612] min-h-[120px] flex items-center justify-center p-6">
        {renderAnimation(animation_type)}
      </div>

      <p className="text-[9px] font-mono text-gray-700 mt-2 text-center">
        Interactive animation — {animation_type?.replace(/-/g, ' ') || 'concept'}
      </p>
    </div>
  );
}

function renderAnimation(type) {
  switch (type) {
    case 'arp':
      return <ArpAnimation />;
    case 'nat':
      return <NatAnimation />;
    case 'tcp-handshake':
      return <TcpHandshakeAnimation />;
    case 'traceroute':
      return <TracerouteAnimation />;
    case 'congestion':
      return <CongestionAnimation />;
    default:
      return <DefaultAnimation />;
  }
}

/* ─── Animations ─── */

function ArpAnimation() {
  return (
    <div className="relative w-full h-32 flex items-center justify-center gap-8">
      {/* Sender */}
      <motion.div
        initial={{ scale: 1 }}
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="w-12 h-12 rounded-full bg-indigo-500/20 border-2 border-indigo-500/40 flex items-center justify-center"
      >
        <span className="text-lg">💻</span>
      </motion.div>

      {/* Broadcast signal */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            initial={{ width: 0, height: 0, opacity: 0.5 }}
            animate={{ width: [0, 120 + i * 40], height: [0, 120 + i * 40], opacity: [0.5, 0] }}
            transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}
            className="absolute rounded-full border border-cyan-500/30"
          />
        ))}
      </div>

      {/* Target */}
      <motion.div
        initial={{ scale: 1 }}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 1.5, delay: 1, repeat: Infinity }}
        className="w-12 h-12 rounded-full bg-purple-500/20 border-2 border-purple-500/40 flex items-center justify-center"
      >
        <span className="text-lg">🖥️</span>
      </motion.div>

      {/* Labels */}
      <div className="absolute bottom-2 left-4 text-[8px] font-mono text-gray-600">Who has 192.168.1.20?</div>
      <div className="absolute bottom-2 right-4 text-[8px] font-mono text-gray-600">That's me! MAC: BB:CC</div>
    </div>
  );
}

function NatAnimation() {
  return (
    <div className="relative w-full h-32 flex items-center justify-center gap-6">
      {/* Private side */}
      <div className="flex flex-col items-center gap-1">
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center"
        >
          <span className="text-xs">💻</span>
        </motion.div>
        <span className="text-[7px] font-mono text-gray-600">192.168.1.10</span>
      </div>

      {/* NAT Gateway */}
      <motion.div
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="w-14 h-10 rounded-lg bg-cyan-500/20 border-2 border-cyan-500/40 flex items-center justify-center"
      >
        <span className="text-sm">🔄</span>
      </motion.div>
      <div className="absolute top-2 text-[7px] font-mono text-cyan-400/60">NAT: 203.0.113.1</div>

      {/* Internet */}
      <div className="flex flex-col items-center gap-1">
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center"
        >
          <span className="text-xs">🌍</span>
        </motion.div>
        <span className="text-[7px] font-mono text-gray-600">Internet</span>
      </div>
    </div>
  );
}

function TcpHandshakeAnimation() {
  const steps = [
    { from: '💻', to: '🖥️', label: 'SYN', color: 'text-amber-400', side: 'right' },
    { from: '🖥️', to: '💻', label: 'SYN-ACK', color: 'text-green-400', side: 'left' },
    { from: '💻', to: '🖥️', label: 'ACK', color: 'text-indigo-400', side: 'right' },
  ];

  return (
    <div className="relative w-full h-32 flex items-center justify-center gap-8">
      <div className="w-12 h-12 rounded-full bg-indigo-500/20 border-2 border-indigo-500/40 flex items-center justify-center">
        <span className="text-lg">💻</span>
      </div>

      <div className="flex flex-col items-center gap-1">
        {steps.map((step, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: step.side === 'right' ? -10 : 10 }}
            animate={{ opacity: [0, 1, 0], x: 0 }}
            transition={{ duration: 2, delay: i * 0.8, repeat: Infinity }}
            className={`text-[8px] font-mono ${step.color} px-2 py-0.5 rounded bg-[#0a0a1a] border border-current/20`}
          >
            {step.label}
          </motion.div>
        ))}
      </div>

      <div className="w-12 h-12 rounded-full bg-purple-500/20 border-2 border-purple-500/40 flex items-center justify-center">
        <span className="text-lg">🖥️</span>
      </div>
    </div>
  );
}

function TracerouteAnimation() {
  return (
    <div className="relative w-full h-32 flex items-center justify-center gap-4">
      {[1, 2, 3, 4, 5].map((hop, i) => (
        <motion.div
          key={hop}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.3 }}
          className="flex items-center gap-2"
        >
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              boxShadow: ['0 0 0px rgba(99,102,241,0)', '0 0 15px rgba(99,102,241,0.3)', '0 0 0px rgba(99,102,241,0)'],
            }}
            transition={{ duration: 1.5, delay: i * 0.3, repeat: Infinity }}
            className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center"
          >
            <span className="text-xs">{hop === 5 ? '🎯' : '📡'}</span>
          </motion.div>
          {i < 4 && (
            <motion.span
              animate={{ x: [0, 2, 0] }}
              transition={{ duration: 1, delay: i * 0.3, repeat: Infinity }}
              className="text-gray-700 text-[8px]"
            >
              →
            </motion.span>
          )}
        </motion.div>
      ))}
      <div className="absolute bottom-1 text-[7px] font-mono text-gray-700">
        TTL increasing: 1 → 2 → 3 → 4 → Destination!
      </div>
    </div>
  );
}

function CongestionAnimation() {
  return (
    <div className="relative w-full h-32 flex items-center justify-center">
      <div className="flex items-center gap-4">
        {/* Source */}
        <div className="w-10 h-10 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center">
          <span className="text-sm">🚀</span>
        </div>

        {/* Traffic flow */}
        <div className="relative">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              initial={{ x: 0 }}
              animate={{ x: [0, 60, 0] }}
              transition={{ duration: 2, delay: i * 0.3, repeat: Infinity }}
              className="absolute top-0 w-2 h-2 rounded-full bg-cyan-400/60"
              style={{ top: `${i * 4}px` }}
            />
          ))}
          <div className="w-16 h-0.5 bg-gradient-to-r from-green-500/50 via-amber-500/50 to-red-500/50" />
          <div className="flex justify-between mt-2 text-[7px] font-mono">
            <span className="text-green-400">🟢 Low</span>
            <span className="text-amber-400">🟡 Med</span>
            <span className="text-red-400">🔴 High</span>
          </div>
        </div>

        {/* Destination */}
        <div className="w-10 h-10 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center">
          <span className="text-sm">🎯</span>
        </div>
      </div>
    </div>
  );
}

function DefaultAnimation() {
  return (
    <div className="w-full h-24 flex items-center justify-center">
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          rotate: [0, 5, -5, 0],
        }}
        transition={{ duration: 3, repeat: Infinity }}
        className="text-center"
      >
        <span className="text-4xl block mb-2">📡</span>
        <p className="text-[8px] font-mono text-gray-600">Animation</p>
      </motion.div>
    </div>
  );
}
