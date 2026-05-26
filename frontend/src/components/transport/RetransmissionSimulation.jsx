import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { simulateRetransmission } from '../../services/transportApi';

/**
 * RetransmissionSimulation — Visualizes TCP retransmission events.
 * Shows how RTO (Retransmission Timeout) and Fast Retransmit recover from packet loss.
 */
export default function RetransmissionSimulation() {
  const [data, setData] = useState(null);
  const [currentEvent, setCurrentEvent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    simulateRetransmission()
      .then((d) => { if (mounted) setData(d); })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  // Auto-advance through events
  useEffect(() => {
    if (!isPlaying || !data || !data.events) return;
    const timer = setInterval(() => {
      setCurrentEvent((prev) => (prev < data.events.length - 1 ? prev + 1 : prev));
    }, 2500);
    return () => clearInterval(timer);
  }, [isPlaying, data]);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600 font-mono text-xs">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block text-xl mb-2">🔄</motion.div>
        <p>Loading retransmission data...</p>
      </div>
    );
  }

  if (!data || !data.events) return null;

  const event = data.events[currentEvent];

  return (
    <div className="space-y-6">
      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        <div className="p-2.5 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
          <span className="text-xs font-bold font-mono text-cyan-400">{data.segments_sent}</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Segments Sent</span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
          <span className="text-xs font-bold font-mono text-red-400">{data.segments_lost}</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Segments Lost</span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
          <span className="text-xs font-bold font-mono text-amber-400">{data.loss_rate}%</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Loss Rate</span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
          <span className="text-xs font-bold font-mono text-indigo-400">{data.total_retransmissions}</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Retransmissions</span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
          <span className="text-xs font-bold font-mono text-pink-400">{data.rto_current.toFixed(0)}ms</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Current RTO</span>
        </div>
      </div>

      {/* Retransmission timeline */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-200 mb-3">🔄 Retransmission Timeline</h3>

        {/* Timeline */}
        <div className="relative min-h-[200px]">
          {/* Base line */}
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 rounded-full" />

          {/* Event nodes */}
          <div className="relative flex items-center justify-between px-2 py-8">
            {data.events.map((evt, i) => {
              const isActive = i === currentEvent;
              const isDone = i < currentEvent;
              const isTimeout = evt.cause === 'timeout';

              return (
                <motion.button
                  key={i}
                  onClick={() => { setCurrentEvent(i); setIsPlaying(false); }}
                  className="flex flex-col items-center gap-1 cursor-pointer relative z-10"
                  animate={isActive ? { y: [0, -5, 0] } : {}}
                  transition={{ duration: 0.5, repeat: isActive ? Infinity : 0, repeatDelay: 0.5 }}
                >
                  {/* Node */}
                  <motion.div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-lg border-2"
                    style={{
                      background: isActive || isDone ? `${evt.color}22` : 'rgba(10,10,26,0.8)',
                      borderColor: isActive || isDone ? evt.color : '#1a1a4e',
                      boxShadow: isActive ? `0 0 20px ${evt.color}33` : 'none',
                    }}
                    animate={isActive ? { scale: [1, 1.15, 1] } : {}}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    {isActive ? (
                      <motion.span
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      >{evt.icon}</motion.span>
                    ) : (
                      <span>{evt.icon}</span>
                    )}
                  </motion.div>

                  {/* Label */}
                  <span className={`text-[8px] font-mono text-center ${
                    isActive ? 'text-gray-300' : isDone ? 'text-gray-500' : 'text-gray-700'
                  }`}>
                    Seq {evt.segment_seq}
                  </span>
                  <span className={`text-[7px] font-mono ${isActive ? 'text-cyan-400' : 'text-gray-700'}`}>
                    {evt.time_ms.toFixed(0)}ms
                  </span>

                  {/* Cause badge */}
                  <span className={`text-[6px] font-mono px-1 rounded ${
                    isTimeout
                      ? 'bg-red-500/10 text-red-400'
                      : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {isTimeout ? '⏱️ RTO' : '⚡ Fast RT'}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3 mt-4">
          <button onClick={() => { setCurrentEvent(0); setIsPlaying(true); }}
            className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-[#0a0a1a] border border-[#1a1a4e]/60 text-gray-400 hover:border-indigo-500/40 hover:text-indigo-400 transition-all">
            🔄 Restart
          </button>
          <button onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all ${
              isPlaying ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-300' : 'bg-[#0a0a1a] border-[#1a1a4e]/60 text-gray-400'
            }`}>
            {isPlaying ? '⏸️ Pause' : '▶️ Play'}
          </button>
          <span className="text-[10px] text-gray-600 font-mono">
            Event {currentEvent + 1}/{data.events.length}
          </span>
        </div>
      </div>

      {/* Current event details */}
      <AnimatePresence mode="wait">
        {event && (
          <motion.div
            key={currentEvent}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm border"
                style={{ background: `${event.color}18`, borderColor: `${event.color}44` }}>
                <span>{event.icon}</span>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-gray-200">
                  {event.cause === 'timeout' ? '⏱️ Retransmission Timeout (RTO)' : '⚡ Fast Retransmit (3 Dup ACKs)'}
                </h4>
                <p className="text-[9px] font-mono text-gray-500">Segment {event.segment_seq}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
                <span className="text-[8px] text-gray-600">Lost Segment</span>
                <p className="text-[10px] font-mono text-red-400">{event.segment_seq}</p>
              </div>
              <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
                <span className="text-[8px] text-gray-600">Retransmitted</span>
                <p className="text-[10px] font-mono text-green-400">{event.retransmit_seq}</p>
              </div>
              <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
                <span className="text-[8px] text-gray-600">RTO</span>
                <p className="text-[10px] font-mono text-cyan-400">{event.rto_ms.toFixed(0)}ms</p>
              </div>
              <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
                <span className="text-[8px] text-gray-600">Dup ACKs</span>
                <p className="text-[10px] font-mono text-amber-400">
                  {event.cause === 'duplicate_ack' ? event.dup_ack_count : '—'}
                </p>
              </div>
            </div>

            <p className="text-[10px] text-gray-500 leading-relaxed">{event.description}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Educational note */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
        <h4 className="text-xs font-semibold text-gray-200 mb-2">💡 How Retransmission Works</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <h5 className="text-[10px] font-semibold text-red-400 mb-1">⏱️ Retransmission Timeout (RTO)</h5>
            <p className="text-[8px] text-gray-500 leading-relaxed">
              A timer is set when a segment is sent. If no ACK arrives before the timer expires,
              the segment is retransmitted. RTO is dynamically calculated using RTT measurements
              and doubles on each retransmission (exponential backoff).
            </p>
          </div>
          <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
            <h5 className="text-[10px] font-semibold text-amber-400 mb-1">⚡ Fast Retransmit</h5>
            <p className="text-[8px] text-gray-500 leading-relaxed">
              When the receiver gets an out-of-order segment, it sends a duplicate ACK for the
              last in-order byte. After 3 duplicate ACKs, the sender retransmits immediately —
              no need to wait for the timeout. This is much faster than RTO.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
