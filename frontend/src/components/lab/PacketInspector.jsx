import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CAPTURED_PACKETS = [
  {
    id: 1, timestamp: '0.000', size: 74, protocol: 'ARP',
    summary: 'Who has 192.168.1.11? Tell 192.168.1.10',
    layers: {
      ethernet: { src_mac: '02:1A:2B:3C:4D:5E', dst_mac: 'FF:FF:FF:FF:FF:FF', type: '0x0806 (ARP)' },
      arp: { opcode: 'Request', sender_mac: '02:1A:2B:3C:4D:5E', sender_ip: '192.168.1.10',
              target_mac: '00:00:00:00:00:00', target_ip: '192.168.1.11' },
    },
    raw: 'ff ff ff ff ff ff 02 1a 2b 3c 4d 5e 08 06 00 01 08 00 06 04 00 01 ...',
  },
  {
    id: 2, timestamp: '0.002', size: 60, protocol: 'ICMP',
    summary: 'Echo (ping) request 192.168.1.10 → 192.168.1.11',
    layers: {
      ethernet: { src_mac: '02:1A:2B:3C:4D:5E', dst_mac: '02:2B:3C:4D:5E:6F', type: '0x0800 (IPv4)' },
      ip: { version: 4, header_length: 20, tos: '0x00', total_length: 60,
            identification: '0x1a2b', flags: 'Don\'t fragment', fragment_offset: 0,
            ttl: 64, protocol: 'ICMP (1)', checksum: '0xabcd',
            src_ip: '192.168.1.10', dst_ip: '192.168.1.11' },
      icmp: { type: 8, code: 0, checksum: '0x1234', identifier: '0x0001', sequence_number: 1 },
    },
    raw: '02 2b 3c 4d 5e 6f 02 1a 2b 3c 4d 5e 08 00 45 00 00 3c 1a 2b 40 00 40 01 ...',
  },
  {
    id: 3, timestamp: '0.004', size: 60, protocol: 'ICMP',
    summary: 'Echo (ping) reply 192.168.1.11 → 192.168.1.10',
    layers: {
      ethernet: { src_mac: '02:2B:3C:4D:5E:6F', dst_mac: '02:1A:2B:3C:4D:5E', type: '0x0800 (IPv4)' },
      ip: { version: 4, header_length: 20, tos: '0x00', total_length: 60,
            identification: '0x2c3d', flags: 'Don\'t fragment', fragment_offset: 0,
            ttl: 64, protocol: 'ICMP (1)', checksum: '0x5678',
            src_ip: '192.168.1.11', dst_ip: '192.168.1.10' },
      icmp: { type: 0, code: 0, checksum: '0x9abc', identifier: '0x0001', sequence_number: 1 },
    },
    raw: '02 1a 2b 3c 4d 5e 02 2b 3c 4d 5e 6f 08 00 45 00 00 3c 2c 3d 40 00 40 01 ...',
  },
  {
    id: 4, timestamp: '0.010', size: 54, protocol: 'TCP',
    summary: 'SYN 49152 → 80 (HTTP)',
    layers: {
      ethernet: { src_mac: '02:1A:2B:3C:4D:5E', dst_mac: '02:3C:4D:5E:6F:7A', type: '0x0800 (IPv4)' },
      ip: { version: 4, header_length: 20, tos: '0x00', total_length: 40,
            identification: '0x3e4f', flags: 'Don\'t fragment', fragment_offset: 0,
            ttl: 64, protocol: 'TCP (6)', checksum: '0xc0de',
            src_ip: '192.168.1.10', dst_ip: '93.184.216.34' },
      tcp: { src_port: 49152, dst_port: 80, sequence_number: '0x00000001',
             ack_number: '0x00000000', data_offset: 10, flags: ['SYN'],
             window_size: 65535, checksum: '0xabcd', urgent_pointer: 0 },
    },
    raw: '02 3c 4d 5e 6f 7a 02 1a 2b 3c 4d 5e 08 00 45 00 00 28 3e 4f 40 00 40 06 ...',
  },
];

const LAYER_ICONS = {
  ethernet: '🔗', arp: '🔍', ip: '🌐', icmp: '📡', tcp: '🔗', udp: '📦',
};

const LAYER_COLORS = {
  ethernet: 'from-pink-600 to-rose-800', arp: 'from-amber-600 to-orange-800',
  ip: 'from-purple-600 to-violet-800', icmp: 'from-cyan-600 to-teal-800',
  tcp: 'from-green-600 to-emerald-800', udp: 'from-indigo-600 to-blue-800',
};

/**
 * PacketInspector — Packet header inspection panel showing
 * Ethernet, IP, TCP/UDP, ICMP, and ARP header details.
 */
export default function PacketInspector() {
  const [selectedPacket, setSelectedPacket] = useState(CAPTURED_PACKETS[0]);
  const [expandedLayer, setExpandedLayer] = useState(null);

  const packet = selectedPacket;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🔍 Packet Inspector</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Examine captured packets at every OSI layer — from the raw Ethernet frame through
          IP headers to transport layer segments and application data.
        </p>
      </div>

      {/* Packet List */}
      <div className="space-y-1.5">
        <p className="text-[10px] text-gray-600 font-mono mb-2">Captured Packets:</p>
        {CAPTURED_PACKETS.map((p) => (
          <motion.div key={p.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            onClick={() => setSelectedPacket(p)}
            className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
              selectedPacket?.id === p.id
                ? 'bg-indigo-500/10 border border-indigo-500/40'
                : 'bg-[#0a0a1a] border border-[#1a1a4e]/60 hover:border-[#1a1a4e]'
            }`}>
            <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${LAYER_COLORS[p.protocol.toLowerCase()] || 'from-gray-600 to-gray-800'} flex items-center justify-center shadow-lg shadow-black/30`}>
              <span className="text-sm">{LAYER_ICONS[p.protocol.toLowerCase()] || '📦'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-300">{p.protocol}</span>
                <span className="text-[9px] text-gray-600 font-mono">({p.size} bytes)</span>
                <span className="text-[9px] text-gray-700 font-mono">T+{p.timestamp}s</span>
              </div>
              <p className="text-[10px] text-gray-500 truncate">{p.summary}</p>
            </div>
            <span className="text-[9px] text-gray-700 font-mono">
              #{p.id}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Packet Detail */}
      <AnimatePresence mode="wait">
        {packet && (
          <motion.div key={packet.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="space-y-4">
            {/* Layer Headers */}
            {Object.entries(packet.layers).map(([layerName, fields]) => {
              const isExpanded = expandedLayer === layerName || expandedLayer === null;
              const color = LAYER_COLORS[layerName] || 'from-gray-600 to-gray-800';
              return (
                <div key={layerName} className="rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 overflow-hidden">
                  <button onClick={() => setExpandedLayer(isExpanded ? null : layerName)}
                    className="w-full flex items-center justify-between p-3 hover:bg-gray-800/20 transition-all">
                    <div className="flex items-center gap-2">
                      <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${color} flex items-center justify-center`}>
                        <span className="text-xs">{LAYER_ICONS[layerName] || '📋'}</span>
                      </div>
                      <span className="text-xs font-semibold text-gray-300 capitalize">{layerName} Header</span>
                    </div>
                    <span className="text-[10px] text-gray-600 font-mono">{isExpanded ? '▲' : '▼'}</span>
                  </button>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                        className="overflow-hidden">
                        <div className="p-3 pt-0 border-t border-[#1a1a4e]/40">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {Object.entries(fields).map(([key, value]) => (
                              <div key={key} className="flex items-center gap-2 text-[10px] font-mono">
                                <span className="text-gray-600 capitalize shrink-0">
                                  {key.replace(/_/g, ' ')}:
                                </span>
                                <span className="text-gray-300 break-all">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}

            {/* Raw Hex Dump */}
            <div className="rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
              <div className="p-3 border-b border-[#1a1a4e]/40">
                <h3 className="text-xs font-semibold text-gray-300 flex items-center gap-2">
                  <span>📄</span> Raw Hex Dump
                </h3>
              </div>
              <div className="p-3">
                <pre className="text-[9px] text-green-400/80 font-mono leading-relaxed bg-[#060612] p-3 rounded-lg overflow-x-auto">
                  {packet.raw}
                </pre>
              </div>
            </div>

            {/* Layer Stack Summary */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
              <h3 className="text-xs font-semibold text-gray-300 mb-2">💡 How to Read a Packet</h3>
              <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
                Packets are received starting with the outermost layer (Ethernet frame). The Ethernet
                header contains source/destination MAC addresses. The IP header contains source/
                destination IPs, TTL, and protocol type. The transport layer (TCP/UDP) contains port
                numbers and sequence numbers. Each layer encapsulates the layer above it — this is
                called encapsulation. Tools like Wireshark display packets in this layered format.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
