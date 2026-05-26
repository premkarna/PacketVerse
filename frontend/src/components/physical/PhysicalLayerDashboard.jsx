import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SignalVisualizer from './SignalVisualizer';
import WaveAnimation from './WaveAnimation';
import BandwidthSimulator from './BandwidthSimulator';
import LatencyVisualizer from './LatencyVisualizer';
import TransmissionMediaViewer from './TransmissionMediaViewer';
import SignalComparison from './SignalComparison';
import CircuitVsPacketSwitching from './CircuitVsPacketSwitching';
import ImpairmentSimulator from './ImpairmentSimulator';

/**
 * PhysicalLayerDashboard — Main interactive dashboard for the Physical Layer.
 * Organizes all interactive visualizations and simulations by category.
 */
export default function PhysicalLayerDashboard() {
  const [activeTab, setActiveTab] = useState('signals');

  const tabs = [
    { id: 'signals', label: 'Signals & Waves', icon: '📶', component: SignalTab },
    { id: 'performance', label: 'Performance', icon: '📊', component: PerformanceTab },
    { id: 'media', label: 'Transmission Media', icon: '🔌', component: MediaTab },
    { id: 'switching', label: 'Switching', icon: '🔄', component: SwitchingTab },
  ];

  const ActiveComponent = tabs.find((t) => t.id === activeTab)?.component || SignalTab;

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <span className="text-2xl">⚡</span>
          Physical Layer
        </h1>
        <p className="text-sm text-gray-500 max-w-2xl">
          Explore how data physically travels across networks — from electrical signals and
          light pulses to radio waves. Use interactive simulations to visualize bandwidth,
          latency, impairments, and transmission media.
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
          The Physical Layer is the foundation of all networking. Every byte of data you send
          or receive — every web page, email, video call, or file transfer — must eventually be
          converted into physical signals. Understanding how signals work, what degrades them,
          and how different media compare helps you design better networks, diagnose issues
          faster, and appreciate the incredible engineering that makes the internet possible.
        </p>
      </div>
    </div>
  );
}

/* ─── Tab Content Components ─── */

function SignalTab() {
  return (
    <div className="space-y-6">
      {/* Intro */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">Signals & Waves</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Signals are how data physically travels. Analog signals vary continuously (like sound waves),
          while digital signals use discrete values (0 and 1). Adjust the parameters below to see
          how frequency, amplitude, and noise affect signal transmission.
        </p>
      </div>

      <SignalVisualizer />
      <WaveAnimation />
      <SignalComparison />
      <ImpairmentSimulator />
    </div>
  );
}

function PerformanceTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">Performance Metrics</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Bandwidth, latency, jitter, and throughput determine how fast your network feels.
          Use the simulators below to understand how each factor impacts real-world performance.
        </p>
      </div>

      <BandwidthSimulator />
      <LatencyVisualizer />
    </div>
  );
}

function MediaTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">Transmission Media</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Data travels through guided media (cables) or unguided media (wireless). Each type
          has different speed, distance, latency, and cost characteristics.
        </p>
      </div>

      <TransmissionMediaViewer />
    </div>
  );
}

function SwitchingTab() {
  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">Switching Techniques</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Circuit switching reserves a dedicated path for communication (like old telephone networks),
          while packet switching divides data into packets that find their own way through the network
          (the internet's approach).
        </p>
      </div>

      <CircuitVsPacketSwitching />
    </div>
  );
}
