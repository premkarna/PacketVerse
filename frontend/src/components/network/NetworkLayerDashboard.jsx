import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import IPv4Visualizer from './IPv4Visualizer';
import IPv6Visualizer from './IPv6Visualizer';
import SubnettingLab from './SubnettingLab';
import ARPVisualizer from './ARPVisualizer';
import DHCPFlow from './DHCPFlow';
import NATVisualizer from './NATVisualizer';
import ICMPVisualizer from './ICMPVisualizer';
import RoutingTableViewer from './RoutingTableViewer';
import PacketForwardingAnimation from './PacketForwardingAnimation';

/**
 * NetworkLayerDashboard — Main interactive dashboard for the Network Layer.
 * Organizes all interactive visualizations and simulations by category.
 */
export default function NetworkLayerDashboard() {
  const [activeTab, setActiveTab] = useState('addressing');

  const tabs = [
    { id: 'addressing', label: 'IP Addressing', icon: '📟', component: AddressingTab },
    { id: 'subnetting', label: 'Subnetting', icon: '✂️', component: SubnetTab },
    { id: 'arp', label: 'ARP', icon: '🔍', component: ARPTab },
    { id: 'dhcp', label: 'DHCP', icon: '⚙️', component: DHCPTab },
    { id: 'nat', label: 'NAT', icon: '🔀', component: NATTab },
    { id: 'icmp', label: 'ICMP/Ping', icon: '📡', component: ICMTab },
    { id: 'routing', label: 'Routing', icon: '🗺️', component: RoutingTab },
  ];

  const ActiveComponent = tabs.find((t) => t.id === activeTab)?.component || AddressingTab;

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <span className="text-2xl">🌐</span>
          Network Layer
        </h1>
        <p className="text-sm text-gray-500 max-w-2xl">
          Explore how packets move between networks — from IP addressing and subnetting to
          ARP resolution, DHCP assignment, NAT translation, and routing across the internet.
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
          The Network Layer is where the Internet happens. Every device needs an IP address,
          every packet needs a route, and every LAN needs protocols like ARP and DHCP to
          function. Understanding IP addressing, subnetting, and routing is essential for
          network engineering, cloud architecture, cybersecurity, and even web development.
        </p>
      </div>
    </div>
  );
}

/* ─── Tab Content Components ─── */

function AddressingTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">IP Addressing</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          IPv4 uses 32-bit addresses (about 4.3 billion), while IPv6 uses 128-bit addresses
          (340 undecillion). Explore both addressing schemes and see how they work at the
          binary level.
        </p>
      </div>
      <IPv4Visualizer />
      <IPv6Visualizer />
    </div>
  );
}

function SubnetTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">Subnetting & CIDR</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Subnetting divides a network into smaller, more manageable pieces. Use CIDR notation
          to calculate network addresses, broadcast addresses, and usable hosts. Try VLSM to
          efficiently allocate IP space across multiple subnets.
        </p>
      </div>
      <SubnettingLab />
    </div>
  );
}

function ARPTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">ARP — Address Resolution Protocol</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          ARP maps IP addresses to MAC addresses on a local network. When a device knows the
          IP but not the MAC, it broadcasts an ARP request — the device with that IP replies
          with its MAC address.
        </p>
      </div>
      <ARPVisualizer />
    </div>
  );
}

function DHCPTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">DHCP — Dynamic Host Configuration Protocol</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          DHCP automatically assigns IP addresses to devices on a network using the DORA
          process: Discover, Offer, Request, and Acknowledge. Watch the full exchange below.
        </p>
      </div>
      <DHCPFlow />
    </div>
  );
}

function NATTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">NAT — Network Address Translation</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          NAT allows multiple devices on a private network to share a single public IP address.
          PAT (Port Address Translation) extends this by using unique port numbers — your home
          router uses this to let all your devices share one IP.
        </p>
      </div>
      <NATVisualizer />
    </div>
  );
}

function ICMTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">ICMP & Ping</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          ICMP (Internet Control Message Protocol) is used for error reporting and diagnostics.
          Ping sends ICMP Echo Requests and measures round-trip time — the most basic network
          troubleshooting tool.
        </p>
      </div>
      <ICMPVisualizer />
    </div>
  );
}

function RoutingTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">Routing & Forwarding</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Routers use routing tables to decide where to send packets. The longest prefix
          match algorithm selects the most specific route. Watch packets traverse multiple
          routers and see routing decisions in real time.
        </p>
      </div>
      <RoutingTableViewer />
      <PacketForwardingAnimation />
    </div>
  );
}
