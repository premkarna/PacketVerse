import { motion } from 'framer-motion';

/**
 * Loader — Animated loading indicator with packet flow visualization.
 * Shows a network packet animation while DNS resolution is in progress.
 */
export default function Loader({ message = 'Tracing DNS resolution...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      {/* Packet flow animation */}
      <div className="relative w-64 h-16 mb-8">
        {/* Track line */}
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500/20 via-cyan-400/40 to-indigo-500/20 rounded-full" />

        {/* Packet dots */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="packet-dot"
            style={{
              top: 'calc(50% - 3px)',
              left: '10px',
            }}
            animate={{
              left: ['10px', 'calc(100% - 16px)', '10px'],
              opacity: [0, 1, 1, 0],
              scale: [0.8, 1.2, 1, 0.8],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              delay: i * 0.6,
              ease: 'easeInOut',
            }}
          />
        ))}

        {/* Glowing nodes */}
        <div className="absolute top-1/2 left-0 w-3 h-3 -translate-y-1/2 -translate-x-1/2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.6)]" />
        <div className="absolute top-1/2 right-0 w-3 h-3 -translate-y-1/2 translate-x-1/2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.6)]" />
      </div>

      {/* Spinning ring */}
      <div className="relative w-12 h-12 mb-6">
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-indigo-500 border-r-cyan-400"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-1 rounded-full border-2 border-transparent border-b-purple-500 border-l-cyan-400"
          animate={{ rotate: -360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      {/* Message */}
      <motion.p
        className="text-sm font-mono text-cyan-400/80"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {message}
      </motion.p>

      {/* Animated dots */}
      <div className="flex gap-1 mt-2">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-indigo-400"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
      </div>
    </div>
  );
}
