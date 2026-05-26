import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getFTPData } from '../../services/appLayerApi';

/**
 * FTPVisualizer — Interactive FTP file transfer educational visualization.
 */
export default function FTPVisualizer({ onBack }) {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('flow');
  const [activeMode, setActiveMode] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const d = await getFTPData();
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

  const channels = data?.channels || [];
  const modes = data?.transfer_modes || [];
  const flow = data?.flow || [];
  const sftpComparison = data?.comparison_sftp || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-400 font-mono mb-4 transition-colors">
        ← Back to Application Layer
      </button>

      <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">📁 FTP & File Transfer</h1>
      <p className="text-xs text-gray-500 mb-6">File Transfer Protocol — transferring files over networks with control and data channels</p>

      <div className="flex flex-wrap gap-1 mb-6 p-1 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60">
        {[
          { id: 'flow', label: 'FTP Flow', icon: '📁' },
          { id: 'channels', label: 'Channels', icon: '🔗' },
          { id: 'modes', label: 'Transfer Modes', icon: '🔄' },
          { id: 'sftp', label: 'FTP vs SFTP', icon: '⚖️' },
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
        <div className="space-y-2">
          <p className="text-[10px] text-gray-600 font-mono mb-3">Step-by-step FTP file transfer process</p>
          <div className="relative">
            {flow.map((step, i) => (
              <div key={i} className="flex gap-4 pb-3 relative">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-lg border flex items-center justify-center text-sm z-10 ${
                    step.channel === 'control' ? 'bg-indigo-600/20 border-indigo-500/30' : 'bg-green-600/20 border-green-500/30'
                  }`}>
                    {step.icon}
                  </div>
                  {i < flow.length - 1 && <div className="w-px flex-1 bg-gradient-to-b from-indigo-500/20 to-transparent" />}
                </div>
                <div className="flex-1 pb-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] text-gray-700 font-mono">Step {step.step}</span>
                    <span className="text-xs font-semibold text-white">{step.name}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                      step.channel === 'control' ? 'bg-indigo-900/30 text-indigo-400' : 'bg-green-900/30 text-green-400'
                    }`}>
                      {step.channel}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
          {data?.explanation && (
            <div className="mt-2 p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
              <p className="text-[10px] text-gray-500 leading-relaxed">{data.explanation}</p>
            </div>
          )}
        </div>
      )}

      {/* Channels Tab */}
      {activeTab === 'channels' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {channels.map((ch) => (
            <div key={ch.name} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
              <h3 className="text-sm font-semibold text-white mb-2">{ch.name}</h3>
              <p className="text-[10px] text-gray-700 font-mono mb-2">Port {ch.port} ({ch.protocol})</p>
              <p className="text-xs text-gray-400 leading-relaxed">{ch.description}</p>
            </div>
          ))}
        </div>
      )}

      {/* Transfer Modes Tab */}
      {activeTab === 'modes' && (
        <div className="space-y-4">
          <p className="text-[10px] text-gray-600 font-mono mb-1">Active vs Passive FTP — click to compare</p>
          <div className="flex gap-2 mb-4">
            {modes.map((m, i) => (
              <button key={m.mode} onClick={() => setActiveMode(i)}
                className={`px-3 py-2 rounded-lg text-[10px] font-mono transition-all ${
                  i === activeMode ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30' : 'bg-[#0a0a1a] text-gray-500 border border-[#1a1a4e]/60 hover:text-gray-400'
                }`}
              >
                {m.mode} Mode
              </button>
            ))}
          </div>
          {modes[activeMode] && (
            <motion.div key={activeMode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60"
            >
              <h3 className="text-sm font-semibold text-white mb-2">{modes[activeMode].mode} Mode</h3>
              <p className="text-xs text-gray-400 leading-relaxed mb-3">{modes[activeMode].description}</p>
              <div className="space-y-1 mb-3">
                {(modes[activeMode].how_it_works || []).map((step, i) => (
                  <p key={i} className="text-[10px] text-gray-500 font-mono">{i + 1}. {step}</p>
                ))}
              </div>
              <div className="p-3 rounded-lg bg-[#060612] border border-amber-500/20">
                <p className="text-[9px] text-amber-400 font-mono">🔥 {modes[activeMode].firewall_considerations}</p>
              </div>
              <p className="text-[9px] text-gray-600 font-mono mt-2">💡 {modes[activeMode].modern_usage}</p>
            </motion.div>
          )}
        </div>
      )}

      {/* FTP vs SFTP Tab */}
      {activeTab === 'sftp' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">FTP vs SFTP comparison</p>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] font-mono">
              <thead>
                <tr className="border-b border-[#1a1a4e]/60">
                  <th className="text-left py-2 px-3 text-gray-600">Aspect</th>
                  <th className="text-left py-2 px-3 text-gray-400">FTP</th>
                  <th className="text-left py-2 px-3 text-green-400">SFTP</th>
                  <th className="text-left py-2 px-3 text-gray-700">Winner</th>
                </tr>
              </thead>
              <tbody>
                {sftpComparison.map((row, i) => (
                  <tr key={i} className="border-b border-[#1a1a4e]/30 hover:bg-[#0a0a1a]/60 transition-colors">
                    <td className="py-2 px-3 text-gray-400 font-semibold">{row.aspect}</td>
                    <td className="py-2 px-3 text-gray-500">{row.ftp}</td>
                    <td className="py-2 px-3 text-gray-300">{row.sftp}</td>
                    <td className="py-2 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] ${
                        row.winner === 'sftp' ? 'bg-green-900/30 text-green-400' : row.winner === 'ftp' ? 'bg-indigo-900/30 text-indigo-400' : 'bg-gray-900/30 text-gray-500'
                      }`}>
                        {row.winner}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
