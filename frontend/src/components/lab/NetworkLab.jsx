import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TopologyBuilder from './TopologyBuilder';
import DeviceConfigPanel from './DeviceConfigPanel';
import PacketFlowEngine from './PacketFlowEngine';
import SwitchLab from './SwitchLab';
import RoutingLab from './RoutingLab';
import PacketInspector from './PacketInspector';
import SimulationControls from './SimulationControls';
import GuidedLabs from './GuidedLabs';
import { getLabOverview, getDeviceTemplates } from '../../services/labApi';

/**
 * NetworkLab — Interactive Network Lab hub.
 * Cisco Packet Tracer style network simulation with topology builder,
 * device configuration, packet flow, switching, routing, and guided labs.
 */
export default function NetworkLab() {
  const [activeTab, setActiveTab] = useState('builder');
  const [overview, setOverview] = useState(null);
  const [deviceTemplates, setDeviceTemplates] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [overviewData, deviceData] = await Promise.all([
          getLabOverview(),
          getDeviceTemplates(),
        ]);
        setOverview(overviewData);
        setDeviceTemplates(deviceData.devices || []);
      } catch (e) {
        console.error('Failed to load lab data:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const tabs = [
    { id: 'builder', label: 'Topology Builder', icon: '🔧', desc: 'Build and connect devices' },
    { id: 'packets', label: 'Packet Flow', icon: '📦', desc: 'Simulate packet movement' },
    { id: 'switch', label: 'Switch Lab', icon: '🔗', desc: 'MAC learning & VLANs' },
    { id: 'routing', label: 'Routing Lab', icon: '🗺️', desc: 'Static & dynamic routing' },
    { id: 'inspector', label: 'Packet Inspector', icon: '🔍', desc: 'Inspect packet headers' },
    { id: 'guided', label: 'Guided Labs', icon: '🎓', desc: 'Step-by-step labs' },
  ];

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500 font-mono">Loading Network Lab...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <span className="text-2xl">🔬</span>
              Interactive Network Lab
            </h1>
            <p className="text-sm text-gray-500 max-w-3xl">
              {overview?.description || 'Build virtual networks, simulate packet transmission, observe routing and switching.'}
            </p>
          </div>
          {overview && (
            <div className="hidden sm:flex items-center gap-4 text-xs text-gray-500 font-mono">
              <span>{overview.device_count} device types</span>
              <span className="w-1 h-1 rounded-full bg-gray-600" />
              <span>{overview.lab_count} guided labs</span>
            </div>
          )}
        </div>
      </div>

      {/* Simulation Controls Bar */}
      <SimulationControls
        isRunning={simulationRunning}
        onToggle={() => setSimulationRunning(!simulationRunning)}
        events={events}
        onClearEvents={() => setEvents([])}
      />

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/40 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[10px] sm:text-xs font-mono transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-indigo-600/20 text-indigo-300 shadow-sm'
                : 'text-gray-600 hover:text-gray-400 hover:bg-gray-800/20'
            }`}>
            <span>{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
            <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        <motion.div key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="space-y-6">
          {activeTab === 'builder' && (
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
              <div className="xl:col-span-3">
                <TopologyBuilder deviceTemplates={deviceTemplates}
                  selectedDevice={selectedDevice}
                  onSelectDevice={setSelectedDevice}
                  onAddEvent={(e) => setEvents((prev) => [...prev, e])} />
              </div>
              <div className="xl:col-span-1">
                <DeviceConfigPanel device={selectedDevice}
                  onUpdate={() => {}} />
              </div>
            </div>
          )}
          {activeTab === 'packets' && <PacketFlowEngine onAddEvent={(e) => setEvents((prev) => [...prev, e])} />}
          {activeTab === 'switch' && <SwitchLab onAddEvent={(e) => setEvents((prev) => [...prev, e])} />}
          {activeTab === 'routing' && <RoutingLab onAddEvent={(e) => setEvents((prev) => [...prev, e])} />}
          {activeTab === 'inspector' && <PacketInspector />}
          {activeTab === 'guided' && <GuidedLabs />}
        </motion.div>
      </AnimatePresence>

      {/* Educational Footer */}
      <div className="mt-10 p-4 rounded-xl bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
        <h3 className="text-sm font-semibold text-gray-300 mb-2 flex items-center gap-2">
          <span className="text-lg">💡</span> How the Network Lab Works
        </h3>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed max-w-3xl">
          Build networks by dragging devices from the palette onto the canvas, then connect them
          with links. Configure IP addresses, subnet masks, and routing tables. Send packets to
          observe how data moves through the network — watch ARP resolution, routing decisions,
          and switching in real-time. Use Guided Labs for step-by-step tutorials.
        </p>
      </div>
    </div>
  );
}
