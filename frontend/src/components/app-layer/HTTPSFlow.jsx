import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getHTTPSData } from '../../services/appLayerApi';

/**
 * HTTPSFlow — Interactive HTTPS/TLS educational flow visualization.
 */
export default function HTTPSFlow({ onBack }) {
  const [data, setData] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [activeTab, setActiveTab] = useState('flow');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const d = await getHTTPSData();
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

  const steps = data?.flow_steps || [];
  const comparisons = data?.http_vs_https || [];
  const benefits = data?.security_benefits || [];
  const indicators = data?.browser_indicators || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-400 font-mono mb-4 transition-colors">
        ← Back to Application Layer
      </button>

      <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">🔒 HTTPS & Secure Web</h1>
      <p className="text-xs text-gray-500 mb-6">HTTP over TLS — encrypted, authenticated, and integrity-protected web communication</p>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-6 p-1 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60">
        {[
          { id: 'flow', label: 'HTTPS Flow', icon: '🔒' },
          { id: 'comparison', label: 'HTTP vs HTTPS', icon: '⚖️' },
          { id: 'benefits', label: 'Security Benefits', icon: '🛡️' },
          { id: 'indicators', label: 'Browser Indicators', icon: '🔍' },
          { id: 'hsts', label: 'HSTS', icon: '🔐' },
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

      {/* Flow Tab */}
      {activeTab === 'flow' && (
        <div className="space-y-4">
          <p className="text-[10px] text-gray-600 font-mono">Step-by-step HTTPS connection flow — from URL entry to secure page render</p>

          {/* Step indicator */}
          <div className="flex gap-1 mb-4 overflow-x-auto pb-2">
            {steps.map((_, i) => (
              <button key={i} onClick={() => setActiveStep(i)}
                className={`flex-shrink-0 w-8 h-8 rounded-lg text-[10px] font-mono transition-all ${
                  i === activeStep ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40' : 'bg-[#0a0a1a] text-gray-600 border border-[#1a1a4e]/60 hover:border-gray-700'
                } ${i < activeStep ? 'opacity-50' : ''}`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {/* Current step */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-5 rounded-xl bg-[#0a0a1a] border border-indigo-500/20"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600/20 to-cyan-600/20 border border-indigo-500/30 flex items-center justify-center text-2xl flex-shrink-0">
                  {steps[activeStep]?.icon || '🔒'}
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-white mb-1">{steps[activeStep]?.name}</h3>
                  <p className="text-xs text-gray-400 leading-relaxed mb-3">{steps[activeStep]?.description}</p>
                  <div className="p-3 rounded-lg bg-[#060612] border border-amber-500/20">
                    <p className="text-[10px] text-amber-400 font-mono">🔒 {steps[activeStep]?.security_note}</p>
                  </div>
                  {steps[activeStep]?.protocol_layer && (
                    <p className="text-[9px] text-gray-700 font-mono mt-2">Layer: {steps[activeStep].protocol_layer}</p>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Progress bar */}
          <div className="w-full h-1 rounded-full bg-[#0a0a1a] overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
              initial={{ width: '0%' }}
              animate={{ width: `${((activeStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <p className="text-[10px] text-gray-700 font-mono text-center">Step {activeStep + 1} of {steps.length}</p>
        </div>
      )}

      {/* Comparison Tab */}
      {activeTab === 'comparison' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">HTTP vs HTTPS — side by side comparison</p>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] font-mono">
              <thead>
                <tr className="border-b border-[#1a1a4e]/60">
                  <th className="text-left py-2 px-3 text-gray-600">Aspect</th>
                  <th className="text-left py-2 px-3 text-red-400">HTTP</th>
                  <th className="text-left py-2 px-3 text-green-400">HTTPS</th>
                  <th className="text-left py-2 px-3 text-gray-700">Winner</th>
                </tr>
              </thead>
              <tbody>
                {comparisons.map((c, i) => (
                  <tr key={i} className="border-b border-[#1a1a4e]/30 hover:bg-[#0a0a1a]/60 transition-colors">
                    <td className="py-2 px-3 text-gray-400 font-semibold">{c.aspect}</td>
                    <td className="py-2 px-3 text-gray-500">{c.http}</td>
                    <td className="py-2 px-3 text-gray-300">{c.https}</td>
                    <td className="py-2 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] ${
                        c.advantage === 'https' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
                      }`}>
                        {c.advantage}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Benefits Tab */}
      {activeTab === 'benefits' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">Why HTTPS matters — security benefits of encryption</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {benefits.map((b, i) => (
              <motion.div
                key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
              >
                <span className="text-2xl block mb-2">{b.icon}</span>
                <h3 className="text-xs font-semibold text-white mb-1">{b.benefit}</h3>
                <p className="text-[10px] text-gray-500 leading-relaxed">{b.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Browser Indicators Tab */}
      {activeTab === 'indicators' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">How browsers indicate connection security to users</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {indicators.map((ind, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
                <h3 className="text-xs font-semibold text-white mb-1">{ind.indicator}</h3>
                <p className="text-[10px] text-gray-500 leading-relaxed mb-2">{ind.meaning}</p>
                <p className="text-[9px] text-gray-700 font-mono">📍 {ind.location}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HSTS Tab */}
      {activeTab === 'hsts' && data?.hsts_explanation && (
        <div className="p-5 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
          <h3 className="text-sm font-semibold text-white mb-2">🔐 HSTS — HTTP Strict Transport Security</h3>
          <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-line">{data.hsts_explanation}</p>
        </div>
      )}
    </div>
  );
}
