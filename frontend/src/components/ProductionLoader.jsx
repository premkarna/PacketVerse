import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * ProductionLoader — Optimized startup loading screen for PacketVerse
 *
 * Features:
 * - Animated packet flow visualization during load
 * - Loading progress with status messages
 * - Connection status indicator
 * - Fade-out transition when loading completes
 * - Fallback for offline/connection errors
 */
export default function ProductionLoader({ onLoaded, minLoadTime = 1200 }) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Initializing...');
  const [showLoader, setShowLoader] = useState(true);
  const [connectionError, setConnectionError] = useState(false);

  const phases = [
    { at: 15, text: 'Connecting to backend...' },
    { at: 30, text: 'Loading simulations...' },
    { at: 45, text: 'Preparing network lab...' },
    { at: 60, text: 'Warming up AI tutor...' },
    { at: 75, text: 'Optimizing performance...' },
    { at: 90, text: 'Almost ready...' },
    { at: 100, text: 'Ready!' },
  ];

  const checkBackend = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/health', { signal: AbortSignal.timeout(5000) });
      return res.ok;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    let startTime = Date.now();
    let progressInterval;

    // Animate progress smoothly
    progressInterval = setInterval(() => {
      if (!mounted) return;
      setProgress((prev) => {
        // Slow down as we approach 90%, wait for backend check
        const increment = prev < 30 ? 2 : prev < 60 ? 1.5 : prev < 80 ? 0.8 : 0.3;
        const next = Math.min(prev + increment, 92);
        return next;
      });
    }, 100);

    // Update status text based on progress
    const statusInterval = setInterval(() => {
      if (!mounted) return;
      setProgress((prev) => {
        const phase = [...phases].reverse().find((p) => prev >= p.at);
        if (phase) setStatus(phase.text);
        return prev;
      });
    }, 200);

    // Check backend and finalize
    const init = async () => {
      // Try backend connection
      const backendUp = await checkBackend();

      if (!mounted) return;

      if (!backendUp) {
        setConnectionError(true);
        setStatus('Backend unreachable — running in offline mode');
      } else {
        setStatus('Connected');
      }

      // Fill remaining progress
      setProgress(100);

      // Ensure minimum display time
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, minLoadTime - elapsed);

      setTimeout(() => {
        if (mounted) {
          setShowLoader(false);
          if (onLoaded) onLoaded();
        }
      }, remaining + 300); // +300ms for the fade-out animation
    };

    init();

    return () => {
      mounted = false;
      clearInterval(progressInterval);
      clearInterval(statusInterval);
    };
  }, [onLoaded, minLoadTime, checkBackend, phases]);

  return (
    <AnimatePresence mode="wait">
      {showLoader && (
        <motion.div
          key="production-loader"
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#060612]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
        >
          <div className="relative flex flex-col items-center max-w-md w-full px-6">
            {/* ─── Logo / Title ─────────────────────────────── */}
            <motion.div
              className="mb-8 text-center"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              <div className="text-5xl mb-3">🌐</div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                PacketVerse
              </h1>
              <p className="text-sm text-gray-600 font-mono mt-1">
                Network Visualizer &amp; Education Platform
              </p>
            </motion.div>

            {/* ─── Animated Packet Visualization ────────────── */}
            <div className="relative w-72 h-20 mb-8 overflow-hidden">
              {/* Track line */}
              <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />

              {/* Glow nodes */}
              <div className="absolute top-1/2 left-4 w-3 h-3 -translate-y-1/2 rounded-full bg-purple-500 shadow-[0_0_15px_rgba(139,92,246,0.5)]" />
              <div className="absolute top-1/2 right-4 w-3 h-3 -translate-y-1/2 rounded-full bg-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)]" />

              {/* Animated packets */}
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-sm bg-cyan-400"
                  animate={{
                    left: ['5%', '95%', '5%'],
                    opacity: [0, 1, 1, 0],
                    scale: [0.5, 1.2, 0.8, 0.5],
                  }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    delay: i * 0.7,
                    ease: 'easeInOut',
                  }}
                />
              ))}

              {/* Data stream dots */}
              {Array.from({ length: 8 }).map((_, i) => (
                <motion.div
                  key={`dot-${i}`}
                  className="absolute top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-cyan-500/40"
                  animate={{
                    left: ['0%', '100%'],
                    opacity: [0, 0.8, 0],
                  }}
                  transition={{
                    duration: 1.5 + Math.random(),
                    repeat: Infinity,
                    delay: i * 0.15,
                    ease: 'linear',
                  }}
                />
              ))}
            </div>

            {/* ─── Progress Bar ─────────────────────────────── */}
            <div className="w-full max-w-xs mb-4">
              <div className="h-1.5 bg-gray-900 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-500 via-cyan-400 to-purple-500 rounded-full"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </div>
            </div>

            {/* ─── Status Text ──────────────────────────────── */}
            <motion.p
              className="text-sm font-mono text-gray-500 mb-2"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              {status}
            </motion.p>

            {/* ─── Progress Percentage ──────────────────────── */}
            <p className="text-xs font-mono text-gray-700">
              {Math.round(progress)}%
            </p>

            {/* ─── Connection Error Warning ─────────────────── */}
            {connectionError && (
              <motion.div
                className="mt-6 px-4 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <p className="text-xs text-yellow-400/80 font-mono text-center">
                  ⚠ Backend server not detected. Some features may be unavailable.
                </p>
              </motion.div>
            )}

            {/* ─── Loading Version ──────────────────────────── */}
            <p className="absolute bottom-6 text-xs text-gray-800 font-mono">
              v1.0.0 · PacketVerse
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
