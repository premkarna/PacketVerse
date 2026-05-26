import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSecurePacketStateColor } from '../utils/colors';

/**
 * SecurePacketAnimation — Animated visualization showing how data is encrypted
 * into TLS records and transmitted securely. Shows plaintext → encapsulated →
 * encrypted → authenticated → transmitted → secure tunnel flow.
 */
export default function SecurePacketAnimation({ data }) {
  const [activeStep, setActiveStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [showFlow, setShowFlow] = useState(false);
  const intervalRef = useRef(null);

  const encryptionProcess = data?.encryption_process || [];
  const httpsFlow = data?.https_protocol_flow || [];
  const domain = data?.domain || '';

  // Auto-play
  useEffect(() => {
    if (autoPlay && encryptionProcess.length > 0) {
      intervalRef.current = setInterval(() => {
        setActiveStep((prev) => {
          if (prev >= encryptionProcess.length - 1) {
            setAutoPlay(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2200);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoPlay, encryptionProcess.length]);

  const handleStepClick = (index) => {
    setActiveStep(index);
    setAutoPlay(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const handleReset = () => {
    setActiveStep(0);
    setAutoPlay(true);
  };

  if (!encryptionProcess.length) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center">
          <span className="text-2xl">🔐</span>
        </div>
        <p className="text-sm text-gray-500">No secure packet data available.</p>
      </div>
    );
  }

  const currentStep = encryptionProcess[activeStep];
  const stateColor = getSecurePacketStateColor(currentStep?.state || '');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-1">
          Secure Packet <span className="heading-gradient">Transfer</span>
        </h2>
        {domain && (
          <p className="text-xs text-gray-500 font-mono">Encrypted data flow for {domain}</p>
        )}
      </div>

      {/* Secure Tunnel visual */}
      <div className="relative overflow-hidden rounded-xl border border-[#1a1a4e]/60 p-4" style={{ background: 'linear-gradient(135deg, rgba(15,15,46,0.8), rgba(6,6,18,0.9))' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">🖥️</span>
            <span className="text-[10px] font-mono text-gray-500">Client</span>
          </div>
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-lg"
          >
            🔒
          </motion.div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono text-gray-500">Server</span>
            <span className="text-lg">🖥️</span>
          </div>
        </div>

        {/* Tunnel visualization */}
        <div className="relative h-16 mb-4">
          {/* Tunnel background */}
          <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-indigo-500/10 via-purple-500/15 to-indigo-500/10 border border-indigo-500/20" />

          {/* Animated packets through tunnel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep}
              initial={{ x: -100, opacity: 0 }}
              animate={{
                x: [0, 100],
                opacity: [1, 1, 0],
              }}
              transition={{
                duration: 2.5,
                ease: 'easeInOut',
                repeat: autoPlay ? Infinity : 0,
                repeatDelay: 1,
              }}
              className="absolute top-1/2 -translate-y-1/2 left-0"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-lg border-2 shadow-lg"
                style={{
                  background: stateColor.bg,
                  borderColor: stateColor.border,
                  boxShadow: `0 0 15px ${stateColor.border}`,
                }}
              >
                {currentStep?.icon || '📦'}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* State labels */}
          <div className="absolute -bottom-4 left-0 right-0 flex justify-between">
            <span className="text-[8px] font-mono text-gray-700">← Plaintext</span>
            <span className="text-[8px] font-mono text-indigo-400">🔐 Tunnel</span>
            <span className="text-[8px] font-mono text-gray-700">Plaintext →</span>
          </div>
        </div>
      </div>

      {/* Encryption Process Steps */}
      <div className="space-y-2">
        <span className="text-[10px] font-mono text-cyan-500 block">ENCRYPTION PROCESS</span>
        {encryptionProcess.map((step, i) => {
          const isActive = i === activeStep;
          const isCompleted = i < activeStep;
          const color = getSecurePacketStateColor(step.state || '');

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => handleStepClick(i)}
              className={`relative overflow-hidden rounded-xl border p-3 cursor-pointer transition-all ${
                isActive
                  ? 'shadow-lg scale-[1.01]'
                  : 'hover:border-gray-600/50'
              }`}
              style={{
                background: isActive
                  ? `linear-gradient(135deg, ${color.bg}, rgba(6,6,18,0.8))`
                  : 'rgba(15,15,46,0.4)',
                borderColor: isActive ? color.border : '#1a1a4e/60',
                boxShadow: isActive ? `0 0 20px ${color.border}` : 'none',
              }}
            >
              {/* Progress indicator */}
              {isCompleted && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center">
                  <span className="text-green-400 text-[9px]">✓</span>
                </div>
              )}

              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-base border flex-shrink-0"
                  style={{
                    background: isActive || isCompleted ? color.bg : 'rgba(15,15,46,0.5)',
                    borderColor: isActive || isCompleted ? color.border : '#1a1a4e/60',
                  }}
                >
                  {step.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-semibold ${isActive ? 'text-gray-200' : 'text-gray-500'}`}>
                      Step {step.step}: {step.name}
                    </span>
                    {step.state && (
                      <span
                        className="px-2 py-0.5 rounded text-[8px] font-mono font-bold"
                        style={{
                          background: color.bg,
                          color: color.primary,
                          border: `1px solid ${color.border}`,
                        }}
                      >
                        {step.state}
                      </span>
                    )}
                  </div>
                  <p className={`text-[10px] mt-1 ${isActive ? 'text-gray-400' : 'text-gray-600'}`}>
                    {step.description}
                  </p>
                  {step.example && (
                    <p className={`text-[9px] font-mono mt-1 ${isActive ? 'text-cyan-400' : 'text-gray-700'}`}>
                      {step.example.length > 60 ? step.example.substring(0, 60) + '...' : step.example}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={handleReset}
          className="px-4 py-2 rounded-lg text-xs font-medium bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600/30 transition-all"
        >
          🔄 Restart
        </button>
        <button
          onClick={() => setAutoPlay(!autoPlay)}
          className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all ${
            autoPlay
              ? 'bg-green-600/20 text-green-400 border-green-500/30 hover:bg-green-600/30'
              : 'bg-amber-600/20 text-amber-400 border-amber-500/30 hover:bg-amber-600/30'
          }`}
        >
          {autoPlay ? '⏸ Pause' : '▶ Play'}
        </button>
      </div>

      {/* HTTPS Protocol Flow */}
      <button
        onClick={() => setShowFlow(!showFlow)}
        className="w-full p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 hover:border-indigo-500/30 transition-all text-center"
      >
        <div className="flex items-center justify-center gap-2">
          <span className="text-sm">🌐</span>
          <span className="text-xs font-medium text-gray-400">
            {showFlow ? 'Hide' : 'Show'} HTTPS Protocol Flow
          </span>
          <span className={`text-gray-600 transition-transform ${showFlow ? 'rotate-180' : ''}`}>▼</span>
        </div>
      </button>

      <AnimatePresence>
        {showFlow && httpsFlow.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="relative">
              {/* Vertical timeline */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500/40 via-purple-500/40 to-cyan-500/40" />

              <div className="space-y-3 pl-8">
                {httpsFlow.map((flowStep, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="relative"
                  >
                    {/* Timeline dot */}
                    <div className="absolute -left-6 top-3 w-3 h-3 rounded-full border-2 bg-[#0a0a1a]"
                      style={{
                        borderColor: ['#6366f1', '#22d3ee', '#22c55e', '#8b5cf6', '#f59e0b', '#ec4899', '#a855f7', '#22c55e'][i % 8],
                      }}
                    />
                    <div className="p-3 rounded-lg bg-[#0f0f2e]/50 border border-[#1a1a4e]/60">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{flowStep.icon}</span>
                        <span className="text-[11px] font-semibold text-gray-200">Step {flowStep.step}: {flowStep.name}</span>
                      </div>
                      <p className="text-[10px] text-gray-500 mt-1">{flowStep.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
