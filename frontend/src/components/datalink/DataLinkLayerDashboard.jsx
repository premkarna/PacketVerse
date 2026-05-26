import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import EthernetFrameVisualizer from './EthernetFrameVisualizer';
import SwitchSimulation from './SwitchSimulation';
import MACAddressViewer from './MACAddressViewer';
import CollisionSimulation from './CollisionSimulation';
import CRCVisualizer from './CRCVisualizer';
import FrameAnimation from './FrameAnimation';
import ChannelizationViewer from './ChannelizationViewer';

/**
 * DataLinkLayerDashboard — Main interactive dashboard for the Data Link Layer.
 * Organizes all interactive visualizations and simulations by category.
 */
export default function DataLinkLayerDashboard() {
  const [activeTab, setActiveTab] = useState('frames');

  const tabs = [
    { id: 'frames', label: 'Ethernet Frames', icon: '📦', component: FrameTab },
    { id: 'mac', label: 'MAC Addressing', icon: '🏷️', component: MacTab },
    { id: 'switching', label: 'Switching', icon: '🔲', component: SwitchTab },
    { id: 'collisions', label: 'Collisions', icon: '💥', component: CollisionTab },
    { id: 'crc', label: 'Error Detection', icon: '✅', component: CRCTab },
    { id: 'channelization', label: 'Channelization', icon: '📡', component: ChannelTab },
  ];

  const ActiveComponent = tabs.find((t) => t.id === activeTab)?.component || FrameTab;

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <span className="text-2xl">🔗</span>
          Data Link Layer
        </h1>
        <p className="text-sm text-gray-500 max-w-2xl">
          Explore how devices communicate inside a Local Area Network — from Ethernet frames and
          MAC addresses to switch forwarding, collision detection, and error correction.
        </p>
      </div>

      {/* Tab navigation */}
      <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/40 mb-8 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[10px] sm:text-xs font-mono transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-indigo-600/20 text-indigo-300 shadow-sm'
                : 'text-gray-600 hover:text-gray-400 hover:bg-gray-800/20'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="space-y-6"
        >
          <ActiveComponent />
        </motion.div>
      </AnimatePresence>

      {/* Educational footer */}
      <div className="mt-10 p-4 rounded-xl bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
          <span className="text-lg">💡</span>
          Why This Matters
        </h3>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed max-w-3xl">
          The Data Link Layer is where your data gets formatted for transmission on the local network.
          Every time your computer sends a packet, it wraps it in an Ethernet frame with source and
          destination MAC addresses, passes it through a switch that learns where devices are,
          and checks for errors using CRC-32. Understanding this layer is essential for diagnosing
          LAN issues, configuring switches, and understanding how the Internet actually moves data
          from one physical device to another.
        </p>
      </div>
    </div>
  );
}

/* ─── Tab Content Components ─── */

function FrameTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">Ethernet Frames</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Ethernet frames are the data units at Layer 2. They encapsulate higher-layer packets
          (like IP packets) with MAC addresses, EtherType identifiers, and a CRC trailer for
          error detection. Explore the frame structure below.
        </p>
      </div>
      <EthernetFrameVisualizer />
      <FrameAnimation />
    </div>
  );
}

function MacTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">MAC Addressing</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Every network interface has a unique MAC (Media Access Control) address — a 48-bit
          identifier burned into the hardware. MAC addresses operate at Layer 2 and are used
          for communication within a local network.
        </p>
      </div>
      <MACAddressViewer />
    </div>
  );
}

function SwitchTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">Layer 2 Switching</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Switches learn which MAC addresses are on which ports by examining the source MAC of
          incoming frames. They then forward unicast traffic only to the correct port, reducing
          collisions and improving network efficiency.
        </p>
      </div>
      <SwitchSimulation />
    </div>
  );
}

function CollisionTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">Collision Detection & CSMA/CD</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          In shared-media Ethernet, multiple devices share the same wire. CSMA/CD ensures
          fair access — devices listen before transmitting (Carrier Sense), detect collisions,
          and use exponential backoff before retrying.
        </p>
      </div>
      <CollisionSimulation />
    </div>
  );
}

function CRCTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">Error Detection & Retransmission</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          CRC-32 (Cyclic Redundancy Check) is the error detection mechanism used in Ethernet.
          The sender appends a 32-bit checksum; the receiver recomputes it. If they don't match,
          the frame is discarded and must be retransmitted.
        </p>
      </div>
      <CRCVisualizer />
    </div>
  );
}

function ChannelTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">Media Access Control</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Channelization techniques allow multiple users to share the same communication medium.
          TDMA divides time, FDMA divides frequency, and CDMA uses unique codes — each with
          different trade-offs for efficiency, complexity, and scalability.
        </p>
      </div>
      <ChannelizationViewer />
    </div>
  );
}
