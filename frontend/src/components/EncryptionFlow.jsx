import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getEncryptionTypeColor } from '../utils/colors';

/**
 * EncryptionFlow — Interactive visualization of encryption concepts.
 * Shows symmetric encryption, asymmetric encryption, digital signatures,
 * forward secrecy, hash functions, and a comparison table.
 */
export default function EncryptionFlow({ data }) {
  const [activeConcept, setActiveConcept] = useState('symmetric');
  const [showComparison, setShowComparison] = useState(false);

  const encryptionTypes = data?.encryption_types || {};
  const comparison = data?.comparison || {};
  const summary = data?.summary || '';

  const concepts = [
    { id: 'symmetric', label: 'Symmetric', icon: '🔑', description: 'Same key for encrypt & decrypt' },
    { id: 'asymmetric', label: 'Asymmetric', icon: '🔐', description: 'Public/private key pair' },
    { id: 'digital_signatures', label: 'Signatures', icon: '✍️', description: 'Authenticity & integrity' },
    { id: 'forward_secrecy', label: 'Forward Secrecy', icon: '🛡️', description: 'Past sessions stay secure' },
    { id: 'hash_functions', label: 'Hash Functions', icon: '🔢', description: 'One-way data fingerprint' },
  ];

  const activeData = encryptionTypes[activeConcept];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-bold text-white mb-1">
          Encryption <span className="heading-gradient">Explained</span>
        </h2>
        <p className="text-xs text-gray-500">How TLS encrypts your data</p>
      </div>

      {/* Summary */}
      {summary && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
        >
          <div className="flex items-start gap-3">
            <span className="text-lg flex-shrink-0">🔐</span>
            <p className="text-xs text-gray-400 leading-relaxed">{summary}</p>
          </div>
        </motion.div>
      )}

      {/* Concept Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
        {concepts.map((concept) => {
          const isActive = activeConcept === concept.id;
          const color = getEncryptionTypeColor(concept.id);

          return (
            <motion.button
              key={concept.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setActiveConcept(concept.id); setShowComparison(false); }}
              className={`relative overflow-hidden rounded-xl p-3 text-center border transition-all ${
                isActive
                  ? 'border-indigo-500/40 shadow-lg shadow-indigo-500/10'
                  : 'border-[#1a1a4e]/60 hover:border-gray-600/50'
              }`}
              style={{
                background: isActive
                  ? `linear-gradient(135deg, ${color.bg}, rgba(6,6,18,0.8))`
                  : 'rgba(15,15,46,0.5)',
              }}
            >
              {isActive && (
                <div
                  className="absolute top-0 left-0 right-0 h-0.5"
                  style={{ background: `linear-gradient(90deg, ${color.primary}, transparent)` }}
                />
              )}
              <span className="text-xl block mb-1">{concept.icon}</span>
              <span
                className={`block text-[11px] font-semibold ${
                  isActive ? 'text-gray-200' : 'text-gray-500'
                }`}
              >
                {concept.label}
              </span>
              <span className="block text-[8px] text-gray-600 mt-0.5 leading-tight">
                {concept.description}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Active Concept Content */}
      <AnimatePresence mode="wait">
        {activeData && (
          <motion.div
            key={activeConcept}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
            className="relative overflow-hidden rounded-xl border border-[#1a1a4e]/60 p-5"
            style={{ background: 'linear-gradient(135deg, rgba(15,15,46,0.8), rgba(6,6,18,0.9))' }}
          >
            {/* Icon & Title */}
            <div className="flex items-center gap-3 mb-4">
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-12 h-12 rounded-xl flex items-center justify-center text-xl border border-[#1a1a4e]/60 bg-[#0f0f2e]/50"
              >
                {activeData.icon || '🔒'}
              </motion.div>
              <div>
                <h3 className="text-sm font-bold text-white">{activeData.title || activeData.name}</h3>
                <p className="text-[10px] text-gray-600 font-mono">{activeConcept}</p>
              </div>
            </div>

            {/* Definition */}
            <div className="p-3 rounded-lg bg-[#060612] border border-gray-800/50 mb-4">
              <span className="text-[10px] font-mono text-gray-600 block mb-1">DEFINITION</span>
              <p className="text-xs text-gray-400 leading-relaxed">{activeData.definition}</p>
            </div>

            {/* How It Works */}
            {activeData.how_it_works && (
              <div className="mb-4">
                <span className="text-[10px] font-mono text-cyan-500 block mb-2">HOW IT WORKS</span>
                <div className="space-y-2">
                  {activeData.how_it_works.map((step, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="flex items-start gap-2 p-2 rounded-lg bg-gray-900/30 border border-gray-800/30"
                    >
                      <span className="w-5 h-5 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-[10px] text-indigo-400 flex-shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <p className="text-[11px] text-gray-400 leading-relaxed">{step}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Algorithms */}
            {activeData.algorithms && (
              <div className="mb-4">
                <span className="text-[10px] font-mono text-amber-500 block mb-2">ALGORITHMS</span>
                <div className="grid gap-2">
                  {activeData.algorithms.map((algo, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-3 rounded-lg bg-gray-900/30 border border-gray-800/30"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[12px] font-bold text-cyan-300">{algo.name}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[9px] font-mono ${
                            algo.security === 'Very strong' || algo.security === 'Strong'
                              ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                              : algo.security === 'deprecated' || algo.security === 'broken'
                                ? 'bg-red-500/10 text-red-400 border border-red-500/30'
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {algo.security}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500">{algo.description}</p>
                      {(algo.key_size || algo.key_sizes) && (
                        <span className="text-[9px] font-mono text-gray-600 mt-1 block">
                          Key: {algo.key_size || algo.key_sizes}
                        </span>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Properties */}
            {activeData.properties && (
              <div className="mb-4">
                <span className="text-[10px] font-mono text-green-500 block mb-2">PROPERTIES</span>
                <div className="space-y-1">
                  {activeData.properties.map((prop, i) => (
                    <div key={i} className="flex items-start gap-2 p-2 rounded bg-gray-900/30 border border-gray-800/30">
                      <span className="text-green-400 text-xs flex-shrink-0">✓</span>
                      <p className="text-[11px] text-gray-400">{prop}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
              {activeData.strength && (
                <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
                  <span className="text-[10px] font-mono text-green-400 block mb-1">STRENGTH</span>
                  <p className="text-[10px] text-gray-400 leading-relaxed">{activeData.strength}</p>
                </div>
              )}
              {activeData.weakness && (
                <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                  <span className="text-[10px] font-mono text-amber-400 block mb-1">WEAKNESS</span>
                  <p className="text-[10px] text-gray-400 leading-relaxed">{activeData.weakness}</p>
                </div>
              )}
            </div>

            {/* Use in TLS */}
            {activeData.use_in_tls && (
              <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/20">
                <span className="text-[10px] font-mono text-indigo-400 block mb-1">USE IN TLS</span>
                <p className="text-[10px] text-gray-400 leading-relaxed">{activeData.use_in_tls}</p>
              </div>
            )}

            {/* Visual Analogy */}
            {activeData.visual_analogy && (
              <div className="mt-3 p-3 rounded-lg bg-[#060612] border border-gray-800/50">
                <span className="text-[10px] font-mono text-purple-400 block mb-1">VISUAL ANALOGY</span>
                <p className="text-[11px] text-gray-500 font-mono leading-relaxed">{activeData.visual_analogy}</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comparison Table Toggle */}
      <button
        onClick={() => setShowComparison(!showComparison)}
        className="w-full p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 hover:border-indigo-500/30 transition-all text-center"
      >
        <div className="flex items-center justify-center gap-2">
          <span className="text-sm">📊</span>
          <span className="text-xs font-medium text-gray-400">
            {showComparison ? 'Hide' : 'Show'} Encryption Comparison Table
          </span>
          <span className={`text-gray-600 transition-transform ${showComparison ? 'rotate-180' : ''}`}>▼</span>
        </div>
      </button>

      <AnimatePresence>
        {showComparison && comparison?.comparison_table && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-[#1a1a4e]/60 overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[#0a0a1a]">
                    <th className="p-3 text-left text-[10px] font-mono text-gray-500 border-b border-[#1a1a4e]/60">Aspect</th>
                    <th className="p-3 text-left text-[10px] font-mono text-cyan-400 border-b border-[#1a1a4e]/60">Symmetric</th>
                    <th className="p-3 text-left text-[10px] font-mono text-purple-400 border-b border-[#1a1a4e]/60">Asymmetric</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.comparison_table.map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-[#060612]' : 'bg-[#0a0a1a]'}>
                      <td className="p-3 text-[11px] font-medium text-gray-400 border-b border-[#1a1a4e]/40">{row.aspect}</td>
                      <td className="p-3 text-[11px] text-gray-500 border-b border-[#1a1a4e]/40 border-r border-[#1a1a4e]/40">{row.symmetric}</td>
                      <td className="p-3 text-[11px] text-gray-500 border-b border-[#1a1a4e]/40">{row.asymmetric}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {comparison.why_both_in_tls && (
              <div className="mt-2 p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/20">
                <div className="flex items-start gap-2">
                  <span className="text-sm flex-shrink-0">💡</span>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{comparison.why_both_in_tls}</p>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
