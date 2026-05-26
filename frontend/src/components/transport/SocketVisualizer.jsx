import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getSocketPair, getSocketInfo } from '../../services/transportApi';

/**
 * SocketVisualizer — Visualizes socket pairs (IP:Port combinations) and
 * how they uniquely identify TCP connections.
 */
export default function SocketVisualizer() {
  const [socketPair, setSocketPair] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeConnection, setActiveConnection] = useState(0);

  useEffect(() => {
    let mounted = true;
    getSocketPair()
      .then((s) => { if (mounted) setSocketPair(s); })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600 font-mono text-xs">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block text-xl mb-2">🔄</motion.div>
        <p>Loading socket data...</p>
      </div>
    );
  }

  if (!socketPair) return null;

  const { client, server, protocol, state, application } = socketPair;

  return (
    <div className="space-y-6">
      {/* Socket Pair Visualization */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-200 mb-3">🔗 Socket Pair — IP:Port Combination</h3>

        <div className="relative rounded-lg bg-[#060612] border border-[#1a1a4e]/40 p-6 min-h-[200px]">
          {/* Connection label */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2">
            <span className="px-2 py-0.5 rounded-full text-[8px] font-mono bg-green-500/10 border border-green-500/30 text-green-400">
              🔗 {protocol.toUpperCase()} — {state}
            </span>
          </div>

          {/* Client Socket */}
          <div className="absolute left-6 top-1/2 -translate-y-1/2">
            <motion.div
              className="flex flex-col items-center"
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-indigo-600/30 to-indigo-800/30 border-2 border-indigo-500/50 flex items-center justify-center mb-2 shadow-lg shadow-indigo-500/10">
                <span className="text-2xl">💻</span>
              </div>
              <div className="text-center">
                <div className="px-2 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/30">
                  <span className="text-[10px] font-bold font-mono text-indigo-300">{client.socket_tuple}</span>
                </div>
                <span className="text-[8px] text-gray-600 mt-1 block">{client.label}</span>
              </div>
            </motion.div>
          </div>

          {/* 4-Tuple breakdown */}
          <div className="flex items-center justify-center h-full">
            <motion.div
              className="px-4 py-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 text-center"
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <div className="text-[8px] text-gray-600 font-mono mb-1">Connection 4-Tuple</div>
              <div className="space-y-0.5">
                <div className="text-[9px] font-mono">
                  <span className="text-indigo-400">{client.ip_address}</span>
                  <span className="text-gray-700">:</span>
                  <span className="text-indigo-300">{client.port}</span>
                  <span className="text-gray-700"> → </span>
                  <span className="text-green-400">{server.ip_address}</span>
                  <span className="text-gray-700">:</span>
                  <span className="text-green-300">{server.port}</span>
                </div>
                <div className="text-[7px] text-gray-700 font-mono">
                  (src IP, src port, dst IP, dst port)
                </div>
              </div>
            </motion.div>
          </div>

          {/* Server Socket */}
          <div className="absolute right-6 top-1/2 -translate-y-1/2">
            <motion.div
              className="flex flex-col items-center"
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            >
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-green-600/30 to-emerald-800/30 border-2 border-green-500/50 flex items-center justify-center mb-2 shadow-lg shadow-green-500/10">
                <span className="text-2xl">🖥️</span>
              </div>
              <div className="text-center">
                <div className="px-2 py-1 rounded-lg bg-green-500/10 border border-green-500/30">
                  <span className="text-[10px] font-bold font-mono text-green-300">{server.socket_tuple}</span>
                </div>
                <span className="text-[8px] text-gray-600 mt-1 block">{server.label}</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-4">
          <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
            <span className="text-[9px] text-gray-500 block mb-1">Client Socket</span>
            <span className="text-xs font-bold font-mono text-indigo-400">{client.ip_address}:{client.port}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
            <span className="text-[9px] text-gray-500 block mb-1">Server Socket</span>
            <span className="text-xs font-bold font-mono text-green-400">{server.ip_address}:{server.port}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
            <span className="text-[9px] text-gray-500 block mb-1">Application</span>
            <span className="text-xs font-bold font-mono text-amber-400">{application}</span>
          </div>
        </div>
      </div>

      {/* Key concept explanation */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
        <h4 className="text-xs font-semibold text-gray-200 mb-2">💡 Key Concept: The 4-Tuple</h4>
        <p className="text-[9px] text-gray-500 leading-relaxed mb-2">
          Every TCP connection is uniquely identified by a <span className="text-indigo-400">4-tuple</span>:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-3">
          {[
            { label: 'Source IP', value: client.ip_address, color: 'text-indigo-400' },
            { label: 'Source Port', value: client.port, color: 'text-indigo-300' },
            { label: 'Dest IP', value: server.ip_address, color: 'text-green-400' },
            { label: 'Dest Port', value: server.port, color: 'text-green-300' },
          ].map((item, i) => (
            <div key={i} className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
              <span className={`text-[10px] font-bold font-mono ${item.color}`}>{item.value}</span>
              <span className="text-[7px] text-gray-600 block mt-0.5">{item.label}</span>
            </div>
          ))}
        </div>
        <p className="text-[9px] text-gray-500 leading-relaxed">
          No two connections on the internet can have the same 4-tuple simultaneously.
          This is how the operating system demultiplexes incoming data to the correct
          application — every packet matches exactly one socket.
        </p>
      </div>
    </div>
  );
}
