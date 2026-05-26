import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getCDNData } from '../../services/appLayerApi';

/**
 * CDNVisualizer — Interactive CDN and load balancing educational visualization.
 */
export default function CDNVisualizer({ onBack }) {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedNode, setSelectedNode] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const d = await getCDNData();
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

  const edgeNodes = data?.edge_nodes || [];
  const requestFlow = data?.request_flow || [];
  const benefits = data?.benefits || [];
  const providers = data?.providers || [];
  const loadBalancingTypes = data?.load_balancing_types || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-400 font-mono mb-4 transition-colors">
        ← Back to Application Layer
      </button>

      <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">⚡ CDN & Load Balancing</h1>
      <p className="text-xs text-gray-500 mb-6">Content Delivery Networks, edge caching, and traffic distribution</p>

      <div className="flex flex-wrap gap-1 mb-6 p-1 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60">
        {[
          { id: 'overview', label: 'How CDN Works', icon: '🌍' },
          { id: 'flow', label: 'Request Flow', icon: '📡' },
          { id: 'edges', label: 'Edge Nodes', icon: '📍' },
          { id: 'benefits', label: 'Benefits', icon: '✅' },
          { id: 'lb', label: 'Load Balancing', icon: '⚖️' },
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

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            <h3 className="text-sm font-semibold text-white mb-2">What is a CDN?</h3>
            <p className="text-xs text-gray-400 leading-relaxed">{data?.what_is_cdn}</p>
          </div>
          <div className="p-5 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            <h3 className="text-sm font-semibold text-white mb-2">How CDNs Work</h3>
            <p className="text-xs text-gray-400 leading-relaxed">{data?.how_cdn_works}</p>
          </div>
          {data?.reverse_proxy_explanation && (
            <div className="p-5 rounded-xl bg-[#0a0a1a] border border-amber-500/20">
              <h3 className="text-sm font-semibold text-amber-400 mb-2">🔄 Reverse Proxy</h3>
              <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-line">{data.reverse_proxy_explanation}</p>
            </div>
          )}
        </div>
      )}

      {/* Request Flow Tab */}
      {activeTab === 'flow' && (
        <div className="space-y-2">
          <p className="text-[10px] text-gray-600 font-mono mb-3">How a user's request travels through a CDN</p>
          <div className="relative">
            {requestFlow.map((step, i) => (
              <div key={i} className="flex gap-4 pb-3 relative">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60 flex items-center justify-center text-sm z-10">
                    {step.icon}
                  </div>
                  {i < requestFlow.length - 1 && <div className="w-px flex-1 bg-gradient-to-b from-indigo-500/20 to-transparent" />}
                </div>
                <div className="flex-1 pb-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] text-gray-700 font-mono">Step {step.step}</span>
                    <h3 className="text-xs font-semibold text-white">{step.name}</h3>
                  </div>
                  <p className="text-[10px] text-gray-400 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
          {/* Providers */}
          <div className="mt-4 p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            <h3 className="text-xs font-semibold text-white mb-3">CDN Providers</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {providers.map((p, i) => (
                <div key={i} className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
                  <h4 className="text-xs font-semibold text-indigo-300 mb-1">{p.provider}</h4>
                  <p className="text-[9px] text-gray-500 font-mono">{p.market_share} market share</p>
                  <p className="text-[9px] text-gray-600">Key: {p.key_strength}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Edge Nodes Tab */}
      {activeTab === 'edges' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">Global CDN edge node locations — click for details</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {edgeNodes.map((node, i) => (
              <motion.button
                key={node.location}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => setSelectedNode(selectedNode === i ? null : i)}
                className={`text-left p-4 rounded-xl border transition-all ${
                  selectedNode === i ? 'border-indigo-500/50 bg-indigo-600/10' : 'border-[#1a1a4e]/60 bg-[#0a0a1a] hover:border-[#1a1a4e]'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-2 h-2 rounded-full ${node.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                  <h3 className="text-xs font-semibold text-white">{node.location}</h3>
                </div>
                <p className="text-[9px] text-gray-700 font-mono">{node.region}</p>
                {selectedNode === i && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-2 pt-2 border-t border-[#1a1a4e]/40 space-y-1">
                    <p className="text-[9px] text-gray-500 font-mono">IP: {node.ip_range}</p>
                    <p className="text-[9px] text-gray-500 font-mono">Latency: {node.latency_ms}ms</p>
                    <p className="text-[9px] text-gray-500 font-mono capitalize">Status: {node.status}</p>
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Benefits Tab */}
      {activeTab === 'benefits' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">Why use a CDN — key benefits</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {benefits.map((b, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
                <span className="text-xl block mb-2">{b.icon}</span>
                <h3 className="text-xs font-semibold text-white mb-1">{b.benefit}</h3>
                <p className="text-[10px] text-gray-400 leading-relaxed">{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Load Balancing Tab */}
      {activeTab === 'lb' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">Load balancing strategies for distributing traffic</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {loadBalancingTypes.map((lb, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{lb.icon}</span>
                  <h3 className="text-xs font-semibold text-white">{lb.type}</h3>
                </div>
                <p className="text-[10px] text-gray-400 leading-relaxed mb-2">{lb.description}</p>
                <p className="text-[9px] text-gray-600 font-mono">💡 {lb.use_case}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
