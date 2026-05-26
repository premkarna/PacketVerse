import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * TimeoutSimulation — Visualizes protocol timeout events with retry timeline.
 * Shows SYN timeout, DNS timeout, and other timed-out connection scenarios.
 */
export default function TimeoutSimulation({ data }) {
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  if (!data) return null;

  const { name, description, error_code, browser_display, retry_mechanism, educational_explanation, packet_flow } = data;
  const retryCount = data.retry_count || 3;
  const recoveryTime = data.recovery_time || 'Unknown';
  const severity = data.severity || 'error';

  const severityConfig = {
    error: { primary: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', icon: '❌' },
    warning: { primary: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', icon: '⚠️' },
    info: { primary: '#22d3ee', bg: 'rgba(34,211,238,0.1)', border: 'rgba(34,211,238,0.3)', icon: 'ℹ️' },
    critical: { primary: '#dc2626', bg: 'rgba(220,38,38,0.15)', border: 'rgba(220,38,38,0.4)', icon: '💀' },
  };

  const sev = severityConfig[severity] || severityConfig.error;

  // Build timeline based on retry count
  const maxRetries = Math.min(retryCount, 6);
  const timelineSteps = [
    { phase: 'initial', label: 'Initial SYN', icon: '📤', time: '0s', color: '#22d3ee' },
    ...Array.from({ length: maxRetries }, (_, i) => ({
      phase: 'retry',
      label: `Retry ${i + 1}`,
      icon: '🔄',
      time: `${Math.pow(2, i)}s`,
      color: '#f59e0b',
    })),
    { phase: 'timeout', label: 'Timeout', icon: '⏱️', time: `${Math.pow(2, maxRetries)}s`, color: '#ef4444' },
    { phase: 'failed', label: 'Failed', icon: '💀', time: '—', color: '#dc2626' },
  ];

  const totalSteps = timelineSteps.length;

  // Auto-advance
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1200);
    return () => clearInterval(timer);
  }, [isPlaying, totalSteps]);

  const currentStep = timelineSteps[activeStep];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-lg border flex-shrink-0"
          style={{ background: sev.bg, borderColor: sev.border }}>
          <span>{sev.icon}</span>
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-gray-200">{name}</h3>
          <p className="text-[10px] font-mono text-gray-500">{error_code}</p>
        </div>
      </div>

      {/* Timeline visualization */}
      <div className="relative p-5 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 overflow-hidden min-h-[200px]">
        {/* Connection line */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ opacity: 0.15 }}>
          <defs>
            <linearGradient id="timeline-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset={`${((activeStep + 1) / totalSteps) * 100}%`} stopColor={sev.primary} />
              <stop offset="100%" stopColor="#dc2626" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          <line x1="30" y1="120" x2="calc(100% - 30)" y2="120" stroke="url(#timeline-grad)" strokeWidth="2" strokeDasharray="6 3" />
        </svg>

        {/* Timeline nodes */}
        <div className="relative flex items-center justify-between px-2" style={{ paddingTop: '40px' }}>
          {timelineSteps.map((step, i) => {
            const isActive = i === activeStep;
            const isDone = i < activeStep;
            const nodeColor = isActive ? step.color : isDone ? step.color : '#1a1a4e';

            return (
              <motion.button
                key={i}
                onClick={() => { setActiveStep(i); setIsPlaying(false); }}
                className="flex flex-col items-center gap-1 cursor-pointer"
                animate={isActive ? { y: [0, -5, 0] } : {}}
                transition={{ duration: 0.5, repeat: isActive ? Infinity : 0, repeatDelay: 0.5 }}
              >
                {/* Node circle */}
                <motion.div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-sm border-2"
                  style={{
                    background: isActive || isDone ? `${nodeColor}22` : 'rgba(10,10,26,0.8)',
                    borderColor: nodeColor,
                    boxShadow: isActive ? `0 0 15px ${nodeColor}44` : 'none',
                  }}
                  animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <motion.span
                    animate={isActive ? { rotate: [0, 360] } : {}}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="text-sm"
                  >
                    {step.icon}
                  </motion.span>
                </motion.div>
                {/* Label */}
                <span className={`text-[8px] font-mono text-center ${
                  isActive ? 'text-gray-300' : isDone ? 'text-gray-500' : 'text-gray-700'
                }`}>
                  {step.label}
                </span>
                <span className={`text-[7px] font-mono ${
                  isActive ? 'text-cyan-400' : 'text-gray-700'
                }`}>
                  {step.time}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Current state indicator */}
        <AnimatePresence mode="wait">
          {currentStep && (
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute bottom-4 left-4 right-4 text-center"
            >
              <span className="text-[10px] font-mono" style={{ color: currentStep.color }}>
                {currentStep.phase === 'initial' && '⏳ Waiting for SYN-ACK...'}
                {currentStep.phase === 'retry' && `🔄 Retransmitting SYN (attempt ${activeStep}/${maxRetries})...`}
                {currentStep.phase === 'timeout' && '⏱️ Connection timed out after all retries'}
                {currentStep.phase === 'failed' && '💀 Connection Failed — ETIMEDOUT'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={() => { setActiveStep(0); setIsPlaying(true); }}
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

      {/* Info cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: 'Retries', value: retryCount, icon: '🔄', color: 'text-amber-400' },
          { label: 'Recovery', value: recoveryTime, icon: '⏱️', color: 'text-cyan-400' },
          { label: 'Protocol', value: (data.protocol || 'TCP').toUpperCase(), icon: '📄', color: 'text-indigo-400' },
          { label: 'OSI Layer', value: `L${data.osi_layer || 4}`, icon: '📚', color: 'text-purple-400' },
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
            <span className="text-[8px] text-gray-600 block mt-0.5">{stat.label}</span>
          </motion.div>
        ))}
      </div>

      {/* Browser display */}
      <div className="p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-xs">🌐</span>
          <span className="text-[10px] font-semibold text-gray-500">Browser Behavior</span>
        </div>
        <p className="text-[10px] font-mono text-amber-400/80">{browser_display}</p>
      </div>

      {/* Details collapsible */}
      <details className="group">
        <summary className="flex items-center gap-2 cursor-pointer text-xs text-gray-500 hover:text-gray-300 transition-colors">
          <span className="text-[10px] group-open:rotate-90 transition-transform">▶</span>
          Technical Details
        </summary>
        <div className="mt-2 space-y-3 pl-4">
          <div className="p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
            <h5 className="text-[10px] font-semibold text-gray-500 mb-1">📦 Packet Flow</h5>
            <p className="text-[10px] font-mono text-gray-600">{packet_flow}</p>
          </div>

          <div className="flex gap-2 p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
            <span className="text-sm flex-shrink-0">💡</span>
            <div>
              <h5 className="text-[10px] font-semibold text-gray-500 mb-1">Why This Happens</h5>
              <p className="text-[10px] text-gray-600 leading-relaxed">{educational_explanation}</p>
            </div>
          </div>

          <div className="flex gap-2 p-2.5 rounded-lg bg-[#060612] border border-gray-800/50">
            <span className="text-sm flex-shrink-0">🔄</span>
            <div>
              <h5 className="text-[10px] font-semibold text-gray-500 mb-1">Retry Mechanism</h5>
              <p className="text-[10px] text-gray-600">{retry_mechanism}</p>
            </div>
          </div>
        </div>
      </details>
    </div>
  );
}
