import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTraceStatusColor, getTraceHopColor } from '../utils/colors';
import RouterHopCard from './RouterHopCard';
import NetworkMap from './NetworkMap';

/**
 * TraceGraph — Enhanced traceroute visualization with multiple views.
 * Supports both traceroute hop data and general journey steps.
 * Features:
 * - Vertical hop list with TTL, latency, geo, and firewall analysis
 * - SVG topology graph with animated packet dots
 * - Geographic network map (world view)
 * - Auto-play mode for educational walkthrough
 * - Summary statistics
 */
export default function TraceGraph({ journeySteps, title = 'Traceroute', tracerouteData }) {
  const [viewMode, setViewMode] = useState('hops'); // hops, topology, map
  const [autoPlay, setAutoPlay] = useState(false);
  const [autoPlayStep, setAutoPlayStep] = useState(0);

  // Determine data source
  const hops = tracerouteData?.hops || journeySteps?.filter(s => s.type === 'router' || s.type === 'backbone' || s.type === 'isp' || s.type === 'cdn' || s.type === 'firewall') || [];

  if (!hops || hops.length === 0) {
    return (
      <div className="p-8 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
        <span className="text-3xl block mb-3">📡</span>
        <p className="text-sm text-gray-500">No traceroute hop data available.</p>
      </div>
    );
  }
  // Auto-play with proper cleanup on unmount
  const intervalRef = useRef(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  const startAutoPlay = () => {
    setAutoPlay(true);
    setAutoPlayStep(0);
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setAutoPlayStep((prev) => {
        if (prev >= hops.length - 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          intervalRef.current = null;
          setAutoPlay(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1500);
  };

  return (
    <div className="space-y-4">
      {/* Header with summary stats */}
      {(tracerouteData) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3"
        >
          <div className="p-3 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
            <span className="text-lg block mb-1">📡</span>
            <span className="text-lg font-bold text-white">{tracerouteData.total_hops}</span>
            <span className="text-[10px] font-mono text-gray-600 block mt-0.5">Hops</span>
          </div>
          <div className="p-3 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
            <span className="text-lg block mb-1">⏱️</span>
            <span className="text-lg font-bold text-red-400">{tracerouteData.total_timeout_hops}</span>
            <span className="text-[10px] font-mono text-gray-600 block mt-0.5">Timeouts</span>
          </div>
          <div className="p-3 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
            <span className="text-lg block mb-1">🕒</span>
            <span className="text-lg font-bold text-cyan-400">{tracerouteData.total_time_ms?.toFixed(0)}ms</span>
            <span className="text-[10px] font-mono text-gray-600 block mt-0.5">Duration</span>
          </div>
          <div className="p-3 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center">
            <span className="text-lg block mb-1">🎯</span>
            <span className="text-sm font-bold text-green-400 truncate block">{tracerouteData.target_ip}</span>
            <span className="text-[10px] font-mono text-gray-600 block mt-0.5">Target</span>
          </div>
        </motion.div>
      )}

      {/* View mode controls */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 p-1 rounded-xl bg-[#0a0a1a]/80 border border-[#1a1a4e]/40">
        {[
          { id: 'hops', icon: '📋', label: 'Hop List' },
          { id: 'topology', icon: '🔗', label: 'Topology' },
          { id: 'map', icon: '🌍', label: 'Network Map' },
        ].map((view) => (
          <button
            key={view.id}
            onClick={() => setViewMode(view.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === view.id
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 border border-transparent'
            }`}
          >
            <span className="mr-1.5">{view.icon}</span>
            {view.label}
          </button>
        ))}

        {/* Auto-play button */}
        <button
          onClick={startAutoPlay}
          disabled={autoPlay}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ml-2 ${
            autoPlay
              ? 'bg-green-600/30 text-green-300 border border-green-500/40'
              : 'text-gray-500 border border-[#1a1a4e]/40 hover:border-indigo-500/30'
          }`}
        >
          {autoPlay ? '▶ Playing...' : '▶ Auto Play'}
        </button>
      </div>

      {/* Summary / overview */}
      {(tracerouteData?.summary) && viewMode === 'hops' && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60"
        >
          <p className="text-xs text-gray-400 leading-relaxed">{tracerouteData.summary}</p>
        </motion.div>
      )}

      {/* Content based on view mode */}
      <AnimatePresence mode="wait">
        {/* Hop List View */}
        {viewMode === 'hops' && (
          <motion.div
            key="hops"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-300">{title}</h3>
              <span className="text-[10px] font-mono text-gray-600">
                {hops.length} hops &middot; Click for details
              </span>
            </div>

            {hops.map((hop, i) => (
              <RouterHopCard
                key={i}
                hop={hop}
                index={i}
                isLast={i === hops.length - 1}
                isAutoPlaying={autoPlay && autoPlayStep === i}
              />
            ))}

            {/* TTL overview visualization */}
            {hops.some(h => h.ttl) && (
              <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mt-4">
                <h4 className="text-xs font-semibold text-gray-300 mb-3">⏱️ TTL Decrement Visualization</h4>
                <div className="space-y-1.5">
                  {hops.map((hop, i) => {
                    const ttl = hop.ttl;
                    if (!ttl) return null;
                    const widthPercent = (ttl.current_ttl / ttl.initial_ttl) * 100;
                    const isTimeout = hop.status === 'timeout';

                    return (
                      <div key={i} className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-gray-600 w-6">H{hop.hop_number}</span>
                        <div className="flex-1 h-4 rounded bg-gray-900 overflow-hidden relative">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${widthPercent}%` }}
                            transition={{ delay: i * 0.05, duration: 0.5 }}
                            className={`h-full rounded ${isTimeout ? 'bg-red-500/30' : 'bg-gradient-to-r from-cyan-500 to-indigo-500'}`}
                          />
                          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono text-gray-500">
                            TTL: {ttl.current_ttl}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-gray-600 w-10 text-right">{ttl.initial_ttl}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Topology Graph View */}
        {viewMode === 'topology' && (
          <motion.div
            key="topology"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-6 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
          >
            <div className="relative flex items-center justify-center min-h-[250px]">
              <svg viewBox="0 0 700 250" className="w-full max-w-3xl" preserveAspectRatio="xMidYMid meet">
                {/* Connection lines */}
                {hops.slice(0, -1).map((hop, i) => {
                  const nextHop = hops[i + 1];
                  const x1 = 40 + (i / Math.max(1, hops.length - 1)) * 620;
                  const y1 = 60 + (i % 2) * 30;
                  const x2 = 40 + ((i + 1) / Math.max(1, hops.length - 1)) * 620;
                  const y2 = 60 + ((i + 1) % 2) * 30;
                  const isTimeout = hop.status === 'timeout' || nextHop.status === 'timeout';

                  return (
                    <g key={`line-${i}`}>
                      <line
                        x1={x1} y1={y1}
                        x2={x2} y2={y2}
                        stroke={isTimeout ? 'rgba(239,68,68,0.3)' : 'rgba(99,102,241,0.3)'}
                        strokeWidth="2"
                        strokeDasharray={isTimeout ? '4 4' : 'none'}
                      />
                      {/* Animated packet */}
                      {!isTimeout && (
                        <motion.circle
                          r="4"
                          fill="#6366f1"
                          initial={{ cx: x1, cy: y1, opacity: 0 }}
                          animate={{
                            cx: [x1, x2, x2],
                            cy: [y1, y2, y2],
                            opacity: [0, 1, 0],
                          }}
                          transition={{
                            duration: 2.5,
                            repeat: Infinity,
                            delay: i * 0.4,
                            ease: 'easeInOut',
                          }}
                        />
                      )}
                      {/* Firewall X marker */}
                      {(hop.status === 'timeout' || hop.status === 'filtered') && (
                        <g>
                          <line x1={x1 - 5} y1={y1 - 5} x2={x1 + 5} y2={y1 + 5} stroke="rgba(239,68,68,0.5)" strokeWidth="2" />
                          <line x1={x1 + 5} y1={y1 - 5} x2={x1 - 5} y2={y1 + 5} stroke="rgba(239,68,68,0.5)" strokeWidth="2" />
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Node circles */}
                {hops.map((hop, i) => {
                  const x = 40 + (i / Math.max(1, hops.length - 1)) * 620;
                  const y = 60 + (i % 2) * 30;
                  const isDest = hop.is_destination;
                  const isTimeout = hop.status === 'timeout';
                  const isFiltered = hop.status === 'filtered';
                  const hopColor = getTraceHopColor(hop.hop_type);

                  return (
                    <g key={`node-${i}`}>
                      {/* Outer glow */}
                      <circle
                        cx={x} cy={y}
                        r={isDest ? 20 : isTimeout ? 14 : 16}
                        fill={isDest ? 'rgba(34,197,94,0.1)' : isTimeout ? 'rgba(239,68,68,0.1)' : `${hopColor.bg}`}
                        stroke={isDest ? 'rgba(34,197,94,0.4)' : isTimeout ? 'rgba(239,68,68,0.4)' : hopColor.border}
                        strokeWidth="2"
                      />
                      {/* Icon/text inside */}
                      <text
                        x={x} y={y + 1}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="14"
                      >
                        {hop.geo?.flag || '📡'}
                      </text>
                      {/* Hop number below */}
                      <text
                        x={x} y={y + 30}
                        textAnchor="middle"
                        fill="rgba(148,163,184,0.6)"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        Hop {hop.hop_number}
                      </text>
                      {/* Latency */}
                      {hop.latency_ms !== null && (
                        <text
                          x={x} y={y + 40}
                          textAnchor="middle"
                          fill="rgba(34,211,238,0.5)"
                          fontSize="8"
                          fontFamily="monospace"
                        >
                          {hop.latency_ms.toFixed(0)}ms
                        </text>
                      )}
                      {/* Status indicator */}
                      {isTimeout && (
                        <text x={x + 14} y={y - 14} textAnchor="middle" fontSize="10" fill="#ef4444">⏱️</text>
                      )}
                      {isFiltered && (
                        <text x={x + 14} y={y - 14} textAnchor="middle" fontSize="10" fill="#f59e0b">🛡️</text>
                      )}
                      {isDest && (
                        <text x={x + 14} y={y - 14} textAnchor="middle" fontSize="10" fill="#22c55e">🎯</text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
            <p className="text-[10px] text-center text-gray-600 font-mono mt-2">
              Router network topology — packets flow left to right with TTL decrementing at each hop
            </p>
          </motion.div>
        )}

        {/* Network Map View */}
        {viewMode === 'map' && (
          <motion.div
            key="map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <NetworkMap hops={hops} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
