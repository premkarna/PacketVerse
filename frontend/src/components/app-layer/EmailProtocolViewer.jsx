import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getEmailData } from '../../services/appLayerApi';

/**
 * EmailProtocolViewer — Interactive email protocol visualization (SMTP, POP3, IMAP).
 */
export default function EmailProtocolViewer({ onBack }) {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('delivery');
  const [activeProtocol, setActiveProtocol] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const d = await getEmailData();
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

  const servers = data?.servers || [];
  const deliverySteps = data?.delivery_flow?.steps || [];
  const explanation = data?.explanation;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-400 font-mono mb-4 transition-colors">
        ← Back to Application Layer
      </button>

      <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">📧 Email Protocols</h1>
      <p className="text-xs text-gray-500 mb-6">SMTP, POP3, and IMAP — how email delivery works from sender to recipient</p>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-6 p-1 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60">
        {[
          { id: 'delivery', label: 'Delivery Flow', icon: '📨' },
          { id: 'protocols', label: 'Protocols', icon: '🔌' },
          { id: 'comparison', label: 'SMTP vs POP3 vs IMAP', icon: '⚖️' },
          { id: 'security', label: 'Email Security', icon: '🔒' },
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

      {/* Delivery Flow Tab */}
      {activeTab === 'delivery' && (
        <div className="space-y-2">
          <p className="text-[10px] text-gray-600 font-mono mb-3">End-to-end email delivery lifecycle</p>
          <div className="relative">
            {deliverySteps.map((step, i) => (
              <div key={i} className="flex gap-4 pb-3 relative">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600/20 to-cyan-600/20 border border-indigo-500/30 flex items-center justify-center text-sm z-10">
                    {step.icon}
                  </div>
                  {i < deliverySteps.length - 1 && <div className="w-px flex-1 bg-gradient-to-b from-indigo-500/20 to-transparent" />}
                </div>
                <div className="flex-1 pb-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] text-gray-700 font-mono">Step {step.step}</span>
                    <span className="text-xs font-semibold text-white">{step.name}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                      step.protocol === 'smtp' ? 'bg-indigo-900/30 text-indigo-400' : 'bg-cyan-900/30 text-cyan-400'
                    }`}>
                      {step.protocol.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
          {data?.delivery_flow?.summary && (
            <div className="mt-2 p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
              <p className="text-[10px] text-gray-500 leading-relaxed">{data.delivery_flow.summary}</p>
            </div>
          )}
        </div>
      )}

      {/* Protocols Tab */}
      {activeTab === 'protocols' && (
        <div className="space-y-4">
          <p className="text-[10px] text-gray-600 font-mono mb-1">Click a protocol to see its detailed flow</p>

          {/* Protocol selector */}
          <div className="flex gap-2 mb-4">
            {servers.map((s, i) => (
              <button key={s.protocol} onClick={() => setActiveProtocol(i)}
                className={`px-3 py-2 rounded-lg text-[10px] font-mono transition-all ${
                  i === activeProtocol ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'bg-[#0a0a1a] text-gray-500 border border-[#1a1a4e]/60 hover:text-gray-400'
                }`}
              >
                {s.icon} {s.full_name}
              </button>
            ))}
          </div>

          {/* Protocol detail */}
          {servers[activeProtocol] && (
            <motion.div
              key={activeProtocol}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
            >
              <h3 className="text-sm font-semibold text-white mb-2">{servers[activeProtocol].icon} {servers[activeProtocol].full_name}</h3>
              <p className="text-xs text-gray-400 leading-relaxed mb-3">{servers[activeProtocol].description}</p>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <div className="p-2 rounded bg-[#060612] border border-[#1a1a4e]/40">
                  <p className="text-[9px] text-gray-700 font-mono">Default Port</p>
                  <p className="text-xs text-gray-300 font-mono">{servers[activeProtocol].default_port}</p>
                </div>
                <div className="p-2 rounded bg-[#060612] border border-[#1a1a4e]/40">
                  <p className="text-[9px] text-gray-700 font-mono">Encrypted Port</p>
                  <p className="text-xs text-green-400 font-mono">{servers[activeProtocol].encrypted_port} (TLS)</p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[9px] text-gray-700 font-mono mb-1">Flow:</p>
                {(servers[activeProtocol].flow_steps || []).map((step, i) => (
                  <p key={i} className="text-[10px] text-gray-500 font-mono">{step}</p>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Comparison Tab */}
      {activeTab === 'comparison' && explanation && (
        <div className="space-y-4">
          <p className="text-[10px] text-gray-600 font-mono mb-3">Comparing the three email protocols</p>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] font-mono">
              <thead>
                <tr className="border-b border-[#1a1a4e]/60">
                  <th className="text-left py-2 px-3 text-gray-600">Protocol</th>
                  <th className="text-left py-2 px-3 text-gray-600">Function</th>
                  <th className="text-left py-2 px-3 text-gray-600">Port</th>
                  <th className="text-left py-2 px-3 text-gray-600">Encrypted</th>
                  <th className="text-left py-2 px-3 text-gray-600 hidden sm:table-cell">Storage</th>
                  <th className="text-left py-2 px-3 text-gray-600 hidden sm:table-cell">Use Case</th>
                </tr>
              </thead>
              <tbody>
                {(explanation.smtp_vs_pop3_vs_imap || []).map((row, i) => (
                  <tr key={i} className="border-b border-[#1a1a4e]/30 hover:bg-[#0a0a1a]/60 transition-colors">
                    <td className="py-2 px-3">
                      <span className={`text-xs font-bold ${
                        row.protocol === 'SMTP' ? 'text-indigo-400' : row.protocol === 'POP3' ? 'text-green-400' : 'text-cyan-400'
                      }`}>
                        {row.protocol}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-gray-400">{row.function}</td>
                    <td className="py-2 px-3 text-gray-500">{row.port}</td>
                    <td className="py-2 px-3 text-gray-500">{row.encrypted_port}</td>
                    <td className="py-2 px-3 text-gray-500 hidden sm:table-cell">{row.storage}</td>
                    <td className="py-2 px-3 text-gray-500 hidden sm:table-cell max-w-[150px] truncate">{row.use_case}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            {[
              { title: 'SMTP — Sending', content: explanation.how_smtp_works, color: 'indigo' },
              { title: 'POP3 — Receiving', content: explanation.how_pop3_works, color: 'green' },
              { title: 'IMAP — Syncing', content: explanation.how_imap_works, color: 'cyan' },
            ].map((item, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
                <h3 className={`text-xs font-semibold text-${item.color}-400 mb-2`}>{item.title}</h3>
                <p className="text-[10px] text-gray-400 leading-relaxed">{item.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && explanation && (
        <div className="p-5 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
          <h3 className="text-sm font-semibold text-white mb-2">🔒 Email Security</h3>
          <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-line">{explanation.email_security}</p>
        </div>
      )}
    </div>
  );
}
