import { motion, AnimatePresence } from 'framer-motion';
import { getFailureSeverityColor, getFailureCategoryColor } from '../utils/colors';

/**
 * ErrorScenarioCard — Displays a single network failure scenario with
 * severity indicators, OSI layer info, packet flow, and educational details.
 */
export default function ErrorScenarioCard({ scenario, categoryId, defaultExpanded }) {
  if (!scenario) return null;

  const severityColor = getFailureSeverityColor(scenario.severity || 'warning');
  const catColor = getFailureCategoryColor(categoryId || 'network');

  const osiLayerNames = {
    1: 'Physical', 2: 'Data Link', 3: 'Network', 4: 'Transport', 5: 'Session', 6: 'Presentation', 7: 'Application',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border overflow-hidden"
      style={{ borderColor: `${severityColor.border}` }}
    >
      {/* Header bar */}
      <div className="relative p-3" style={{
        background: `linear-gradient(135deg, ${severityColor.bg}, rgba(6,6,18,0.9))`,
      }}>
        {/* Severity accent bar */}
        <div className="absolute top-0 left-0 right-0 h-0.5"
          style={{ background: `linear-gradient(90deg, ${severityColor.primary}, transparent)` }} />

        <div className="flex items-start gap-3">
          {/* Severity icon */}
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg border flex-shrink-0"
            style={{ background: severityColor.bg, borderColor: severityColor.border }}>
            <span>{scenario.icon || '⚠️'}</span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-gray-200">{scenario.name}</h3>
              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold"
                style={{ background: severityColor.bg, color: severityColor.primary, border: `1px solid ${severityColor.border}` }}>
                {severityColor.label}
              </span>
            </div>

            {/* Tags row */}
            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono"
                style={{ background: catColor.bg, color: catColor.primary, border: `1px solid ${catColor.border}` }}>
                {catColor.icon} {catColor.label}
              </span>
              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono text-gray-500 bg-gray-800/50 border border-gray-700/50">
                L{scenario.osi_layer} — {osiLayerNames[scenario.osi_layer] || `Layer ${scenario.osi_layer}`}
              </span>
              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono text-cyan-400 bg-cyan-500/5 border border-cyan-500/30">
                {scenario.protocol}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="p-3 space-y-3 bg-[#0a0a1a]">
        {/* Description */}
        <p className="text-[11px] text-gray-400 leading-relaxed">{scenario.description}</p>

        {/* Error code */}
        {scenario.error_code && (
          <div className="flex items-center gap-1.5 p-2 rounded-lg bg-[#060612] border border-gray-800/50">
            <span className="text-xs">🔧</span>
            <span className="text-[10px] font-mono text-red-400/80">{scenario.error_code}</span>
          </div>
        )}

        {/* Browser display */}
        {scenario.browser_display && (
          <div className="p-2 rounded-lg bg-[#060612] border border-gray-800/50">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-xs">🌐</span>
              <span className="text-[9px] font-semibold text-gray-500">Browser Behavior</span>
            </div>
            <p className="text-[10px] font-mono text-amber-400/80">{scenario.browser_display}</p>
          </div>
        )}

        {/* Systems affected */}
        {scenario.systems_affected && (
          <div>
            <span className="text-[9px] font-semibold text-gray-500 block mb-1">Systems Affected</span>
            <div className="flex flex-wrap gap-1">
              {scenario.systems_affected.map((sys, i) => (
                <span key={i} className="px-1.5 py-0.5 rounded text-[8px] font-mono bg-gray-800/50 text-gray-500 border border-gray-700/50">
                  {sys}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Retry info */}
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 rounded-lg bg-[#060612] border border-gray-800/50">
            <span className="text-[8px] text-gray-600 block">Retries</span>
            <span className="text-xs font-mono text-amber-400">{scenario.retry_count}</span>
          </div>
          <div className="p-2 rounded-lg bg-[#060612] border border-gray-800/50">
            <span className="text-[8px] text-gray-600 block">Recovery</span>
            <span className="text-xs font-mono text-cyan-400">{scenario.recovery_time}</span>
          </div>
        </div>

        {/* Educational collapsible */}
        <details className="group">
          <summary className="flex items-center gap-2 cursor-pointer text-[10px] text-gray-500 hover:text-gray-300 transition-colors">
            <span className="group-open:rotate-90 transition-transform text-[8px]">▶</span>
            Educational Details
          </summary>
          <div className="mt-2 space-y-2 pl-3">
            {/* Packet flow */}
            {scenario.packet_flow && (
              <div className="p-2 rounded-lg bg-[#060612] border border-gray-800/50">
                <span className="text-[8px] text-gray-600 block mb-1">📦 Packet Flow</span>
                <p className="text-[10px] font-mono text-gray-600">{scenario.packet_flow}</p>
              </div>
            )}

            {/* Educational explanation */}
            {scenario.educational_explanation && (
              <div className="flex gap-2 p-2 rounded-lg bg-[#060612] border border-gray-800/50">
                <span className="text-sm flex-shrink-0">💡</span>
                <p className="text-[10px] text-gray-600 leading-relaxed">{scenario.educational_explanation}</p>
              </div>
            )}

            {/* Retry mechanism */}
            {scenario.retry_mechanism && (
              <div className="flex gap-2 p-2 rounded-lg bg-[#060612] border border-gray-800/50">
                <span className="text-sm flex-shrink-0">🔄</span>
                <div>
                  <span className="text-[8px] text-gray-600 block mb-1">Retry Mechanism</span>
                  <p className="text-[10px] text-gray-600">{scenario.retry_mechanism}</p>
                </div>
              </div>
            )}
          </div>
        </details>
      </div>
    </motion.div>
  );
}
