import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  getUDPDatagramStructure, getUDPTransmission
} from '../../services/transportApi';

/**
 * UDPVisualizer — Visualizes UDP datagram structure, connectionless transmission,
 * and the characteristics of User Datagram Protocol.
 */
export default function UDPVisualizer() {
  const [datagram, setDatagram] = useState(null);
  const [transmission, setTransmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('datagram');

  useEffect(() => {
    let mounted = true;
    Promise.all([
      getUDPDatagramStructure(),
      getUDPTransmission(),
    ]).then(([d, t]) => {
      if (mounted) {
        setDatagram(d);
        setTransmission(t);
      }
    }).catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-gray-600 font-mono text-xs">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block text-xl mb-2">🔄</motion.div>
        <p>Loading UDP data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Mode selector */}
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
        {[
          { id: 'datagram', label: 'Datagram Structure', icon: '📋' },
          { id: 'transmission', label: 'UDP Transmission', icon: '📤' },
        ].map((mode) => (
          <button key={mode.id} onClick={() => setViewMode(mode.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-mono transition-all ${
              viewMode === mode.id
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                : 'text-gray-600 hover:text-gray-400'
            }`}>
            <span>{mode.icon}</span>{mode.label}
          </button>
        ))}
      </div>

      {viewMode === 'datagram' && datagram && (
        <UDPDatagramView data={datagram} />
      )}

      {viewMode === 'transmission' && transmission && (
        <UDPTransmissionView data={transmission} />
      )}
    </div>
  );
}

function UDPDatagramView({ data }) {
  if (!data || !data.fields) return null;

  const totalBits = data.fields.reduce((s, f) => s + f.size_bits, 0);

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-3">📋 UDP Datagram Header (8 bytes)</h3>

      {/* Visual header */}
      <div className="flex gap-0.5 mb-4">
        {data.fields.map((field, i) => {
          const widthPct = (field.size_bits / totalBits) * 100;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="relative group flex-1"
            >
              <div
                className="h-16 rounded-lg border flex flex-col items-center justify-center cursor-help transition-all hover:brightness-125"
                style={{ background: `${field.color}18`, borderColor: `${field.color}44` }}
              >
                <span className="text-[7px] font-bold font-mono text-center leading-tight" style={{ color: field.color }}>
                  {field.name}
                </span>
                <span className="text-[6px] font-mono text-gray-600 mt-0.5">{field.size_bits}b</span>
              </div>

              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-44 p-2 rounded-lg bg-[#1a1a4e] border border-[#2a2a6e] shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                <p className="text-[8px] font-semibold text-gray-200 mb-1" style={{ color: field.color }}>{field.name} ({field.size_bits} bits)</p>
                <p className="text-[7px] text-gray-400 mb-1">{field.description}</p>
                <p className="text-[6px] text-cyan-400/70">{field.value}</p>
                {field.educational_note && (
                  <p className="text-[6px] text-gray-500 mt-1 italic">{field.educational_note}</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Stats comparison with TCP */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
        <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <span className="text-xs font-bold font-mono text-cyan-400">{data.total_size_bytes}B</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Header Size</span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <span className="text-xs font-bold font-mono text-green-400">{data.payload_size}B</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Payload Size</span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <span className="text-xs font-bold font-mono text-indigo-400">{data.fields.length}</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Header Fields</span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <span className="text-xs font-bold font-mono text-amber-400">8B vs 20B</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">UDP vs TCP Overhead</span>
        </div>
      </div>

      {/* Key differences callout */}
      <div className="mt-4 p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
        <h4 className="text-[10px] font-semibold text-cyan-400 mb-1">🔥 Key UDP Characteristics</h4>
        <ul className="space-y-1">
          <li className="text-[9px] text-gray-500 flex items-start gap-1.5">
            <span className="text-cyan-400 mt-0.5">•</span>
            No connection setup — send immediately (unlike TCP's 3-way handshake)
          </li>
          <li className="text-[9px] text-gray-500 flex items-start gap-1.5">
            <span className="text-cyan-400 mt-0.5">•</span>
            No ACKs, no retransmission — data may be lost silently
          </li>
          <li className="text-[9px] text-gray-500 flex items-start gap-1.5">
            <span className="text-cyan-400 mt-0.5">•</span>
            No ordering — packets may arrive out of sequence
          </li>
          <li className="text-[9px] text-gray-500 flex items-start gap-1.5">
            <span className="text-cyan-400 mt-0.5">•</span>
            No congestion control — sends at application rate (can cause network issues)
          </li>
          <li className="text-[9px] text-gray-500 flex items-start gap-1.5">
            <span className="text-cyan-400 mt-0.5">•</span>
            Minimal overhead — only 8 bytes per datagram
          </li>
        </ul>
      </div>
    </div>
  );
}

function UDPTransmissionView({ data }) {
  if (!data || !data.packets) return null;

  const [isAnimating, setIsAnimating] = useState(true);
  const [currentPos, setCurrentPos] = useState(0);

  useEffect(() => {
    if (!isAnimating) return;
    const timer = setInterval(() => {
      setCurrentPos((prev) => (prev < data.packets.length - 1 ? prev + 1 : 0));
    }, 300);
    return () => clearInterval(timer);
  }, [isAnimating, data.packets.length]);

  const visiblePackets = data.packets.slice(0, currentPos + 1);

  return (
    <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
      <h3 className="text-sm font-semibold text-gray-200 mb-2">📤 UDP Rapid Transmission</h3>
      <p className="text-[10px] font-mono text-gray-500 mb-4">{data.description}</p>

      {/* Transmission visualization */}
      <div className="relative rounded-lg border border-[#1a1a4e]/40 bg-[#060612] p-4 min-h-[200px] overflow-hidden">
        {/* Source */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex flex-col items-center z-10">
          <div className="w-12 h-12 rounded-full bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center">
            <span className="text-lg">📤</span>
          </div>
          <span className="text-[7px] text-gray-600 mt-1 font-mono">Sender</span>
        </div>

        {/* Destination */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col items-center z-10">
          <div className="w-12 h-12 rounded-full bg-green-600/20 border border-green-500/30 flex items-center justify-center">
            <span className="text-lg">📥</span>
          </div>
          <span className="text-[7px] text-gray-600 mt-1 font-mono">Receiver</span>
        </div>

        {/* Pipeline */}
        <div className="mx-16" style={{ paddingTop: '80px' }}>
          <div className="relative h-1 bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-green-500/20 rounded-full mb-2" />

          {/* Animated packets */}
          <div className="flex flex-wrap gap-1 justify-center">
            {visiblePackets.map((pkt, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0, x: -50 }}
                animate={{
                  opacity: pkt.lost ? 0.6 : 1,
                  scale: 1,
                  x: 0,
                }}
                transition={{ delay: i * 0.015, duration: 0.3 }}
                className={`w-10 h-10 rounded flex items-center justify-center text-xs border relative ${
                  pkt.lost ? 'opacity-40' : ''
                }`}
                style={{
                  background: pkt.lost ? 'rgba(239,68,68,0.1)' : 'rgba(34,211,238,0.1)',
                  borderColor: pkt.lost ? 'rgba(239,68,68,0.3)' : 'rgba(34,211,238,0.3)',
                }}
              >
                <span className="text-xs">{pkt.lost ? '💔' : '📦'}</span>
                {pkt.lost && (
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center"
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                  >
                    <span className="text-[10px] font-bold text-red-400">✕</span>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 mt-4">
        <button onClick={() => { setCurrentPos(0); setIsAnimating(true); }}
          className="px-3 py-1.5 rounded-lg text-[11px] font-medium bg-[#0a0a1a] border border-[#1a1a4e]/60 text-gray-400 hover:border-indigo-500/40 hover:text-indigo-400 transition-all">
          🔄 Restart
        </button>
        <button onClick={() => setIsAnimating(!isAnimating)}
          className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-all ${
            isAnimating
              ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-300'
              : 'bg-[#0a0a1a] border-[#1a1a4e]/60 text-gray-400'
          }`}
        >
          {isAnimating ? '⏸️ Pause' : '▶️ Play'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
        <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <span className="text-xs font-bold font-mono text-cyan-400">{data.total_packets}</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Datagrams Sent</span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <span className="text-xs font-bold font-mono text-green-400">{data.data_rate}</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Data Rate</span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <span className="text-xs font-bold font-mono text-red-400">{data.packet_loss}%</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Packet Loss Rate</span>
        </div>
        <div className="p-2.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40 text-center">
          <span className="text-xs font-bold font-mono text-indigo-400">No ACKs</span>
          <span className="text-[8px] text-gray-600 block mt-0.5">Reliability</span>
        </div>
      </div>
    </div>
  );
}
