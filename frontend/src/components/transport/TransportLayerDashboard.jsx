import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTransportOverview } from '../../services/transportApi';
import TCPVisualizer from './TCPVisualizer';
import UDPVisualizer from './UDPVisualizer';
import SlidingWindowSimulation from './SlidingWindowSimulation';
import CongestionControlVisualizer from './CongestionControlVisualizer';
import FlowControlAnimation from './FlowControlAnimation';
import PortCommunicationViewer from './PortCommunicationViewer';
import SocketVisualizer from './SocketVisualizer';
import RetransmissionSimulation from './RetransmissionSimulation';
import TCPvsUDPComparison from './TCPvsUDPComparison';

/**
 * TransportLayerDashboard — Main interactive dashboard for Transport Layer.
 * Organizes all transport visualizations (TCP, UDP, flow control, congestion control, etc.)
 */
export default function TransportLayerDashboard() {
  const [activeTab, setActiveTab] = useState('tcp');
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    getTransportOverview()
      .then((data) => { if (mounted) setOverview(data); })
      .catch(() => {})
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const tabs = [
    { id: 'tcp', label: 'TCP', icon: '🤝', component: TCPTab },
    { id: 'udp', label: 'UDP', icon: '📤', component: UDPTab },
    { id: 'handshake', label: 'Handshake', icon: '🔗', component: HandshakeTab },
    { id: 'termination', label: 'Teardown', icon: '👋', component: TerminationTab },
    { id: 'ports', label: 'Ports', icon: '🔌', component: PortsTab },
    { id: 'sockets', label: 'Sockets', icon: '🔗', component: SocketsTab },
    { id: 'flow', label: 'Flow Control', icon: '🌊', component: FlowTab },
    { id: 'sliding', label: 'Sliding Window', icon: '📐', component: SlidingTab },
    { id: 'congestion', label: 'Congestion', icon: '🚦', component: CongestionTab },
    { id: 'retransmit', label: 'Retransmit', icon: '🔄', component: RetransmitTab },
    { id: 'compare', label: 'TCP vs UDP', icon: '⚖️', component: CompareTab },
  ];

  const ActiveComponent = tabs.find((t) => t.id === activeTab)?.component || TCPTab;

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <span className="text-2xl">📦</span>
          Transport Layer
        </h1>
        <p className="text-sm text-gray-500 max-w-2xl">
          Explore how end-to-end communication works — from TCP's reliable connection-oriented
          delivery to UDP's fast, lightweight datagrams. Visualize flow control, congestion
          control, ports, sockets, and retransmission mechanisms.
        </p>
      </div>

      {/* Tab navigation */}
      <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/40 mb-8 overflow-x-auto">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[10px] sm:text-xs font-mono transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-indigo-600/20 text-indigo-300 shadow-sm'
                : 'text-gray-600 hover:text-gray-400 hover:bg-gray-800/20'
            }`}>
            <span>{tab.icon}</span>{tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="space-y-6">
          <ActiveComponent />
        </motion.div>
      </AnimatePresence>

      {/* Educational footer */}
      <div className="mt-10 p-4 rounded-xl bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
          <span className="text-lg">💡</span> Why This Matters
        </h3>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed max-w-3xl">
          The Transport Layer is the backbone of every internet application. Every time you
          load a website, stream a video, play a game, or send an email, TCP or UDP is working
          behind the scenes to deliver your data reliably and efficiently. Understanding the
          Transport Layer is essential for web development, network engineering, system design,
          and cloud architecture.
        </p>
      </div>
    </div>
  );
}

/* ─── Tab Content Components ─── */

function TCPTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🤝 TCP — Transmission Control Protocol</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          TCP is the reliable, connection-oriented transport protocol that powers the web.
          It guarantees delivery through sequence numbers, acknowledgments, flow control,
          and congestion control. Explore the TCP segment structure, sequence number
          tracking, and how reliability is achieved.
        </p>
      </div>
      <TCPVisualizer />
    </div>
  );
}

function UDPTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">📤 UDP — User Datagram Protocol</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          UDP is the lightweight, connectionless transport protocol. It offers minimal
          overhead (8-byte header) and no reliability guarantees, making it ideal for
          real-time applications like streaming, VoIP, and gaming where speed matters
          more than perfect delivery.
        </p>
      </div>
      <UDPVisualizer />
    </div>
  );
}

function HandshakeTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🔗 TCP 3-Way Handshake</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          The TCP 3-way handshake establishes a connection before data transfer begins.
          Client sends SYN → Server responds with SYN-ACK → Client sends ACK.
          This ensures both sides are ready and initial sequence numbers are synchronized.
        </p>
      </div>
      <TCPVisualizer showHandshake />
    </div>
  );
}

function TerminationTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">👋 TCP Connection Termination</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          TCP connections are closed with a 4-way handshake: FIN → ACK → FIN → ACK.
          The client enters TIME_WAIT (2×MSL ≈ 60 seconds) to handle delayed packets.
          This ensures clean connection teardown without data loss.
        </p>
      </div>
      <TCPVisualizer showTermination />
    </div>
  );
}

function PortsTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🔌 Ports & Port Ranges</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Ports (0-65535) identify specific applications on a device. Well-known ports
          (0-1023) are reserved for system services like HTTP (80) and HTTPS (443).
          Registered ports (1024-49151) are assigned by IANA. Ephemeral ports (49152-65535)
          are temporary client-side ports.
        </p>
      </div>
      <PortCommunicationViewer />
    </div>
  );
}

function SocketsTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🔗 Sockets — IP + Port</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          A socket is the combination of an IP address and a port number. A TCP connection
          is uniquely identified by a 4-tuple: (Source IP, Source Port, Destination IP,
          Destination Port). This 4-tuple uniquely identifies every connection on the internet.
        </p>
      </div>
      <SocketVisualizer />
    </div>
  );
}

function FlowTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🌊 TCP Flow Control</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Flow control prevents a fast sender from overwhelming a slow receiver. The receiver
          advertises its available buffer (Receive Window / rwnd), and the sender must not
          exceed this window. If the receiver's buffer fills up, it advertises rwnd=0,
          effectively pausing the sender.
        </p>
      </div>
      <FlowControlAnimation />
    </div>
  );
}

function SlidingTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">📐 Sliding Window Protocol</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          The sliding window allows multiple bytes to be in flight simultaneously, improving
          throughput. As ACKs arrive, the window slides forward, allowing new data to be sent.
          Watch how the window moves across the data stream over multiple RTTs.
        </p>
      </div>
      <SlidingWindowSimulation />
    </div>
  );
}

function CongestionTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🚦 TCP Congestion Control</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Congestion control prevents TCP from overwhelming the network. Slow Start doubles
          cwnd each RTT until ssthresh is reached. Congestion Avoidance increases linearly
          (+1 MSS/RTT). On packet loss, Fast Retransmit and Fast Recovery reduce cwnd and
          recover quickly.
        </p>
      </div>
      <CongestionControlVisualizer />
    </div>
  );
}

function RetransmitTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🔄 TCP Retransmission</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          TCP uses two mechanisms to recover from packet loss: Retransmission Timeout (RTO)
          — a timer that triggers retransmission if no ACK arrives, and Fast Retransmit — after
          3 duplicate ACKs, the lost segment is retransmitted immediately without waiting
          for the timeout.
        </p>
      </div>
      <RetransmissionSimulation />
    </div>
  );
}

function CompareTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">⚖️ TCP vs UDP Comparison</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          TCP and UDP represent a fundamental trade-off: reliability vs speed. TCP guarantees
          delivery through ACKs, retransmission, and flow control. UDP sends immediately with
          minimal overhead but makes no guarantees. Learn when to use each protocol.
        </p>
      </div>
      <TCPvsUDPComparison />
    </div>
  );
}
