import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getTCPHandshake, getTCPTermination, getTCPSegmentStructure, getSegmentSequence
} from '../../services/transportApi';

/**
 * TCPVisualizer — Visualizes TCP fundamentals: segment structure, 3-way handshake,
 * connection termination, and sequence number tracking.
 */
export default function TCPVisualizer({ showHandshake, showTermination }) {
  const [handshake, setHandshake] = useState(null);
  const [termination, setTermination] = useState(null);
  const [segmentStructure, setSegmentStructure] = useState(null);
  const [segmentSeq, setSegmentSeq] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [viewMode, setViewMode] = useState(showHandshake ? 'handshake' : showTermination ? 'termination' : 'segment');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      getTCPHandshake(),
      getTCPTermination(),
      getTCPSegmentStructure(),
      getSegmentSequence(),
    ]).then(([h, t, s, seq]) => {
      if (mounted) {
        setHandshake(h);
        setTermination(t);
        setSegmentStructure(s);
        setSegmentSeq(seq);
      }
    }).catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  // Auto-advance steps
  useEffect(() => {
    if (!isPlaying) return;
    const data = viewMode === 'handshake' ? handshake : termination;
    if (!data || !data.steps) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev < data.steps.length - 1 ? prev + 1 : prev));
    }, 2500);
    return () => clearInterval(timer);
  }, [isPlaying, viewMode, handshake, termination]);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600 font-mono text-xs">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block text-xl mb-2">🔄</motion.div>
        <p>Loading TCP data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* View Mode Selector */}
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
        {[
          { id: 'segment', label: 'Segment Structure', icon: '📋' },
          { id: 'handshake', label: '3-Way Handshake', icon: '🤝' },
          { id: 'termination', label: 'Connection Teardown', icon: '👋' },
          { id: 'sequence', label: 'Segment Sequence', icon: '📦' },
        ].map((mode) => (
          <button key={mode.id} onClick={() => { setViewMode(mode.id); setActiveStep(0); setIsPlaying(true); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-mono transition-all ${
              viewMode === mode.id
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                : 'text-gray-600 hover:text-gray-400'
            }`}>
            <span>{mode.icon}</span>{mode.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {viewMode === 'segment' && segmentStructure && (
          <motion.div key="segment" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <SegmentStructureView data={segmentStructure} />
          </motion.div>
        )}

        {viewMode === 'handshake' && handshake && (
          <motion.div key="handshake" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <HandshakeView
              data={handshake}
              activeStep={activeStep}
              setActiveStep={setActiveStep}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              totalSteps={handshake.steps.length}
            />
          </motion.div>
        )}

        {viewMode === 'termination' && termination && (
          <motion.div key="termination" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <HandshakeView
              data={termination}
              activeStep={activeStep}
              setActiveStep={setActiveStep}
              isPlaying={isPlaying}
              setIsPlaying={setIsPlaying}
              totalSteps={termination.steps.length}
            />
          </motion.div>
        )}

        {viewMode === 'sequence' && segmentSeq && (
          <motion.div key="sequence" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <SegmentSequenceView data={segmentSeq} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Sub-components ─── */

function SegmentStructureView({ data }) {
  if (!data || !data.fields) return null;

  const totalBits = data.fields.reduce((s, f) => s + f.size_bits, 0);

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-3">📋 TCP Segment Header Structure</h3>

      {/* Visual header layout */}
      <div className="flex flex-wrap gap-0.5 mb-4" style={{ minHeight: '60px' }}>
        {data.fields.map((field, i) => {
          const widthPct = (field.size_bits / totalBits) * 100;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="relative group"
              style={{ width: `${Math.max(widthPct, 6)}%` }}
            >
              <div
                className="h-full min-h-[50px] rounded border flex flex-col items-center justify-center px-0.5 cursor-help transition-all hover:brightness-125"
                style={{ background: `${field.color}18`, borderColor: `${field.color}44` }}
              >
                <span className="text-[6px] font-mono font-bold leading-tight text-center" style={{ color: field.color }}>
                  {field.name}
                </span>
                <span className="text-[5px] font-mono text-gray-600 mt-0.5">{field.size_bits}b</span>
              </div>

              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 rounded-lg bg-[#1a1a4e] border border-[#2a2a6e] shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                <p className="text-[9px] font-semibold text-gray-200 mb-1" style={{ color: field.color }}>{field.name} ({field.size_bits} bits)</p>
                <p className="text-[8px] text-gray-400 mb-1">{field.description}</p>
                <p className="text-[7px] text-cyan-400/70">{field.value}</p>
                {field.educational_note && (
                  <p className="text-[7px] text-gray-500 mt-1 italic">{field.educational_note}</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
        {[
          { label: 'Header Size', value: `${data.fields.length} fields`, color: 'text-indigo-400' },
          { label: 'Total Header', value: `${totalBits / 8} bytes`, color: 'text-cyan-400' },
          { label: 'Payload', value: `${data.payload_size} bytes`, color: 'text-green-400' },
          { label: 'Total Segment', value: `${data.total_size_bytes} bytes`, color: 'text-purple-400' },
        ].map((stat, i) => (
          <div key={i} className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
            <span className={`text-xs font-bold font-mono ${stat.color}`}>{stat.value}</span>
            <span className="text-[8px] text-gray-600 block mt-0.5">{stat.label}</span>
          </div>
        ))}
      </div>

      {/* Educational note */}
      <div className="mt-4 p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
        <p className="text-[9px] text-gray-500 leading-relaxed">
          <span className="text-cyan-400 font-semibold">💡 TCP Header:</span> The TCP header is
          typically 20 bytes (without options) and can extend to 60 bytes with options like
          Window Scaling, Timestamps, and SACK (Selective Acknowledgment). Each field plays a
          critical role in ensuring reliable, ordered delivery.
        </p>
      </div>
    </div>
  );
}

function HandshakeView({ data, activeStep, setActiveStep, isPlaying, setIsPlaying, totalSteps }) {
  if (!data || !data.steps) return null;

  const currentStep = data.steps[activeStep];

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
        <p className="text-[10px] font-mono text-gray-500">{data.summary}</p>
      </div>

      {/* Step visualization */}
      <div className="relative p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 min-h-[320px]">
        {/* Direction arrows */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <svg className="w-full h-full" style={{ opacity: 0.1 }}>
            <defs>
              <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="5" refY="2" orient="auto">
                <polygon points="0 0, 6 2, 0 4" fill="#22d3ee" />
              </marker>
            </defs>
            {/* Client to Server arrow */}
            <line x1="25%" y1="45%" x2="75%" y2="45%" stroke="#22d3ee" strokeWidth="1.5" strokeDasharray="6 3" markerEnd="url(#arrowhead)" />
            {/* Server to Client arrow */}
            <line x1="75%" y1="55%" x2="25%" y2="55%" stroke="#22c55e" strokeWidth="1.5" strokeDasharray="6 3" markerEnd="url(#arrowhead)" />
          </svg>
        </div>

        {/* Client */}
        <div className="absolute left-[8%] top-1/2 -translate-y-1/2 flex flex-col items-center">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-600/30 to-indigo-800/30 border border-indigo-500/40 flex items-center justify-center shadow-lg shadow-indigo-500/10">
            <span className="text-2xl">💻</span>
          </div>
          <span className="text-[9px] text-gray-500 mt-1.5 font-mono">Client</span>
          <span className="text-[7px] text-gray-700 font-mono">192.168.1.1</span>
        </div>

        {/* Server */}
        <div className="absolute right-[8%] top-1/2 -translate-y-1/2 flex flex-col items-center">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-600/30 to-emerald-800/30 border border-green-500/40 flex items-center justify-center shadow-lg shadow-green-500/10">
            <span className="text-2xl">🖥️</span>
          </div>
          <span className="text-[9px] text-gray-500 mt-1.5 font-mono">Server</span>
          <span className="text-[7px] text-gray-700 font-mono">142.250.80.46</span>
        </div>

        {/* Step indicator */}
        <AnimatePresence mode="wait">
          {currentStep && (
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              <motion.div
                className="px-4 py-3 rounded-xl border backdrop-blur-sm text-center"
                style={{
                  background: `${currentStep.color}12`,
                  borderColor: `${currentStep.color}44`,
                  boxShadow: `0 0 30px ${currentStep.color}22`,
                }}
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <div className="text-2xl mb-1">{currentStep.icon}</div>
                <div className="text-xs font-bold font-mono" style={{ color: currentStep.color }}>
                  {currentStep.flag}
                </div>
                <div className="text-[8px] text-gray-400 font-mono mt-0.5">
                  Step {currentStep.step} of {totalSteps}
                </div>
                <div className="text-[7px] text-gray-600 mt-1">
                  Seq: {currentStep.seq_number}
                  {currentStep.ack_number > 0 && ` | ACK: ${currentStep.ack_number}`}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step indicators */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
          {data.steps.map((_, i) => (
            <button key={i} onClick={() => { setActiveStep(i); setIsPlaying(false); }}
              className={`w-2 h-2 rounded-full transition-all ${
                i === activeStep
                  ? 'w-4 bg-indigo-400'
                  : i < activeStep
                    ? 'bg-indigo-600/50'
                    : 'bg-gray-800'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3">
        <button onClick={() => { setActiveStep(0); setIsPlaying(true); }}
          className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-[#0a0a1a] border border-[#1a1a4e]/60 text-gray-400 hover:border-indigo-500/40 hover:text-indigo-400 transition-all">
          🔄 Restart
        </button>
        <button onClick={() => setIsPlaying(!isPlaying)}
          className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all ${
            isPlaying ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-300' : 'bg-[#0a0a1a] border-[#1a1a4e]/60 text-gray-400'
          }`}>
          {isPlaying ? '⏸️ Pause' : '▶️ Play'}
        </button>
        {activeStep > 0 && (
          <button onClick={() => { setActiveStep(activeStep - 1); setIsPlaying(false); }}
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-[#0a0a1a] border border-[#1a1a4e]/60 text-gray-400 hover:border-indigo-500/40 transition-all">
            ◀ Previous
          </button>
        )}
        {activeStep < totalSteps - 1 && (
          <button onClick={() => { setActiveStep(activeStep + 1); setIsPlaying(false); }}
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-[#0a0a1a] border border-[#1a1a4e]/60 text-gray-400 hover:border-indigo-500/40 transition-all">
            Next ▶
          </button>
        )}
      </div>

      {/* Current step details */}
      <AnimatePresence mode="wait">
        {currentStep && (
          <motion.div
            key={activeStep}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 rounded-xl bg-[#060612] border border-[#1a1a4e]/40"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm border"
                style={{ background: `${currentStep.color}18`, borderColor: `${currentStep.color}44` }}>
                <span>{currentStep.icon}</span>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-gray-200">
                  Step {currentStep.step}: {currentStep.flag}
                </h4>
                <p className="text-[9px] font-mono text-gray-500">{currentStep.direction}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
              <div className="p-2 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/40">
                <span className="text-[8px] text-gray-600">Sequence</span>
                <p className="text-[10px] font-mono text-cyan-400">{currentStep.seq_number}</p>
              </div>
              <div className="p-2 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/40">
                <span className="text-[8px] text-gray-600">Acknowledgment</span>
                <p className="text-[10px] font-mono text-green-400">{currentStep.ack_number > 0 ? currentStep.ack_number : '—'}</p>
              </div>
              <div className="p-2 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/40">
                <span className="text-[8px] text-gray-600">State Change</span>
                <p className="text-[10px] font-mono text-amber-400">{currentStep.state_change}</p>
              </div>
            </div>

            <p className="text-[10px] text-gray-500 leading-relaxed mb-2">{currentStep.description}</p>

            {currentStep.educational_note && (
              <div className="p-2 rounded-lg bg-indigo-500/5 border border-indigo-500/20">
                <p className="text-[9px] text-indigo-300/80"><span className="font-semibold">💡</span> {currentStep.educational_note}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SegmentSequenceView({ data }) {
  if (!data || !data.segments) return null;

  const [offset, setOffset] = useState(0);
  const visCount = 6;
  const visible = data.segments.slice(offset, offset + visCount);

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-2">📦 TCP Segment Sequence</h3>
      <p className="text-[10px] font-mono text-gray-500 mb-4">{data.description}</p>

      {/* Segment pipeline */}
      <div className="relative overflow-hidden rounded-lg border border-[#1a1a4e]/40 bg-[#060612] p-4 min-h-[120px]">
        <div className="flex gap-3 items-center justify-center">
          {visible.map((seg, i) => {
            const isClient = seg.direction === 'client_to_server';
            return (
              <motion.div
                key={i + offset}
                initial={{ opacity: 0, x: isClient ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex flex-col items-center gap-1"
              >
                <motion.div
                  className="w-14 h-14 rounded-lg flex flex-col items-center justify-center border text-center cursor-help"
                  style={{
                    background: `${seg.color}12`,
                    borderColor: `${seg.color}44`,
                  }}
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 1.5 + i * 0.2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <span className="text-[10px] font-bold font-mono" style={{ color: seg.color }}>SEQ</span>
                  <span className="text-[7px] font-mono text-gray-400">{seg.sequence_number}</span>
                </motion.div>
                <div className="flex items-center gap-1">
                  <span className="text-[8px] text-gray-600">{isClient ? '📤' : '📥'}</span>
                  {seg.flags.map((flag, fi) => (
                    <span key={fi} className="text-[6px] font-mono px-1 rounded bg-indigo-500/10 text-indigo-400">{flag}</span>
                  ))}
                </div>
                <span className="text-[7px] text-gray-700 font-mono">{seg.payload_size}B</span>
              </motion.div>
            );
          })}
        </div>

        {/* Flow line */}
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-500/20 via-cyan-500/20 to-indigo-500/20 pointer-events-none" />
      </div>

      {/* Pagination */}
      {data.segments.length > visCount && (
        <div className="flex items-center justify-center gap-3 mt-4">
          <button onClick={() => setOffset(Math.max(0, offset - visCount))}
            disabled={offset === 0}
            className="px-3 py-1 rounded-lg text-[10px] font-mono bg-[#060612] border border-[#1a1a4e]/40 text-gray-500 disabled:opacity-30 hover:border-indigo-500/40 transition-all">
            ◀ Previous
          </button>
          <span className="text-[10px] text-gray-600 font-mono">
            {offset + 1}–{Math.min(offset + visCount, data.segments.length)} of {data.segments.length}
          </span>
          <button onClick={() => setOffset(Math.min(data.segments.length - visCount, offset + visCount))}
            disabled={offset + visCount >= data.segments.length}
            className="px-3 py-1 rounded-lg text-[10px] font-mono bg-[#060612] border border-[#1a1a4e]/40 text-gray-500 disabled:opacity-30 hover:border-indigo-500/40 transition-all">
            Next ▶
          </button>
        </div>
      )}

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-2 mt-4">
        <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <span className="text-xs font-bold font-mono text-cyan-400">{data.total_segments}</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Total Segments</span>
        </div>
        <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <span className="text-xs font-bold font-mono text-green-400">
            {data.segments.filter(s => s.direction === 'client_to_server').length}C → S
          </span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Client → Server</span>
        </div>
        <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <span className="text-xs font-bold font-mono text-indigo-400">
            {data.segments.filter(s => s.direction === 'server_to_client').length}S → C
          </span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Server → Client</span>
        </div>
      </div>
    </div>
  );
}
