import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import RoutingTableVisualizer from './RoutingTableVisualizer';
import RIPSimulation from './RIPSimulation';
import OSPFSimulation from './OSPFSimulation';
import BGPSimulation from './BGPSimulation';
import DijkstraVisualizer from './DijkstraVisualizer';
import AutonomousSystemMap from './AutonomousSystemMap';
import BackboneMap from './BackboneMap';
import RoutePropagationAnimation from './RoutePropagationAnimation';
import FailoverVisualizer from './FailoverVisualizer';

/**
 * RoutingProtocolsDashboard — Main interactive dashboard for Routing Protocols.
 * Organizes all routing visualizations by category.
 */
export default function RoutingProtocolsDashboard() {
  const [activeTab, setActiveTab] = useState('table');

  const tabs = [
    { id: 'table', label: 'Routing Table', icon: '🗺️', component: TableTab },
    { id: 'rip', label: 'RIP', icon: '📏', component: RIPTab },
    { id: 'ospf', label: 'OSPF', icon: '🔄', component: OSPFTab },
    { id: 'bgp', label: 'BGP', icon: '🌍', component: BGPTab },
    { id: 'dijkstra', label: 'Dijkstra', icon: '📐', component: DijkstraTab },
    { id: 'as', label: 'AS Map', icon: '🏛️', component: ASTab },
    { id: 'backbone', label: 'Backbone', icon: '🌐', component: BackboneTab },
    { id: 'failover', label: 'Failover', icon: '🛡️', component: FailoverTab },
  ];

  const ActiveComponent = tabs.find((t) => t.id === activeTab)?.component || TableTab;

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <span className="text-2xl">🗺️</span>
          Routing Protocols
        </h1>
        <p className="text-sm text-gray-500 max-w-2xl">
          Explore how routers choose paths across the internet — from static routes and RIP to
          OSPF's SPF algorithm, BGP's inter-domain routing, internet backbone topology, and
          network convergence after failures.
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

      {/* Propagation animation included separately */}
      {activeTab !== 'failover' && (
        <div className="mt-8">
          <RoutePropagationAnimation />
        </div>
      )}

      {/* Educational footer */}
      <div className="mt-10 p-4 rounded-xl bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
          <span className="text-lg">💡</span> Why This Matters
        </h3>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed max-w-3xl">
          Routing protocols are the nervous system of the Internet. Every time you visit a website,
          send an email, or stream a video, routing protocols like OSPF and BGP are making
          decisions about which path your data takes. Understanding routing is essential for
          network engineering, cloud architecture, ISP operations, and cybersecurity.
        </p>
      </div>
    </div>
  );
}

/* ─── Tab Content Components ─── */

function TableTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🗺️ Routing Table & Longest Prefix Match</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          A routing table stores the paths routers use to forward packets. Each entry has a
          destination network, next hop, interface, and metric. When a packet arrives, the router
          performs the longest prefix match — selecting the most specific route.
        </p>
      </div>
      <RoutingTableVisualizer />
    </div>
  );
}

function RIPTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">📏 RIP — Routing Information Protocol</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          RIP is a distance-vector routing protocol that uses hop count as its metric (max 15 hops).
          Routers send their full routing table to neighbors every 30 seconds. Simple but slow — it
          can take minutes to converge after a change.
        </p>
      </div>
      <RIPSimulation />
    </div>
  );
}

function OSPFTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🔄 OSPF — Open Shortest Path First</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          OSPF is a link-state routing protocol that uses the SPF (Dijkstra) algorithm. Each router
          maintains a complete Link State Database and independently calculates shortest paths.
          OSPF supports areas for scalability and converges in seconds.
        </p>
      </div>
      <OSPFSimulation />
    </div>
  );
}

function BGPTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🌍 BGP — Border Gateway Protocol</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          BGP is the routing protocol that powers the internet. It connects Autonomous Systems (AS)
          and uses path-vector routing with complex policy-based path selection. BGP selects the
          single best path for each prefix using a 9-step decision process.
        </p>
      </div>
      <BGPSimulation />
    </div>
  );
}

function DijkstraTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">📐 Dijkstra's Shortest Path Algorithm</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Dijkstra's algorithm finds the shortest path between a source node and all other nodes
          in a weighted graph. OSPF uses this algorithm (called SPF) to calculate the best path
          to each destination. Watch it execute step by step below.
        </p>
      </div>
      <DijkstraVisualizer />
    </div>
  );
}

function ASTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🏛️ Autonomous System Peering</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          The internet is divided into Autonomous Systems (ASes) — each owned by an ISP, content
          provider, or large organization. ASes peer with each other to exchange routes. Tier 1
          ISPs form the backbone, Tier 2 provides regional transit, and Tier 3 connects end users.
        </p>
      </div>
      <AutonomousSystemMap />
    </div>
  );
}

function BackboneTab() {
  return (
    <div>
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60 mb-6">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🌐 Internet Backbone</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          The internet backbone consists of Tier 1 ISPs interconnected at Internet Exchange Points
          (IXPs) and via undersea cables. Content providers like Cloudflare connect directly to IXPs
          to reduce latency. Explore the global infrastructure that carries internet traffic.
        </p>
      </div>
      <BackboneMap />
    </div>
  );
}

function FailoverTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🛡️ Convergence, Failover & Routing Failures</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          When a link fails, the network must converge — all routers must agree on the new topology.
          OSPF converges in seconds, BGP in tens of seconds, but RIP can take minutes. ECMP provides
          load balancing across multiple equal-cost paths. Routing loops and black holes are critical
          failures that must be prevented.
        </p>
      </div>
      <FailoverVisualizer />
      <RoutePropagationAnimation />
    </div>
  );
}
