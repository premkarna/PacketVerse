import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getDNSRecordsData } from '../../services/appLayerApi';

/**
 * DNSDeepDive — Interactive DNS record types, query types, and caching explorer.
 */
export default function DNSDeepDive({ onBack }) {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('records');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const d = await getDNSRecordsData();
      setData(d);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-10 h-10 border-2 border-indigo-500/40 border-t-indigo-400 rounded-full" />
      </div>
    );
  }
  if (error) return <div className="p-8 text-red-400 text-xs font-mono">{error}</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-400 font-mono mb-4 transition-colors">
        ← Back to Application Layer
      </button>

      <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">🌐 DNS Records & Query Types</h1>
      <p className="text-xs text-gray-500 mb-6">Deep dive into DNS record types, query resolution, and caching infrastructure</p>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-6 p-1 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60">
        {[
          { id: 'records', label: 'Record Types', icon: '📝' },
          { id: 'queries', label: 'Query Types', icon: '🔍' },
          { id: 'caching', label: 'Caching', icon: '💾' },
          { id: 'dnssec', label: 'DNSSEC', icon: '🔒' },
        ].map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded text-[10px] font-mono transition-all ${
              activeTab === tab.id ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'text-gray-600 hover:text-gray-400'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Record Types Tab */}
      {activeTab === 'records' && (
        <div className="space-y-2">
          <p className="text-[10px] text-gray-600 font-mono mb-3">DNS record types — each serves a specific purpose in domain resolution</p>
          <div className="grid grid-cols-1 gap-2">
            {(data?.record_types || []).map((record, i) => (
              <motion.div
                key={record.type_name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl">{record.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-xs font-mono font-bold text-white">{record.type_name}</span>
                      <span className="text-[10px] text-gray-500 font-mono">— {record.full_name}</span>
                      {record.ttl_typical && (
                        <span className="text-[9px] text-gray-700 font-mono ml-auto">⏱️ {record.ttl_typical}</span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400 leading-relaxed mb-1">{record.purpose}</p>
                    <div className="p-2 rounded bg-[#060612] border border-[#1a1a4e]/40">
                      <code className="text-[9px] text-gray-500 font-mono">{record.example}</code>
                    </div>
                    {record.use_case && (
                      <p className="text-[9px] text-gray-700 mt-1">💡 {record.use_case}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Query Types Tab */}
      {activeTab === 'queries' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">Recursive vs Iterative DNS queries</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(data?.query_types || []).map((qt) => (
              <div key={qt.query_type} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
                <h3 className="text-sm font-semibold text-white mb-2">{qt.query_type}</h3>
                <p className="text-xs text-gray-400 leading-relaxed mb-3">{qt.description}</p>
                <div className="space-y-1 mb-3">
                  {(qt.flow || []).map((step, i) => (
                    <p key={i} className="text-[9px] text-gray-500 font-mono">{step}</p>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 rounded bg-green-900/10 border border-green-900/30">
                    <p className="text-[9px] text-green-400 font-mono">✅ Advantage</p>
                    <p className="text-[9px] text-gray-500">{qt.advantage}</p>
                  </div>
                  <div className="p-2 rounded bg-red-900/10 border border-red-900/30">
                    <p className="text-[9px] text-red-400 font-mono">⚠️ Disadvantage</p>
                    <p className="text-[9px] text-gray-500">{qt.disadvantage}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Caching Tab */}
      {activeTab === 'caching' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">DNS caching happens at multiple levels to speed up resolution</p>
          <div className="relative">
            {(data?.caching_levels || []).map((cl, i) => (
              <div key={cl.level} className="flex gap-4 pb-4 relative">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full z-10 ${
                    i === 0 ? 'bg-green-500' : i === 4 ? 'bg-purple-500' : 'bg-indigo-500'
                  } border border-indigo-400`} />
                  {i < (data?.caching_levels?.length || 0) - 1 && <div className="w-px flex-1 bg-gradient-to-b from-indigo-500/30 to-transparent" />}
                </div>
                <div className="flex-1 pb-2">
                  <h3 className="text-xs font-semibold text-white mb-1">{cl.level}</h3>
                  <p className="text-[10px] text-gray-400 leading-relaxed mb-1">{cl.description}</p>
                  <div className="flex gap-2">
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#060612] text-gray-600 font-mono">⏱️ {cl.ttl_range}</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-green-900/20 text-green-400 font-mono">💡 {cl.benefit}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {data?.propagation_explanation && (
            <div className="mt-4 p-4 rounded-xl bg-[#0a0a1a] border border-amber-500/20">
              <h3 className="text-xs font-semibold text-amber-400 mb-2">🔄 DNS Propagation</h3>
              <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-line">{data.propagation_explanation}</p>
            </div>
          )}
        </div>
      )}

      {/* DNSSEC Tab */}
      {activeTab === 'dnssec' && data?.dnssec_explanation && (
        <div className="p-5 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
          <h3 className="text-sm font-semibold text-white mb-2">🔒 DNSSEC — DNS Security Extensions</h3>
          <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-line">{data.dnssec_explanation}</p>
        </div>
      )}
    </div>
  );
}
