import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getJourneyColor } from '../utils/colors';

/**
 * PacketAnimation — Full packet journey visualization from browser to server and back.
 * Shows each hop with animated packet flow, firewall/NAT inspection, and router traversal.
 */
export default function PacketAnimation({ data }) {
  const [activeStep, setActiveStep] = useState(null);
  const [showFirewall, setShowFirewall] = useState(false);
  const [showNAT, setShowNAT] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [currentAutoStep, setCurrentAutoStep] = useState(0);
  const scrollRef = useRef(null);
  const autoTimerRef = useRef(null);

  if (!data) return null;

  const { journey_steps, firewall_rules_egress, firewall_rules_ingress, nat_translation, domain, dest_ip, journey_summary, ttl_explanation, mtu_explanation } = data;

  // Auto-play effect
  useEffect(() => {
    if (autoPlay && journey_steps.length > 0) {
      autoTimerRef.current = setInterval(() => {
        setCurrentAutoStep((prev) => {
          if (prev >= journey_steps.length - 1) {
            setAutoPlay(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1200);
    }
    return () => {
      if (autoTimerRef.current) clearInterval(autoTimerRef.current);
    };
  }, [autoPlay, journey_steps.length]);

  // Group steps by type for the overview
  const typeSummary = {};
  journey_steps.forEach((step) => {
    if (!typeSummary[step.type]) typeSummary[step.type] = { count: 0, icon: getJourneyColor(step.type).icon };
    typeSummary[step.type].count++;
  });

  // Firewall/NAT detail panels
  const getFirewallPanel = (rules, label, color) => {
    if (!rules || rules.length === 0) return null;
    return (
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        className="overflow-hidden"
      >
        <div className="p-4 rounded-xl border border-[#1a1a4e]/60 bg-[#0a0a1a]/80 mt-3">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-base">🛡️</span>
            <h4 className="text-sm font-semibold text-gray-200">{label}</h4>
            <span className="text-[10px] font-mono text-gray-500">{rules.length} rules</span>
          </div>
          <div className="space-y-2">
            {rules.map((rule) => (
              <div
                key={rule.rule_number}
                className={`p-3 rounded-lg border ${
                  rule.action === 'ALLOW' ? 'border-green-500/20 bg-green-500/5' :
                  rule.action === 'DENY' ? 'border-red-500/20 bg-red-500/5' :
                  'border-yellow-500/20 bg-yellow-500/5'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-gray-500">R{rule.rule_number}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      rule.action === 'ALLOW' ? 'text-green-400 bg-green-500/10' :
                      rule.action === 'DENY' ? 'text-red-400 bg-red-500/10' :
                      'text-yellow-400 bg-yellow-500/10'
                    }`}>
                      {rule.action}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-gray-600">{rule.protocol} {rule.port}</span>
                </div>
                <p className="text-[11px] text-gray-300">{rule.description}</p>
                <p className="text-[10px] text-gray-600 mt-1">
                  {rule.source} &rarr; {rule.destination}
                </p>
                <p className="text-[10px] text-gray-500 mt-1 italic">{rule.reason}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6" ref={scrollRef}>
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-1">
          Packet <span className="heading-gradient">Journey</span>
        </h2>
        <p className="text-xs text-gray-500 font-mono">
          {domain} &rarr; {dest_ip} &middot; {data.protocol} &middot; {journey_steps.length} hops
        </p>
      </div>

      {/* Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
      >
        <div className="flex items-start gap-3">
          <span className="text-lg flex-shrink-0 mt-0.5">📡</span>
          <p className="text-xs text-gray-400 leading-relaxed">{journey_summary}</p>
        </div>
      </motion.div>

      {/* Quick type overview */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {Object.entries(typeSummary).map(([type, info]) => {
          const colors = getJourneyColor(type);
          return (
            <div key={type} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0f0f2e] border border-[#1a1a4e]/40">
              <span className="text-xs">{info.icon}</span>
              <span className="text-[10px] font-mono text-gray-400">{info.count}</span>
              <span className="text-[10px] text-gray-500">{colors.label}</span>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          onClick={() => { setAutoPlay(!autoPlay); setCurrentAutoStep(0); }}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            autoPlay ? 'bg-green-600/30 text-green-300 border border-green-500/40' : 'text-gray-500 border border-[#1a1a4e]/40 hover:border-indigo-500/30'
          }`}
        >
          {autoPlay ? '⏸ Pause' : '▶ Auto Play'}
        </button>
        <button
          onClick={() => setShowFirewall(!showFirewall)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            showFirewall ? 'bg-red-600/30 text-red-300 border border-red-500/40' : 'text-gray-500 border border-[#1a1a4e]/40 hover:border-indigo-500/30'
          }`}
        >
          🛡️ Firewall Rules
        </button>
        <button
          onClick={() => setShowNAT(!showNAT)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            showNAT ? 'bg-orange-600/30 text-orange-300 border border-orange-500/40' : 'text-gray-500 border border-[#1a1a4e]/40 hover:border-indigo-500/30'
          }`}
        >
          🔄 NAT Details
        </button>
      </div>

      {/* Firewall panel */}
      {showFirewall && (
        <div className="space-y-2">
          {getFirewallPanel(firewall_rules_egress, 'Egress Firewall (Outbound)', 'red')}
          {getFirewallPanel(firewall_rules_ingress, 'Ingress Firewall (Inbound)', 'red')}
        </div>
      )}

      {/* NAT panel */}
      {showNAT && nat_translation && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="p-4 rounded-xl border border-[#1a1a4e]/60 bg-[#0a0a1a]/80"
        >
          <div className="flex items-center gap-2 mb-3">
            <span className="text-base">🔄</span>
            <h4 className="text-sm font-semibold text-gray-200">NAT Translation</h4>
            <span className="text-[10px] font-mono text-gray-500">{nat_translation.type}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
            <div className="p-3 rounded-lg bg-gray-900/50 border border-gray-800/50">
              <span className="text-[10px] font-mono text-gray-500 block mb-1">Original Source</span>
              <span className="text-xs font-mono text-gray-300">{nat_translation.original_source}</span>
            </div>
            <div className="p-3 rounded-lg bg-gray-900/50 border border-gray-800/50">
              <span className="text-[10px] font-mono text-gray-500 block mb-1">Translated Source</span>
              <span className="text-xs font-mono text-gray-300">{nat_translation.translated_source}</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 leading-relaxed">{nat_translation.description}</p>
          {nat_translation.nat_table && (
            <div className="mt-3">
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block mb-2">NAT Table</span>
              <div className="p-2 rounded-lg bg-[#060612] border border-gray-800/50">
                <table className="w-full text-[10px] font-mono">
                  <thead>
                    <tr className="text-gray-600">
                      <th className="text-left px-2 py-1">Original</th>
                      <th className="text-left px-2 py-1">Translated</th>
                      <th className="text-left px-2 py-1">Destination</th>
                      <th className="text-left px-2 py-1">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nat_translation.nat_table.map((entry, i) => (
                      <tr key={i} className="text-gray-400 border-t border-gray-800/30">
                        <td className="px-2 py-1">{entry.original}</td>
                        <td className="px-2 py-1 text-green-400">{entry.translated}</td>
                        <td className="px-2 py-1">{entry.destination}</td>
                        <td className="px-2 py-1">
                          <span className="text-green-400">{entry.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Journey Steps Timeline */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-gray-300 mb-3">
          Journey Timeline <span className="text-gray-600 font-normal">({journey_steps.length} steps)</span>
        </h3>

        {journey_steps.map((step, i) => {
          const colors = getJourneyColor(step.type);
          const isActive = activeStep === i || (autoPlay && currentAutoStep === i);
          const isPast = autoPlay && i < currentAutoStep;

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{
                opacity: 1,
                x: 0,
                scale: isActive ? 1.01 : 1,
              }}
              transition={{ delay: i * 0.03, duration: 0.3 }}
              className="relative"
            >
              {/* Vertical connector line */}
              {i < journey_steps.length - 1 && (
                <div className={`absolute left-5 top-10 bottom-0 w-0.5 transition-colors duration-700 ${
                  isPast ? 'bg-indigo-500/50' : 'bg-gray-800'
                }`} />
              )}

              {/* Packet dot animation for auto-play */}
              {isActive && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.8, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="absolute -left-1 top-8 w-3 h-3 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.5)] z-10"
                />
              )}

              <div
                onClick={() => setActiveStep(isActive ? null : i)}
                className={`relative overflow-hidden rounded-xl border transition-all duration-300 cursor-pointer ml-10 ${
                  isActive
                    ? 'border-indigo-500/50 shadow-[0_0_25px_rgba(99,102,241,0.15)]'
                    : isPast
                      ? 'border-green-500/20 bg-green-500/5'
                      : 'border-[#1a1a4e]/60 hover:border-indigo-500/30'
                }`}
                style={{ background: isActive ? `linear-gradient(135deg, ${colors.bg}, rgba(6,6,18,0.8))` : undefined }}
              >
                {/* Hop number badge */}
                <div className="absolute top-3 left-3 w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-mono border"
                  style={{
                    background: isActive ? colors.bg : 'rgba(15,15,46,0.8)',
                    borderColor: isActive ? colors.border : 'rgba(26,26,78,0.6)',
                    color: isActive ? colors.primary : 'rgba(148,163,184,0.6)'
                  }}>
                  {step.hop}
                </div>

                <div className="p-4 pl-12">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-base">{step.icon}</span>
                    <span className="text-xs sm:text-sm font-semibold text-gray-200">{step.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border"
                      style={{ borderColor: colors.border, color: colors.primary, background: colors.bg }}>
                      {colors.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 leading-relaxed">{step.description}</p>

                  <AnimatePresence>
                    {(isActive || isPast) && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-2 p-3 rounded-lg bg-gray-900/50 border border-gray-800/50">
                          <div className="flex items-center gap-1.5 mb-1">
                            <svg className="w-3 h-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-[10px] font-mono text-gray-500">Details</span>
                          </div>
                          <p className="text-[10px] text-gray-400 leading-relaxed">{step.detail}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Active indicator */}
                  {isActive && (
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      className="absolute bottom-0 left-0 right-0 h-0.5 origin-left"
                      style={{ background: `linear-gradient(90deg, ${colors.primary}, transparent)` }}
                    />
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Educational panels at the bottom */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
        <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-base">⏱️</span>
            <h4 className="text-sm font-semibold text-gray-200">TTL (Time To Live)</h4>
          </div>
          <p className="text-[11px] text-gray-500 leading-relaxed">{ttl_explanation}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-base">📏</span>
            <h4 className="text-sm font-semibold text-gray-200">MTU (Maximum Transmission Unit)</h4>
          </div>
          <p className="text-[11px] text-gray-500 leading-relaxed">{mtu_explanation}</p>
        </div>
      </div>
    </div>
  );
}
