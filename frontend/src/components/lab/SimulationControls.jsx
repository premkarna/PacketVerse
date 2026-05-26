import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * SimulationControls — Controls for packet simulation with play/pause,
 * step-through, speed control, and real-time event log.
 */
export default function SimulationControls({ isRunning, onToggle, events = [], onClearEvents }) {
  const [speed, setSpeed] = useState(1);
  const [showLog, setShowLog] = useState(false);

  const speedOptions = [0.5, 1, 2, 5];

  return (
    <div className="mb-6 space-y-2">
      {/* Main Controls */}
      <div className="flex items-center gap-2 p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        {/* Play/Pause */}
        <button onClick={onToggle}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            isRunning
              ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
              : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
          }`}>
          <span>{isRunning ? '⏸' : '▶'}</span>
          {isRunning ? 'Pause' : 'Run'}
        </button>

        {/* Step */}
        <button disabled={isRunning}
          className={`px-3 py-2 rounded-lg text-xs font-mono transition-all ${
            isRunning ? 'text-gray-700 cursor-not-allowed' : 'text-gray-400 hover:bg-gray-800/30'
          }`}>
          ⏭ Step
        </button>

        {/* Reset */}
        <button onClick={() => { if (isRunning) onToggle?.(); onClearEvents?.(); }}
          className="px-3 py-2 rounded-lg text-xs text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 font-mono transition-all">
          🔄 Reset
        </button>

        <div className="w-px h-6 bg-[#1a1a4e]/40 mx-2" />

        {/* Speed Control */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-gray-600 font-mono mr-1">Speed:</span>
          {speedOptions.map((s) => (
            <button key={s} onClick={() => setSpeed(s)}
              className={`px-2 py-1 rounded text-[10px] font-mono transition-all ${
                speed === s ? 'bg-indigo-600/20 text-indigo-300' : 'text-gray-600 hover:text-gray-400'
              }`}>
              {s}x
            </button>
          ))}
        </div>

        <div className="flex-1" />

        {/* Status */}
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-green-400 animate-pulse' : 'bg-gray-600'}`} />
          <span className="text-[10px] text-gray-600 font-mono">
            {isRunning ? 'Simulation Running' : 'Paused'}
          </span>
        </div>

        {/* Event Log Toggle */}
        <button onClick={() => setShowLog(!showLog)}
          className="px-3 py-2 rounded-lg text-xs text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 font-mono transition-all">
          📋 Log {events.length > 0 && `(${events.length})`}
        </button>
      </div>

      {/* Event Log */}
      <AnimatePresence>
        {showLog && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}
            className="overflow-hidden rounded-xl border border-[#1a1a4e]/60 bg-[#0a0a1a]">
            <div className="flex items-center justify-between p-3 border-b border-[#1a1a4e]/40">
              <h4 className="text-xs text-gray-400 font-mono">Event Log</h4>
              <button onClick={onClearEvents}
                className="text-[10px] text-gray-600 hover:text-gray-400 font-mono transition-all">
                Clear All
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto p-3 space-y-1">
              {events.length === 0 ? (
                <p className="text-[10px] text-gray-700 font-mono text-center py-4">
                  No events yet. Run a simulation to see events.
                </p>
              ) : (
                [...events].reverse().map((event, i) => (
                  <div key={i} className="flex items-start gap-2 text-[10px] font-mono">
                    <span className="text-gray-600 w-16 shrink-0">
                      T+{((i + 1) * 0.5).toFixed(1)}s
                    </span>
                    <span className={`${
                      event.type?.includes('error') || event.type?.includes('drop')
                        ? 'text-red-400'
                        : event.type?.includes('success') || event.type?.includes('received')
                        ? 'text-green-400'
                        : 'text-gray-400'
                    }`}>
                      {event.message || event.type}
                    </span>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
