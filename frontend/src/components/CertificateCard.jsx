import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * CertificateCard — Interactive certificate visualization showing
 * certificate fields, types (DV/OV/EV), chain of trust, and revocation methods.
 */
export default function CertificateCard({ data }) {
  const [activeSection, setActiveSection] = useState('fields');
  const [expandedField, setExpandedField] = useState(null);

  if (!data) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
          <span className="text-2xl">📜</span>
        </div>
        <p className="text-sm text-gray-500">No certificate data available.</p>
      </div>
    );
  }

  const sections = [
    { id: 'fields', label: 'Certificate Fields', icon: '📋' },
    { id: 'types', label: 'Validation Types', icon: '✅' },
    { id: 'chain', label: 'Chain of Trust', icon: '🔗' },
    { id: 'revocation', label: 'Revocation', icon: '🚫' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-1">
          SSL/TLS <span className="heading-gradient">Certificates</span>
        </h2>
        <p className="text-xs text-gray-500">How digital certificates establish trust</p>
      </div>

      {/* What is a certificate? */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
      >
        <div className="flex items-start gap-3">
          <span className="text-lg flex-shrink-0">📜</span>
          <p className="text-xs text-gray-400 leading-relaxed">{data.what_is_a_certificate}</p>
        </div>
      </motion.div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0a0a1a]/80 border border-[#1a1a4e]/40">
        {sections.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`flex-1 py-2 px-2 rounded-lg text-center transition-all ${
                isActive
                  ? 'bg-indigo-600/20 shadow-sm'
                  : 'hover:bg-gray-800/20'
              }`}
            >
              <span className="text-sm block">{section.icon}</span>
              <span className={`text-[9px] font-medium mt-0.5 block ${
                isActive ? 'text-indigo-300' : 'text-gray-600'
              }`}>
                {section.label}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* Certificate Fields */}
        {activeSection === 'fields' && data.certificate_fields && (
          <motion.div
            key="fields"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-2"
          >
            <span className="text-[10px] font-mono text-cyan-500 block mb-2">CERTIFICATE FIELDS</span>
            {data.certificate_fields.map((field, i) => {
              const isExpanded = expandedField === i;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => setExpandedField(isExpanded ? null : i)}
                  className="relative overflow-hidden rounded-xl border border-[#1a1a4e]/60 p-3 cursor-pointer hover:border-indigo-500/30 transition-all bg-[#0f0f2e]/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-gray-200">{field.field}</span>
                      </div>
                      <p className="text-[10px] text-gray-500 mt-0.5">{field.description}</p>
                    </div>
                    <span className={`text-gray-600 transition-transform ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
                  </div>
                  {isExpanded && field.example && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="overflow-hidden mt-2"
                    >
                      <div className="p-2 rounded bg-[#060612] border border-gray-800/50">
                        <span className="text-[9px] font-mono text-gray-600 block mb-1">EXAMPLE</span>
                        <p className="text-[10px] font-mono text-cyan-400 break-all">{field.example}</p>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Certificate Types */}
        {activeSection === 'types' && data.certificate_types && (
          <motion.div
            key="types"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3"
          >
            <span className="text-[10px] font-mono text-amber-500 block mb-2">VALIDATION LEVELS</span>
            {data.certificate_types.map((certType, i) => {
              const trustColors = {
                'Highest — browser shows organization name': { bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.3)', text: 'text-green-400' },
                'High': { bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)', text: 'text-indigo-400' },
                'Standard': { bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', text: 'text-amber-400' },
              };
              const tc = trustColors[certType.trust_level] || { bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)', text: 'text-indigo-400' };

              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="relative overflow-hidden rounded-xl border border-[#1a1a4e]/60 p-4"
                  style={{ background: 'linear-gradient(135deg, rgba(15,15,46,0.8), rgba(6,6,18,0.9))' }}
                >
                  {/* Trust level badge */}
                  <div className="absolute top-0 right-0">
                    <div
                      className="px-3 py-1 rounded-bl-xl text-[9px] font-mono font-medium"
                      style={{ background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text }}
                    >
                      {certType.trust_level}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-lg border"
                      style={{ background: tc.bg, borderColor: tc.border }}
                    >
                      {i === 0 ? '🌐' : i === 1 ? '🏢' : '🏦'}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{certType.type}</h3>
                      <span
                        className="px-2 py-0.5 rounded text-[9px] font-mono"
                        style={{ background: tc.bg, color: tc.text, border: `1px solid ${tc.border}` }}
                      >
                        {certType.validation_level}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] text-gray-400 leading-relaxed mb-3">{certType.description}</p>

                  <div className="flex items-center gap-2 p-2 rounded bg-[#060612] border border-gray-800/50">
                    <span className="text-sm">📌</span>
                    <span className="text-[10px] text-gray-500">Use: {certType.use_case}</span>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* Chain of Trust */}
        {activeSection === 'chain' && data.certificate_chain && (
          <motion.div
            key="chain"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3"
          >
            <span className="text-[10px] font-mono text-purple-500 block mb-2">CERTIFICATE CHAIN</span>

            <div className="relative">
              {data.certificate_chain.map((entry, i) => {
                const isTop = i === data.certificate_chain.length - 1;
                const chainColors = [
                  { primary: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)' },
                  { primary: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.3)' },
                  { primary: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.3)' },
                ][i] || { primary: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)' };

                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.15 }}
                    className="relative"
                  >
                    {/* Connecting line */}
                    {!isTop && (
                      <div className="absolute left-6 top-full h-4 w-0.5 bg-gradient-to-b from-indigo-500/40 to-purple-500/40" />
                    )}
                    <div
                      className="relative overflow-hidden rounded-xl border p-4 mb-2"
                      style={{ background: `linear-gradient(135deg, ${chainColors.bg}, rgba(6,6,18,0.8))`, borderColor: chainColors.border }}
                    >
                      {/* Depth indicator */}
                      <div className="absolute top-0 left-0 bottom-0 w-1" style={{ background: chainColors.primary }} />

                      <div className="flex items-center gap-3 ml-2">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center text-sm border-2 flex-shrink-0"
                          style={{ borderColor: chainColors.border, background: chainColors.bg }}
                        >
                          {isTop ? '🏛️' : i === 0 ? '📜' : '🔗'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11px] font-bold text-gray-200">{entry.type}</span>
                            <span className="text-[9px] font-mono text-gray-600">Depth: {entry.depth}</span>
                          </div>
                          <p className="text-[10px] text-gray-500 mt-0.5">{entry.description}</p>
                          {entry.key_usage && (
                            <span className="text-[9px] font-mono text-cyan-400 mt-1 block">{entry.key_usage}</span>
                          )}
                        </div>
                        {entry.trusted && (
                          <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-green-500/10 text-green-400 border border-green-500/30">
                            Trusted ✓
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Revocation */}
        {activeSection === 'revocation' && data.revocation_methods && (
          <motion.div
            key="revocation"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3"
          >
            <span className="text-[10px] font-mono text-red-400 block mb-2">REVOCATION METHODS</span>
            {data.revocation_methods.map((method, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="relative overflow-hidden rounded-xl border border-[#1a1a4e]/60 p-4"
                style={{ background: 'linear-gradient(135deg, rgba(15,15,46,0.8), rgba(6,6,18,0.9))' }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg border border-[#1a1a4e]/60 bg-[#0f0f2e]/50">
                    {i === 0 ? '📋' : i === 1 ? '🌐' : '📎'}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{method.method}</h3>
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/30">
                      Latency: {method.latency}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">{method.description}</p>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
