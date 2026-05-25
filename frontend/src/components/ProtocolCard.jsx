import { motion } from 'framer-motion';
import { getStepColor } from '../utils/colors';

/**
 * ProtocolCard — Displays a single step in the DNS resolution chain.
 * Shows status, timing, server queried, response data, and an educational note.
 */
export default function ProtocolCard({ step, index, isActive, onHover }) {
  const colors = getStepColor(step.step_name);
  const statusColor = {
    success: 'text-green-400',
    error: 'text-red-400',
    warning: 'text-yellow-400',
    cached: 'text-cyan-400',
  }[step.status] || 'text-gray-400';

  const statusBg = {
    success: 'bg-green-500/10 border-green-500/30',
    error: 'bg-red-500/10 border-red-500/30',
    warning: 'bg-yellow-500/10 border-yellow-500/30',
    cached: 'bg-cyan-500/10 border-cyan-500/30',
  }[step.status] || 'bg-indigo-500/10 border-indigo-500/30';

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, delay: index * 0.2, ease: 'easeOut' }}
      onMouseEnter={() => onHover?.(index)}
      onMouseLeave={() => onHover?.(null)}
      className={`
        relative overflow-hidden rounded-xl border transition-all duration-300 cursor-default
        ${isActive ? 'border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.1)]' : 'border-[#1a1a4e]/60 hover:border-indigo-500/40'}
        bg-[#0a0a1a]/80 backdrop-blur-sm
      `}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: `linear-gradient(90deg, ${colors.primary}, transparent)` }}
      />

      <div className="p-4 sm:p-5">
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Step icon */}
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
              style={{ background: colors.bg, border: `1px solid ${colors.border}` }}
            >
              {colors.icon}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono text-gray-500">
                  Step {step.step_number}
                </span>
                <span className={`status-dot ${step.status}`} />
                <span className={`text-xs font-mono ${statusColor}`}>
                  {step.status.toUpperCase()}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-semibold text-gray-100 truncate mt-0.5">
                {step.step_name}
              </h3>
            </div>
          </div>

          {/* Timing badge */}
          {step.duration_ms > 0 && (
            <div className="flex-shrink-0 ml-3 px-2.5 py-1 rounded-md bg-gray-800/50 border border-gray-700/30">
              <span className="text-xs font-mono text-cyan-400">
                {step.duration_ms.toFixed(1)}ms
              </span>
            </div>
          )}
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-gray-400 leading-relaxed mb-3">
          {step.description}
        </p>

        {/* Server info */}
        <div className={`p-3 rounded-lg ${statusBg} border mb-3`}>
          <div className="flex items-center gap-2 mb-1.5">
            <svg className="w-3.5 h-3.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
            </svg>
            <span className="text-xs font-mono text-gray-500">Query Type: {step.query_type}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-3.5 h-3.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.858 15.355-5.858 21.213 0" />
            </svg>
            <span className="text-xs font-mono text-gray-300 truncate">
              {step.queried_server}
            </span>
          </div>
        </div>

        {/* Response data */}
        {step.response_data && step.response_data.length > 0 && (
          <div className="mb-3">
            <span className="text-xs font-mono text-gray-500 mb-1.5 block">Response:</span>
            <div className="space-y-1">
              {step.response_data.map((data, i) => (
                <div
                  key={i}
                  className="px-3 py-1.5 rounded-md bg-gray-900/50 border border-gray-800/50"
                >
                  <code className="text-xs font-mono text-gray-300 break-all">
                    {data}
                  </code>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Educational note */}
        {step.educational_note && (
          <div className="flex gap-2 mt-3 pt-3 border-t border-gray-800/50">
            <span className="text-base flex-shrink-0 mt-0.5">💡</span>
            <p className="text-xs text-gray-500 leading-relaxed">
              {step.educational_note}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
