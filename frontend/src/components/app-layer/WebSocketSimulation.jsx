import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { getWebSocketData } from '../../services/appLayerApi';

/**
 * WebSocketSimulation — Interactive WebSocket real-time communication visualization.
 * Shows persistent bidirectional message flow with connection states.
 */
export default function WebSocketSimulation({ onBack }) {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('messages');
  const [visibleMessages, setVisibleMessages] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const intervalRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const d = await getWebSocketData();
      setData(d);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleConnection = () => {
    if (!isConnected) {
      setIsConnected(true);
      setVisibleMessages(0);
      setIsStreaming(true);
      let count = 0;
      const msgs = data?.messages || [];
      intervalRef.current = setInterval(() => {
        if (count < msgs.length) {
          setVisibleMessages(count + 1);
          count++;
        } else {
          clearInterval(intervalRef.current);
          setIsStreaming(false);
        }
      }, 300);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setIsConnected(false);
      setIsStreaming(false);
      setVisibleMessages(0);
    }
  };

  if (isLoading) return <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center">
    <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
      className="w-10 h-10 border-2 border-indigo-500/40 border-t-indigo-400 rounded-full" />
  </div>;
  if (error) return <div className="p-8 text-red-400 text-xs font-mono">{error}</div>;

  const states = data?.states || [];
  const messages = data?.messages || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-400 font-mono mb-4 transition-colors">
        ← Back to Application Layer
      </button>

      <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">⚡ WebSocket Communication</h1>
      <p className="text-xs text-gray-500 mb-6">Real-time bidirectional communication over persistent connections</p>

      <div className="flex flex-wrap gap-1 mb-6 p-1 rounded-lg bg-[#0a0a1a] border border-[#1a1a4e]/60">
        {[
          { id: 'messages', label: 'Live Simulation', icon: '⚡' },
          { id: 'states', label: 'Connection States', icon: '🔌' },
          { id: 'use-cases', label: 'Use Cases', icon: '💡' },
          { id: 'comparison', label: 'vs HTTP', icon: '⚖️' },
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

      {/* Live Simulation Tab */}
      {activeTab === 'messages' && (
        <div className="space-y-4">
          {/* Connection controls */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleConnection}
              disabled={isStreaming}
              className={`px-4 py-2 rounded-lg text-[10px] font-mono transition-all ${
                isConnected ? 'bg-red-600/20 text-red-400 border border-red-500/30' : 'bg-green-600/20 text-green-400 border border-green-500/30 hover:bg-green-600/30'
              }`}
            >
              {isConnected ? (isStreaming ? '⏳ Streaming...' : '🔌 Disconnect') : '🔗 Connect'}
            </button>
            {isConnected && (
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="w-2 h-2 rounded-full bg-green-500"
                />
                <span className="text-[9px] text-green-400 font-mono">
                  {isStreaming ? 'Receiving messages...' : `${visibleMessages} messages received`}
                </span>
              </div>
            )}
          </div>

          {/* Connection info */}
          {data?.description && (
            <p className="text-[10px] text-gray-600 font-mono">{data.description}</p>
          )}

          {/* Message stream */}
          <div className="min-h-[300px] max-h-[400px] overflow-y-auto p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
            {!isConnected && visibleMessages === 0 ? (
              <div className="flex items-center justify-center h-[250px] text-gray-700">
                <div className="text-center">
                  <span className="text-3xl block mb-2">🔌</span>
                  <p className="text-xs font-mono">Click Connect to start the WebSocket stream</p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {messages.slice(0, visibleMessages).map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: msg.direction === 'client_to_server' ? -20 : 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex ${msg.direction === 'client_to_server' ? 'justify-start' : 'justify-end'}`}
                  >
                    <div className={`max-w-[80%] p-3 rounded-xl ${
                      msg.direction === 'client_to_server'
                        ? 'bg-indigo-600/10 border border-indigo-500/20'
                        : 'bg-green-600/10 border border-green-500/20'
                    }`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[9px] text-gray-700 font-mono">
                          {msg.direction === 'client_to_server' ? '📤 Client' : '📥 Server'}
                        </span>
                        <span className="text-[8px] text-gray-700 font-mono">
                          ({msg.message_type}, {msg.size_bytes}B)
                        </span>
                      </div>
                      <p className="text-xs text-gray-300">"{msg.payload}"</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Stats */}
          {visibleMessages > 0 && (
            <div className="flex items-center gap-3 text-[9px] text-gray-700 font-mono">
              <span>📊 {visibleMessages} messages</span>
              <span>⏱️ ~{data?.duration_ms || 0}ms total</span>
            </div>
          )}
        </div>
      )}

      {/* Connection States Tab */}
      {activeTab === 'states' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">WebSocket connection lifecycle states</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {states.map((st) => (
              <div key={st.state} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{st.icon}</span>
                  <h3 className="text-xs font-semibold capitalize text-white">{st.state}</h3>
                </div>
                <p className="text-[10px] text-gray-400 leading-relaxed mb-2">{st.description}</p>
                <p className="text-[9px] text-gray-700 font-mono">⏱️ {st.duration_ms}ms</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Use Cases Tab */}
      {activeTab === 'use-cases' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">Where WebSockets shine — real-time applications</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(data?.use_cases || []).map((uc, i) => (
              <div key={i} className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
                <span className="text-xl block mb-2">{uc.icon}</span>
                <h3 className="text-xs font-semibold text-white mb-1">{uc.use_case}</h3>
                <p className="text-[9px] text-gray-500 font-mono mb-1">{uc.protocol}</p>
                <p className="text-[9px] text-gray-600">{uc.requirement}</p>
                <p className="text-[9px] text-gray-700 mt-1">Example: {uc.example}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* vs HTTP Tab */}
      {activeTab === 'comparison' && (
        <div className="space-y-3">
          <p className="text-[10px] text-gray-600 font-mono mb-3">WebSocket vs HTTP — key differences</p>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] font-mono">
              <thead>
                <tr className="border-b border-[#1a1a4e]/60">
                  <th className="text-left py-2 px-3 text-gray-600">Aspect</th>
                  <th className="text-left py-2 px-3 text-cyan-400">WebSocket</th>
                  <th className="text-left py-2 px-3 text-gray-400">HTTP</th>
                </tr>
              </thead>
              <tbody>
                {(data?.comparison_http || []).map((row, i) => (
                  <tr key={i} className="border-b border-[#1a1a4e]/30 hover:bg-[#0a0a1a]/60 transition-colors">
                    <td className="py-2 px-3 text-gray-400 font-semibold">{row.aspect}</td>
                    <td className="py-2 px-3 text-gray-200">{row.websocket}</td>
                    <td className="py-2 px-3 text-gray-500">{row.http}</td>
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
