import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const PACKET_COLORS = ['#6366f1', '#22d3ee', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

const PACKET_TYPES = [
  { protocol: 'ICMP', icon: '📡', color: '#22d3ee', desc: 'Ping echo request' },
  { protocol: 'ARP', icon: '🔍', color: '#f59e0b', desc: 'Address Resolution Protocol' },
  { protocol: 'TCP', icon: '🔗', color: '#22c55e', desc: 'TCP segment' },
  { protocol: 'UDP', icon: '📦', color: '#6366f1', desc: 'UDP datagram' },
  { protocol: 'DNS', icon: '🌐', color: '#8b5cf6', desc: 'DNS query' },
  { protocol: 'DHCP', icon: '📋', color: '#ec4899', desc: 'DHCP discover' },
];

const DEVICE_LABELS = ['PC-A', 'Switch-1', 'Router-1', 'Router-2', 'Server-1'];

/**
 * PacketFlowEngine — Live packet movement visualization with animated
 * packet traversal, device interactions, and real-time event logging.
 */
export default function PacketFlowEngine({ onAddEvent }) {
  const [packets, setPackets] = useState([]);
  const [deviceStates, setDeviceStates] = useState(
    DEVICE_LABELS.reduce((acc, label) => ({ ...acc, [label]: { active: false, receiving: false } }), {})
  );
  const [selectedProtocol, setSelectedProtocol] = useState('ICMP');
  const [simulationLog, setSimulationLog] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const packetIdRef = useRef(0);
  const animRef = useRef(null);

  const spawnPacket = useCallback((protocol) => {
    const ptype = PACKET_TYPES.find((p) => p.protocol === protocol) || PACKET_TYPES[0];
    const id = packetIdRef.current++;
    const packet = {
      id, protocol: ptype.protocol, icon: ptype.icon, color: PACKET_COLORS[id % PACKET_COLORS.length],
      x: 0, y: 50 + Math.random() * 20, path: [], delivered: false, dropped: false,
      ttl: 64, size: 64 + Math.floor(Math.random() * 1000),
    };
    setPackets((prev) => [...prev, packet]);
    setSimulationLog((prev) => [...prev, {
      id, time: DEVICE_LABELS[0], protocol: ptype.protocol,
      message: `${DEVICE_LABELS[0]} → sending ${ptype.protocol} packet`,
      type: 'sent',
    }]);
    onAddEvent?.({ type: 'packet_sent', message: `${ptype.protocol} packet sent from ${DEVICE_LABELS[0]}` });
    animatePacket(id);
  }, [onAddEvent]);

  const animatePacket = useCallback((packetId) => {
    // Clear any previous interval to prevent leaks
    if (animRef.current) clearInterval(animRef.current);
    // Simulate packet traversal through devices
    const steps = [
      { x: 60, y: 55, device: DEVICE_LABELS[1] },  // Switch
      { x: 130, y: 80, device: DEVICE_LABELS[2] },  // Router-1
      { x: 200, y: 65, device: DEVICE_LABELS[3] },  // Router-2
      { x: 270, y: 50, device: DEVICE_LABELS[4] },  // Server
    ];

    let stepIndex = 0;
    const interval = setInterval(() => {
      if (stepIndex >= steps.length) {
        // Packet delivered
        setPackets((prev) => prev.map((p) =>
          p.id === packetId ? { ...p, x: 300, y: 45, delivered: true } : p
        ));
        setDeviceStates((prev) => ({ ...prev, [DEVICE_LABELS[4]]: { active: false, receiving: true } }));
        setSimulationLog((prev) => [...prev, {
          id: packetId, time: DEVICE_LABELS[4], protocol: '',
          message: `✅ ${DEVICE_LABELS[4]} received packet — sending reply`,
          type: 'success',
        }]);
        onAddEvent?.({ type: 'packet_received', message: `Packet delivered to ${DEVICE_LABELS[4]}` });

        // Simulate reply back
        setTimeout(() => {
          setDeviceStates((prev) => ({ ...prev, [DEVICE_LABELS[4]]: { active: false, receiving: false } }));
          setDeviceStates((prev) => ({ ...prev, [DEVICE_LABELS[0]]: { active: false, receiving: true } }));
          setSimulationLog((prev) => [...prev, {
            id: packetId, time: DEVICE_LABELS[0], protocol: '',
            message: `✅ ${DEVICE_LABELS[0]} received reply`,
            type: 'success',
          }]);
          setTimeout(() => {
            setDeviceStates((prev) => ({ ...prev, [DEVICE_LABELS[0]]: { active: false, receiving: false } }));
            setPackets((prev) => prev.map((p) =>
              p.id === packetId ? { ...p, x: -50 } : p
            ));
          }, 1000);
        }, 800);
        clearInterval(interval);
        return;
      }

      const step = steps[stepIndex];
      setPackets((prev) => prev.map((p) =>
        p.id === packetId ? { ...p, x: step.x, y: step.y, path: [...p.path, step.device] } : p
      ));

      // Highlight device
      if (stepIndex > 0) {
        setDeviceStates((prev) => ({ ...prev, [steps[stepIndex - 1].device]: { active: false, receiving: false } }));
      }
      setDeviceStates((prev) => ({ ...prev, [step.device]: { active: true, receiving: true } }));

      if (stepIndex > 0 && stepIndex < steps.length) {
        setSimulationLog((prev) => [...prev, {
          id: packetId, time: step.device, protocol: '',
          message: `📡 ${step.device} forwarding packet`,
          type: 'info',
        }]);
      }

      stepIndex++;
    }, 800);

    animRef.current = interval;
  }, [onAddEvent]);

  // Cleanup animation on unmount
  useEffect(() => {
    return () => {
      if (animRef.current) clearInterval(animRef.current);
    };
  }, []);

  const handleSend = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    spawnPacket(selectedProtocol);
    setTimeout(() => setIsAnimating(false), 6000);
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
          {PACKET_TYPES.map((pt) => (
            <button key={pt.protocol} onClick={() => setSelectedProtocol(pt.protocol)}
              className={`px-3 py-1.5 rounded-md text-[10px] font-mono transition-all ${
                selectedProtocol === pt.protocol
                  ? 'bg-indigo-600/20 text-indigo-300'
                  : 'text-gray-600 hover:text-gray-400'
              }`}>
              {pt.icon} {pt.protocol}
            </button>
          ))}
        </div>
        <button onClick={handleSend} disabled={isAnimating}
          className={`px-5 py-2 rounded-lg text-xs font-semibold transition-all ${
            isAnimating ? 'bg-gray-800/50 text-gray-700 cursor-not-allowed' :
            'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white hover:shadow-lg hover:shadow-indigo-500/20'
          }`}>
          {isAnimating ? '⏳ Sending...' : '📤 Send Packet'}
        </button>
        <button onClick={() => { setPackets([]); setSimulationLog([]); }}
          className="px-3 py-2 rounded-lg text-[10px] text-gray-500 hover:text-gray-300 hover:bg-gray-800/30 font-mono transition-all">
          🔄 Clear
        </button>
      </div>

      {/* Packet Flow Visualization */}
      <div className="relative h-[300px] rounded-xl bg-[#060612] border border-[#1a1a4e]/60 overflow-hidden"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(99,102,241,0.06) 1px, transparent 0)', backgroundSize: '20px 20px' }}>
        {/* Device Nodes */}
        <div className="absolute inset-0 z-10">
          {DEVICE_LABELS.map((label, i) => {
            const x = 20 + i * 70;
            const y = 40;
            const state = deviceStates[label];
            const isActive = state?.active;
            const isReceiving = state?.receiving;
            return (
              <div key={label}
                style={{ left: x, top: y, position: 'absolute' }}
                className={`flex flex-col items-center transition-all duration-300 ${
                  isActive ? 'scale-110' : ''
                }`}>
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all ${
                  isReceiving
                    ? 'bg-gradient-to-br from-green-600 to-emerald-800 shadow-lg shadow-green-500/20'
                    : 'bg-gradient-to-br from-indigo-600 to-purple-800 shadow-lg shadow-black/30'
                }`}>
                  <span className="text-2xl">
                    {i === 0 ? '🖥️' : i === 1 ? '🔗' : i === 2 || i === 3 ? '📡' : '🖥️'}
                  </span>
                </div>
                <p className="text-[9px] text-gray-500 font-mono mt-1.5">{label}</p>
                {/* Receiving indicator */}
                {isReceiving && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                    className="mt-1 px-2 py-0.5 rounded-full bg-green-500/20 border border-green-500/30">
                    <p className="text-[7px] text-green-400 font-mono">Receiving</p>
                  </motion.div>
                )}
              </div>
            );
          })}

          {/* Connection Lines */}
          <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none">
            {DEVICE_LABELS.slice(0, -1).map((_, i) => {
              const x1 = 20 + i * 70 + 28;
              const y1 = 75;
              const x2 = 20 + (i + 1) * 70 + 28;
              const y2 = 75;
              return (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="rgba(99,102,241,0.2)" strokeWidth="2" strokeDasharray="4 2" />
              );
            })}
          </svg>

          {/* Animated Packets */}
          <AnimatePresence>
            {packets.filter((p) => p.x >= -50 && p.x <= 400).map((packet) => (
              <motion.div key={packet.id} initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}
                style={{ left: packet.x, top: packet.y, position: 'absolute' }}
                className="z-20 flex flex-col items-center">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-lg"
                  style={{ backgroundColor: packet.color + '30', border: `2px solid ${packet.color}` }}>
                  <span className="text-sm">{packet.icon}</span>
                </div>
                <p className="text-[7px] text-gray-600 font-mono mt-0.5">{packet.protocol}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty State */}
        {packets.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-700 pointer-events-none">
            <span className="text-3xl mb-2">📦</span>
            <p className="text-xs font-mono">Select a protocol and click Send Packet</p>
          </div>
        )}
      </div>

      {/* Simulation Log */}
      <div className="rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <div className="flex items-center justify-between p-3 border-b border-[#1a1a4e]/40">
          <h3 className="text-xs text-gray-400 font-mono flex items-center gap-2">
            📋 Packet Simulation Log
          </h3>
          <span className="text-[10px] text-gray-600 font-mono">{simulationLog.length} events</span>
        </div>
        <div className="max-h-48 overflow-y-auto p-3 space-y-1.5">
          {simulationLog.length === 0 ? (
            <p className="text-[10px] text-gray-700 font-mono text-center py-4">
              No packets sent yet. Click "Send Packet" to start.
            </p>
          ) : (
            [...simulationLog].reverse().map((entry, i) => (
              <div key={`${entry.id}-${i}`} className="flex items-start gap-2 text-[10px] font-mono">
                <span className="text-gray-600 shrink-0 w-16">{entry.time}</span>
                <span className="text-gray-600 shrink-0 w-14">{entry.protocol}</span>
                <span className={`${
                  entry.type === 'success' ? 'text-green-400' :
                  entry.type === 'error' ? 'text-red-400' : 'text-gray-400'
                }`}>{entry.message}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Protocol Info */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
        <h3 className="text-xs font-semibold text-gray-300 mb-2">
          💡 Packet Flow: How Data Traverses a Network
        </h3>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          When a device sends a packet, it first checks if the destination is on the same network.
          If not, the packet is sent to the default gateway (router). The router looks up the
          destination in its routing table and forwards the packet toward the next hop. Each
          router decrements the TTL (Time to Live) by 1. If TTL reaches 0, the packet is dropped.
          Along the way, ARP resolves IP addresses to MAC addresses for layer 2 delivery.
        </p>
      </div>
    </div>
  );
}
