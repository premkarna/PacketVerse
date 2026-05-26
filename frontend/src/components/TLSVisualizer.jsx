import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTLSPhaseColor } from '../utils/colors';

/**
 * TLSVisualizer — Animated TLS handshake visualization with 6-step interactive flow.
 * Displays ClientHello → ServerHello + Certificate → Certificate Verification →
 * Key Exchange → Finished (Client) → Finished (Server) with educational explanations.
 */
export default function TLSVisualizer({ data }) {
  const [activeStep, setActiveStep] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [showDetail, setShowDetail] = useState(false);
  const intervalRef = useRef(null);

  const steps = data?.handshake?.handshake_steps || [];
  const totalSteps = data?.handshake?.total_steps || 0;
  const handshakeSummary = data?.handshake?.summary || '';
  const roundTrips = data?.handshake?.round_trips || '';

  // Auto-play through steps
  useEffect(() => {
    if (autoPlay && steps.length > 0) {
      intervalRef.current = setInterval(() => {
        setActiveStep((prev) => {
          if (prev >= steps.length - 1) {
            setAutoPlay(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2500);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoPlay, steps.length]);

  const handleStepClick = (index) => {
    setActiveStep(index);
    setAutoPlay(false);
    setShowDetail(true);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const handleReset = () => {
    setActiveStep(0);
    setAutoPlay(true);
    setShowDetail(false);
  };

  if (!steps.length) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center">
          <span className="text-2xl">🔒</span>
        </div>
        <p className="text-sm text-gray-500">No TLS handshake data available.</p>
      </div>
    );
  }

  const currentStep = steps[activeStep];
  const phaseColor = getTLSPhaseColor(currentStep?.phase || '');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-1">
          TLS <span className="heading-gradient">Handshake</span>
        </h2>
        <p className="text-xs text-gray-500 font-mono">{roundTrips}</p>
      </div>

      {/* Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
      >
        <div className="flex items-start gap-3">
          <span className="text-lg flex-shrink-0">🔒</span>
          <p className="text-xs text-gray-400 leading-relaxed">{handshakeSummary}</p>
        </div>
      </motion.div>

      {/* Steps Progress Bar */}
      <div className="flex items-center gap-1 p-2 rounded-xl bg-[#0a0a1a]/80 border border-[#1a1a4e]/40">
        {steps.map((step, i) => {
          const isActive = i === activeStep;
          const isCompleted = i < activeStep;
          const color = getTLSPhaseColor(step.phase || '');

          return (
            <button
              key={i}
              onClick={() => handleStepClick(i)}
              className={`relative flex-1 py-2 px-1 rounded-lg text-center transition-all duration-300 ${
                isActive
                  ? 'bg-indigo-600/20 scale-105'
                  : isCompleted
                    ? 'bg-green-500/5'
                    : 'bg-transparent hover:bg-gray-800/20'
              }`}
            >
              {/* Progress line */}
              {i > 0 && (
                <div
                  className={`absolute top-1/2 -left-1/2 right-1/2 h-0.5 ${
                    isCompleted ? 'bg-green-500/50' : 'bg-gray-800'
                  }`}
                  style={{ transform: 'translateY(-50%)' }}
                />
              )}
              <div
                className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs border-2 transition-all duration-300 ${
                  isActive
                    ? 'border-indigo-400 bg-indigo-500/20 shadow-lg shadow-indigo-500/20'
                    : isCompleted
                      ? 'border-green-500/50 bg-green-500/20'
                      : 'border-gray-700 bg-gray-800/50'
                }`}
              >
                {isCompleted ? (
                  <span className="text-green-400 text-xs">✓</span>
                ) : (
                  <span className={isActive ? 'text-indigo-300' : 'text-gray-600'}>
                    {step.step}
                  </span>
                )}
              </div>
              <span
                className={`block text-[9px] mt-1 font-mono leading-tight ${
                  isActive ? 'text-indigo-400' : isCompleted ? 'text-green-500/70' : 'text-gray-700'
                }`}
              >
                {step.phase}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Step Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeStep}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ type: 'spring', stiffness: 200, damping: 25 }}
          className="relative overflow-hidden rounded-xl border"
          style={{ borderColor: phaseColor.border, background: `linear-gradient(135deg, ${phaseColor.bg}, rgba(6,6,18,0.9))` }}
        >
          {/* Top accent bar */}
          <div
            className="absolute top-0 left-0 right-0 h-1"
            style={{ background: `linear-gradient(90deg, ${phaseColor.primary}, transparent)` }}
          />

          <div className="p-5">
            {/* Step header */}
            <div className="flex items-center gap-3 mb-4">
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-12 h-12 rounded-xl flex items-center justify-center text-xl border"
                style={{ background: phaseColor.bg, borderColor: phaseColor.border }}
              >
                {currentStep.icon}
              </motion.div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-bold text-white">{currentStep.name}</h3>
                  <span
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-bold"
                    style={{ background: phaseColor.bg, color: phaseColor.primary, border: `1px solid ${phaseColor.border}` }}
                  >
                    Step {currentStep.step}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-gray-500">{currentStep.direction}</span>
              </div>
              <motion.div
                animate={{ x: currentStep.direction?.includes('→') ? [0, 4, 0] : [0, -4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-lg"
              >
                {currentStep.direction?.includes('→') ? '➡️' : '⬅️'}
              </motion.div>
            </div>

            {/* Description */}
            <p className="text-xs text-gray-400 leading-relaxed mb-4">
              {currentStep.description}
            </p>

            {/* Detail (collapsible) */}
            <div className="space-y-2">
              <button
                onClick={() => setShowDetail(!showDetail)}
                className="flex items-center gap-2 text-[11px] text-gray-500 hover:text-gray-300 transition-colors"
              >
                <span className={`transition-transform ${showDetail ? 'rotate-90' : ''}`}>▶</span>
                {showDetail ? 'Hide Details' : 'Show Details'}
              </button>

              <AnimatePresence>
                {showDetail && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-3 rounded-lg bg-[#060612] border border-gray-800/50 space-y-2">
                      {currentStep.detail && (
                        <div>
                          <span className="text-[10px] font-mono text-gray-600 block mb-1">DETAIL</span>
                          <p className="text-[11px] text-gray-400 leading-relaxed">{currentStep.detail}</p>
                        </div>
                      )}

                      {/* Key Material / Protocol Info */}
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {currentStep.key_material && (
                          <div className="p-2 rounded bg-gray-900/50 border border-gray-800/50">
                            <span className="text-[10px] font-mono text-cyan-500">Key Material</span>
                            <p className="text-[10px] text-gray-500 mt-0.5">{currentStep.key_material}</p>
                          </div>
                        )}
                        {currentStep.protocol_version && (
                          <div className="p-2 rounded bg-gray-900/50 border border-gray-800/50">
                            <span className="text-[10px] font-mono text-amber-500">Protocol</span>
                            <p className="text-[10px] text-gray-500 mt-0.5">{currentStep.protocol_version}</p>
                          </div>
                        )}
                        {currentStep.packet_size_bytes > 0 && (
                          <div className="p-2 rounded bg-gray-900/50 border border-gray-800/50">
                            <span className="text-[10px] font-mono text-purple-500">Packet Size</span>
                            <p className="text-[10px] text-gray-500 mt-0.5">{currentStep.packet_size_bytes} bytes</p>
                          </div>
                        )}
                      </div>

                      {/* Educational Note */}
                      {currentStep.educational_note && (
                        <div className="flex gap-2 p-2 rounded bg-indigo-500/5 border border-indigo-500/20 mt-2">
                          <span className="text-sm flex-shrink-0">💡</span>
                          <p className="text-[10px] text-gray-500 leading-relaxed">{currentStep.educational_note}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <button
          onClick={handleReset}
          className="px-4 py-2 rounded-lg text-xs font-medium bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600/30 transition-all"
        >
          🔄 Restart Animation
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
        <span className="text-[10px] font-mono text-gray-700">
          Step {activeStep + 1} / {totalSteps}
        </span>
      </div>
    </div>
  );
}
