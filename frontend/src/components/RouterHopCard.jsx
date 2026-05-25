import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTraceStatusColor, getTraceHopColor } from '../utils/colors';

/**
 * RouterHopCard — Displays a single traceroute hop with full educational data.
 * Shows hop number, IP, latency, TTL analysis, GeoIP, status, and firewall analysis.
 */
export default function RouterHopCard({ hop, index, isLast, isAutoPlaying }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isActive = isAutoPlaying;

  if (!hop) return null;

  const statusColor = getTraceStatusColor(hop.status);
  const hopColor = getTraceHopColor(hop.hop_type);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.3 }}
      className="relative"
    >
      {/* Vertical connector line */}
      {!isLast && (
        <div className="absolute left-7 top-12 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500/30 to-transparent" />
      )}

      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className={`relative ml-14 p-4 rounded-xl border cursor-pointer transition-all duration-300 ${
          isActive
            ? 'border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.15)]'
            : 'border-[#1a1a4e]/60 hover:border-indigo-500/30'
        }`}
        style={{ background: isActive ? `linear-gradient(135deg, ${hopColor.bg}, rgba(6,6,18,0.8))` : 'rgba(10,10,26,0.8)' }}
      >
        {/* Hop number badge */}
        <div className="absolute -left-10 top-4 w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono border"
          style={{
            background: hop.is_destination
              ? 'rgba(34,197,94,0.15)'
              : hop.status === 'timeout'
                ? 'rgba(239,68,68,0.15)'
                : 'rgba(99,102,241,0.15)',
            borderColor: hop.is_destination
              ? 'rgba(34,197,94,0.4)'
              : hop.status === 'timeout'
                ? 'rgba(239,68,68,0.4)'
                : 'rgba(99,102,241,0.4)',
            color: hop.is_destination
              ? '#22c55e'
              : hop.status === 'timeout'
                ? '#ef4444'
                : '#6366f1',
          }}>
          {hop.hop_number}
        </div>

        {/* Main content */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {/* Top row: icon, type badge, status */}
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="text-base">{hopColor.icon}</span>
              <span className="text-xs font-semibold text-gray-200">
                {hop.hostname || hop.ip_address || `Hop ${hop.hop_number}`}
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono border"
                style={{ borderColor: hopColor.border, color: hopColor.primary, background: hopColor.bg }}>
                {hopColor.label}
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono border"
                style={{ borderColor: statusColor.border, color: statusColor.primary, background: statusColor.bg }}>
                {statusColor.icon} {statusColor.label}
              </span>
            </div>

            {/* IP and latency */}
            <div className="flex items-center gap-3 text-[11px] font-mono text-gray-500">
              {hop.ip_address && <span>{hop.ip_address}</span>}
              {hop.latency_ms !== null && hop.latency_ms !== undefined ? (
                <span className="text-cyan-400">{hop.latency_ms.toFixed(1)}ms</span>
              ) : (
                <span className="text-red-400">— ms</span>
              )}
            </div>
          </div>

          {/* Geo flag badge */}
          {hop.geo && hop.geo.flag && hop.geo.flag !== '🌍' && (
            <div className="flex-shrink-0 text-right">
              <span className="text-lg">{hop.geo.flag}</span>
              <p className="text-[9px] font-mono text-gray-600 mt-0.5">{hop.geo.city?.split(' ')[0]}</p>
            </div>
          )}
        </div>

        {/* Educational note */}
        {hop.educational_note && (
          <p className="text-[11px] text-gray-500 leading-relaxed mt-2 border-t border-gray-800/50 pt-2">
            {hop.educational_note}
          </p>
        )}

        {/* Expanded details */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-3 pt-3 border-t border-gray-800/30 space-y-3">
                {/* TTL Section */}
                <div className="p-3 rounded-lg bg-[#060612] border border-gray-800/50">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="text-xs">⏱️</span>
                    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">TTL Analysis</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    <div className="p-2 rounded bg-gray-900/50 border border-gray-800/50 text-center">
                      <span className="text-[9px] font-mono text-gray-600 block">Initial</span>
                      <span className="text-xs font-mono text-cyan-400">{hop.ttl.initial_ttl}</span>
                    </div>
                    <div className="p-2 rounded bg-gray-900/50 border border-gray-800/50 text-center">
                      <span className="text-[9px] font-mono text-gray-600 block">Decrement</span>
                      <span className="text-xs font-mono text-amber-400">-{hop.ttl.decrement}</span>
                    </div>
                    <div className="p-2 rounded bg-gray-900/50 border border-gray-800/50 text-center">
                      <span className="text-[9px] font-mono text-gray-600 block">Current</span>
                      <span className="text-xs font-mono text-green-400">{hop.ttl.current_ttl}</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-gray-500 leading-relaxed">{hop.ttl.explanation}</p>
                </div>

                {/* Geo Location */}
                {hop.geo && hop.geo.country !== 'Unknown' && (
                  <div className="p-3 rounded-lg bg-[#060612] border border-gray-800/50">
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="text-xs">🌍</span>
                      <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">Geo Location</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[9px] font-mono text-gray-600 block">Country</span>
                        <span className="text-xs text-gray-300">{hop.geo.flag} {hop.geo.country}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono text-gray-600 block">City</span>
                        <span className="text-xs text-gray-300">{hop.geo.city}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono text-gray-600 block">ISP</span>
                        <span className="text-xs text-gray-300">{hop.geo.isp}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-mono text-gray-600 block">ASN</span>
                        <span className="text-xs text-gray-300">{hop.geo.asn}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Firewall Analysis */}
                {hop.firewall_analysis && (
                  <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/20">
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="text-xs">🛡️</span>
                      <span className="text-[10px] font-mono text-red-400 uppercase tracking-wider">Firewall Analysis</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      <div className="p-2 rounded bg-gray-900/50 border border-gray-800/50">
                        <span className="text-[9px] font-mono text-gray-600 block">Cause</span>
                        <span className="text-[10px] text-red-300">{hop.firewall_analysis.likely_cause}</span>
                      </div>
                      <div className="p-2 rounded bg-gray-900/50 border border-gray-800/50">
                        <span className="text-[9px] font-mono text-gray-600 block">ICMP Policy</span>
                        <span className="text-[10px] text-amber-300">{hop.firewall_analysis.icmp_policy}</span>
                      </div>
                      <div className="p-2 rounded bg-gray-900/50 border border-gray-800/50">
                        <span className="text-[9px] font-mono text-gray-600 block">Security</span>
                        <span className="text-[10px] text-orange-300">{hop.firewall_analysis.security_level}</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-500 leading-relaxed">{hop.firewall_analysis.technical_detail}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active indicator */}
        {isActive && (
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            className="absolute bottom-0 left-0 right-0 h-0.5 origin-left rounded-b-xl"
            style={{ background: `linear-gradient(90deg, ${hopColor.primary}, transparent)` }}
          />
        )}
      </div>
    </motion.div>
  );
}
