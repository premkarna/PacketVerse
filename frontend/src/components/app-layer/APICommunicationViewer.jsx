import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getAPIData } from '../../services/appLayerApi';

/**
 * APICommunicationViewer — Interactive REST API communication educational viewer.
 */
export default function APICommunicationViewer({ onBack }) {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const d = await getAPIData();
      setData(d);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) return <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
    <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      className="w-10 h-10 border-2 border-indigo-500/40 border-t-indigo-400 rounded-full" />
  </div>;
  if (error) return <div className="p-8 text-red-400 text-xs font-mono">{error}</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-400 font-mono mb-4 transition-colors">
        ← Back to Application Layer
      </button>

      <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">🔌 API Communication</h1>
      <p className="text-xs text-gray-500 mb-6">How applications communicate via REST APIs, JSON, and authentication</p>

      <div className="flex flex-wrap gap-1 mb-6 p-1 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60">
        {[
          { id: 'overview', label: 'API Flow', icon: '📡' },
          { id: 'endpoints', label: 'Endpoints', icon: '🔗' },
          { id: 'rest', label: 'REST Principles', icon: '📋' },
          { id: 'auth', label: 'Authentication', icon: '🔐' },
          { id: 'rate', label: 'Rate Limiting', icon: '⏱️' },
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

      {/* API Flow Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">The lifecycle of an API request</p>
          <div className="relative">
            {(data?.example_flow || []).map((step, i) => (
              <div key={i} className="flex gap-4 pb-3 relative">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 flex items-center justify-center text-xs z-10 font-mono text-gray-500">
                    {step.step}
                  </div>
                  {i < (data?.example_flow?.length || 0) - 1 && <div className="w-px flex-1 bg-gradient-to-b from-indigo-500/20 to-transparent" />}
                </div>
                <div className="flex-1 pb-1">
                  <h3 className="text-xs font-semibold text-white mb-1">{step.name}</h3>
                  <p className="text-[10px] text-gray-400 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
          {data?.json_explanation && (
            <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
              <h3 className="text-xs font-semibold text-indigo-300 mb-2">📄 JSON Format</h3>
              <p className="text-[10px] text-gray-400 leading-relaxed">{data.json_explanation}</p>
            </div>
          )}
        </div>
      )}

      {/* Endpoints Tab */}
      {activeTab === 'endpoints' && (
        <div className="space-y-2">
          <p className="text-[10px] text-gray-600 font-mono mb-3">Common REST API endpoints</p>
          {(data?.endpoints || []).map((ep, i) => (
            <div key={i} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-xs text-gray-500 font-mono">{ep.path}</span>
                    <span className="text-[9px] text-gray-700 font-mono">({ep.category})</span>
                  </div>
                  <p className="text-[10px] text-gray-400 leading-relaxed mb-2">{ep.description}</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {(ep.methods || []).map((m) => (
                      <span key={m} className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                        m === 'GET' ? 'bg-green-900/30 text-green-400' : m === 'POST' ? 'bg-amber-900/30 text-amber-400' :
                        m === 'PUT' ? 'bg-indigo-900/30 text-indigo-400' : m === 'DELETE' ? 'bg-red-900/30 text-red-400' : 'bg-gray-900/30 text-gray-500'
                      }`}>
                        {m}
                      </span>
                    ))}
                    {ep.auth_required && <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-900/20 text-amber-500 font-mono">🔒 Auth</span>}
                    {ep.rate_limited && <span className="text-[9px] px-1.5 py-0.5 rounded bg-orange-900/20 text-orange-500 font-mono">⏱️ Rate Limited</span>}
                  </div>
                  {ep.example_response && (
                    <pre className="mt-2 p-2 rounded bg-[#060612] border border-[#1a1a4e]/40 text-[9px] text-gray-600 font-mono overflow-x-auto">
                      {ep.example_response}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* REST Principles Tab */}
      {activeTab === 'rest' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">Core REST architectural principles</p>
          <div className="grid grid-cols-1 gap-3">
            {(data?.rest_principles || []).map((pr, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
                <h3 className="text-xs font-semibold text-white mb-1">{pr.principle}</h3>
                <p className="text-[10px] text-gray-400 leading-relaxed mb-2">{pr.description}</p>
                <p className="text-[9px] text-gray-600 font-mono">💡 {pr.benefit}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Auth Tab */}
      {activeTab === 'auth' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">API authentication methods</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(data?.auth_methods || []).map((auth, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
                <h3 className="text-xs font-semibold text-white mb-1">{auth.method}</h3>
                <p className="text-[9px] text-gray-500 font-mono mb-2">{auth.style}</p>
                <p className="text-[10px] text-gray-400 leading-relaxed mb-2">{auth.description}</p>
                <div className="flex gap-2 mb-2">
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                    auth.complexity === 'Low' ? 'bg-green-900/30 text-green-400' : auth.complexity === 'Medium' ? 'bg-amber-900/30 text-amber-400' : 'bg-red-900/30 text-red-400'
                  }`}>
                    {auth.complexity} complexity
                  </span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                    auth.security === 'Very High' || auth.security === 'High' ? 'bg-green-900/30 text-green-400' : auth.security === 'Medium' ? 'bg-amber-900/30 text-amber-400' : 'bg-red-900/30 text-red-400'
                  }`}>
                    {auth.security} security
                  </span>
                </div>
                <p className="text-[9px] text-gray-600 font-mono">💡 {auth.use_cases}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rate Limiting Tab */}
      {activeTab === 'rate' && data?.rate_limiting_explanation && (
        <div className="p-5 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
          <h3 className="text-sm font-semibold text-white mb-2">⏱️ Rate Limiting</h3>
          <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-line">{data.rate_limiting_explanation}</p>
        </div>
      )}
    </div>
  );
}
