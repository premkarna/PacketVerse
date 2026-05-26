import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from '../branding/Logo';
import { PageSkeleton, CardSkeleton, ParticleBackground } from '../../utils/animationEngine';

/**
 * LoadingExperience — Beautiful loading states for the platform.
 * Includes startup splash, route loading, and skeleton loaders.
 */

// ─── Startup Splash Screen ──────────────────────────────────────────────

export function StartupSplash({ onComplete }) {
  const [phase, setPhase] = useState('loading');

  useEffect(() => {
    // Animated startup sequence
    const t1 = setTimeout(() => setPhase('init'), 400);
    const t2 = setTimeout(() => setPhase('ready'), 1500);
    const t3 = setTimeout(() => {
      setPhase('complete');
      if (onComplete) setTimeout(onComplete, 500);
    }, 2200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 z-[900] flex flex-col items-center justify-center bg-[#060612]"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
    >
      <ParticleBackground count={20} />

      <div className="relative z-10 flex flex-col items-center">
        {/* Animated logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{
            scale: phase === 'complete' ? 1.1 : 1,
            opacity: 1,
          }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          <Logo size="xl" animated showTagline />
        </motion.div>

        {/* Loading indicator */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="relative w-32 h-1">
            <div className="absolute inset-0 rounded-full bg-gray-800" />
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
              initial={{ width: '0%' }}
              animate={{
                width: phase === 'loading' ? '30%' : phase === 'init' ? '60%' : phase === 'ready' ? '90%' : '100%',
              }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
            />
          </div>

          <motion.p
            className="text-[11px] font-mono text-gray-600"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {phase === 'loading' && 'Initializing network engines...'}
            {phase === 'init' && 'Loading protocol visualizers...'}
            {phase === 'ready' && 'Preparing your experience...'}
            {phase === 'complete' && 'Welcome to PacketVerse'}
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Route Loading Fallback ─────────────────────────────────────────────

export function RouteLoadingFallback({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] px-4">
      {/* Packet flow animation */}
      <div className="relative w-48 h-12 mb-8">
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500/20 via-cyan-400/40 to-indigo-500/20 rounded-full" />
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute top-1/2 w-2 h-2 -translate-y-1/2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]"
            animate={{
              left: ['5%', '95%', '5%'],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              delay: i * 0.6,
              ease: 'easeInOut',
            }}
          />
        ))}
        <div className="absolute top-1/2 left-0 w-2.5 h-2.5 -translate-y-1/2 -translate-x-1/2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.6)]" />
        <div className="absolute top-1/2 right-0 w-2.5 h-2.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.6)]" />
      </div>

      {/* Spinning ring */}
      <div className="relative w-10 h-10 mb-4">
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
        className="text-sm font-mono text-cyan-400/70"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {message}
      </motion.p>

      {/* Animated dots */}
      <div className="flex gap-1 mt-3">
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

// ─── Card Loading Grid ──────────────────────────────────────────────────

export function LoadingGrid({ count = 6, columns = 3 }) {
  return (
    <div
      className="grid gap-4"
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

export { PageSkeleton, CardSkeleton };
