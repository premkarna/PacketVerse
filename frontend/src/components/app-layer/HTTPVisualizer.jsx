import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getHTTPData } from '../../services/appLayerApi';

const METHOD_COLORS = {
  GET: 'from-green-500 to-emerald-600',
  POST: 'from-amber-500 to-orange-600',
  PUT: 'from-indigo-500 to-purple-600',
  DELETE: 'from-red-500 to-rose-600',
  PATCH: 'from-violet-500 to-purple-600',
  HEAD: 'from-cyan-500 to-teal-600',
  OPTIONS: 'from-orange-500 to-red-600',
};

/**
 * HTTPVisualizer — Interactive HTTP request/response educational visualizer.
 */
export default function HTTPVisualizer({ onBack }) {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const d = await getHTTPData();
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

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📖' },
    { id: 'methods', label: 'Methods', icon: '🔧' },
    { id: 'status', label: 'Status Codes', icon: '📟' },
    { id: 'headers', label: 'Headers', icon: '📋' },
    { id: 'versions', label: 'Versions', icon: '🔄' },
    { id: 'exchange', label: 'Example Exchange', icon: '💬' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Back button */}
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-400 font-mono mb-4 transition-colors">
        ← Back to Application Layer
      </button>

      <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">🌍 HTTP Protocol</h1>
      <p className="text-xs text-gray-500 mb-6">HyperText Transfer Protocol — the foundation of web communication</p>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-6 p-1 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded text-[10px] font-mono transition-all ${
              activeTab === tab.id ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'text-gray-600 hover:text-gray-400'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && data?.explanation && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            <h3 className="text-sm font-semibold text-white mb-2">What is HTTP?</h3>
            <p className="text-xs text-gray-400 leading-relaxed">{data.explanation.what_is_http}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            <h3 className="text-sm font-semibold text-white mb-2">How It Works</h3>
            <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-line">{data.explanation.how_it_works}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
              <h3 className="text-sm font-semibold text-white mb-2">Request Structure</h3>
              <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-line">{data.explanation.request_structure}</p>
            </div>
            <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
              <h3 className="text-sm font-semibold text-white mb-2">Response Structure</h3>
              <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-line">{data.explanation.response_structure}</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            <h3 className="text-sm font-semibold text-white mb-2">Key Concepts</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(data.explanation.key_concepts || []).map((kc, i) => (
                <div key={i} className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                  <h4 className="text-xs font-semibold text-indigo-300 mb-1">{kc.title}</h4>
                  <p className="text-[10px] text-gray-500 leading-relaxed">{kc.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Methods Tab */}
      {activeTab === 'methods' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">HTTP methods define the action to perform on a resource.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(data?.methods || []).map((method, i) => (
              <motion.button
                key={method.method}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setSelectedMethod(selectedMethod === i ? null : i)}
                className={`text-left p-4 rounded-xl border transition-all ${
                  selectedMethod === i ? 'border-indigo-500/50 bg-indigo-600/10' : 'border-[#1a1a4e]/60 bg-[#0a0a1a] hover:border-[#1a1a4e]'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold text-white bg-gradient-to-r ${METHOD_COLORS[method.method] || 'from-gray-500 to-gray-600'}`}>
                    {method.method}
                  </span>
                  <span className="text-[10px] text-gray-600">
                    {method.is_safe ? '🛡️ Safe' : ''} {method.is_idempotent ? '🔁 Idempotent' : ''}
                  </span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">{method.description}</p>
                {selectedMethod === i && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 pt-3 border-t border-[#1a1a4e]/40">
                    <p className="text-[10px] text-gray-600 mb-2">Use cases:</p>
                    <ul className="space-y-1">
                      {(method.use_cases || []).map((uc, j) => (
                        <li key={j} className="text-[10px] text-gray-500 flex items-center gap-1">
                          <span className="text-gray-700">▸</span> {uc}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Status Codes Tab */}
      {activeTab === 'status' && (
        <div className="space-y-2">
          <p className="text-[10px] text-gray-600 font-mono mb-3">Status codes indicate the result of a request.</p>
          {['informational', 'success', 'redirect', 'client_error', 'server_error'].map((cat) => {
            const codes = (data?.status_codes || []).filter((s) => s.category === cat);
            if (!codes.length) return null;
            return (
              <div key={cat} className="mb-4">
                <h4 className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    cat === 'success' ? 'bg-green-500' : cat === 'redirect' ? 'bg-amber-500' : cat === 'client_error' ? 'bg-red-500' : cat === 'server_error' ? 'bg-rose-500' : 'bg-cyan-500'
                  }`} />
                  {cat.replace('_', ' ')}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {codes.map((sc) => (
                    <div key={sc.code} className="p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono font-bold text-white">{sc.code}</span>
                        <span className="text-[10px] text-gray-400">{sc.message}</span>
                        <span className="ml-auto">{sc.icon}</span>
                      </div>
                      <p className="text-[10px] text-gray-600 leading-relaxed">{sc.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Headers Tab */}
      {activeTab === 'headers' && (
        <div className="space-y-2">
          <p className="text-[10px] text-gray-600 font-mono mb-3">HTTP headers carry metadata about requests and responses.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] font-mono">
              <thead>
                <tr className="text-gray-600 border-b border-[#1a1a4e]/60">
                  <th className="text-left py-2 px-3">Name</th>
                  <th className="text-left py-2 px-3">Value</th>
                  <th className="text-left py-2 px-3">Category</th>
                  <th className="text-left py-2 px-3 hidden sm:table-cell">Description</th>
                </tr>
              </thead>
              <tbody>
                {(data?.common_headers || []).map((h, i) => (
                  <tr key={i} className={`border-b border-[#1a1a4e]/30 hover:bg-[#0a0a1a]/60 transition-colors ${h.is_secure ? 'bg-amber-900/5' : ''}`}>
                    <td className="py-2 px-3 text-indigo-300">{h.is_secure ? '🔒 ' : ''}{h.name}</td>
                    <td className="py-2 px-3 text-gray-500 max-w-[150px] truncate">{h.value}</td>
                    <td className="py-2 px-3"><span className="px-1 py-0.5 rounded bg-[#0a0a1a] text-gray-600">{h.category}</span></td>
                    <td className="py-2 px-3 text-gray-600 hidden sm:table-cell max-w-[200px] truncate">{h.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Versions Tab */}
      {activeTab === 'versions' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">HTTP has evolved significantly since its creation in 1991.</p>
          <div className="relative">
            {(data?.versions || []).map((v, i) => (
              <div key={i} className="flex gap-4 pb-4 relative">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-indigo-500/50 border border-indigo-400 z-10" />
                  {i < (data?.versions?.length || 0) - 1 && <div className="w-px flex-1 bg-gradient-to-b from-indigo-500/30 to-transparent" />}
                </div>
                <div className="flex-1 pb-2">
                  <h3 className="text-sm font-semibold text-white">{v.version}</h3>
                  <p className="text-[10px] text-gray-500 font-mono mb-1">{v.year}</p>
                  <p className="text-xs text-gray-400 leading-relaxed">{v.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Example Exchange Tab */}
      {activeTab === 'exchange' && data?.example_exchange && (
        <div className="space-y-4">
          <p className="text-[10px] text-gray-600 font-mono">A typical HTTP request/response exchange (RTT: {data.example_exchange.rtt_ms}ms)</p>

          {/* Request */}
          <div className="p-4 rounded-xl bg-[#0a0a1a] border border-green-500/30">
            <h3 className="text-xs font-semibold text-green-400 mb-3 flex items-center gap-2">
              <span>📤 Request</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-900/30 text-green-400 font-mono">
                {data.example_exchange.request.method} {data.example_exchange.request.path}
              </span>
            </h3>
            <div className="space-y-1 text-[10px] font-mono">
              <p className="text-gray-600">{data.example_exchange.request.method} {data.example_exchange.request.path} {data.example_exchange.request.version}</p>
              {(data.example_exchange.request.headers || []).map((h, i) => (
                <p key={i} className="text-gray-500">{h.name}: {h.value}</p>
              ))}
              {data.example_exchange.request.body && <p className="text-gray-600 mt-2 border-t border-green-900/30 pt-2">{data.example_exchange.request.body}</p>}
            </div>
          </div>

          {/* Arrow */}
          <div className="flex justify-center text-gray-700 text-lg">↓</div>

          {/* Response */}
          <div className="p-4 rounded-xl bg-[#0a0a1a] border border-indigo-500/30">
            <h3 className="text-xs font-semibold text-indigo-400 mb-3 flex items-center gap-2">
              <span>📥 Response</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-900/30 text-indigo-400 font-mono">
                {data.example_exchange.response.status_code} {data.example_exchange.response.status_text}
              </span>
            </h3>
            <div className="space-y-1 text-[10px] font-mono">
              <p className="text-gray-600">{data.example_exchange.response.version} {data.example_exchange.response.status_code} {data.example_exchange.response.status_text}</p>
              {(data.example_exchange.response.headers || []).map((h, i) => (
                <p key={i} className="text-gray-500">{h.name}: {h.value}</p>
              ))}
              {data.example_exchange.response.body && (
                <pre className="mt-2 p-2 rounded bg-[#060612] border border-indigo-900/30 text-gray-500 text-[9px] overflow-x-auto whitespace-pre-wrap">
                  {data.example_exchange.response.body}
                </pre>
              )}
            </div>
          </div>

          <p className="text-[10px] text-gray-600 font-mono">{data.example_exchange.description}</p>
        </div>
      )}
    </div>
  );
}
