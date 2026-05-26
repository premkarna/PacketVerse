import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSwitchLabState } from '../../services/labApi';

/**
 * SwitchLab — Interactive switching simulation with MAC learning,
 * VLAN segmentation, broadcast domains, and STP concepts.
 */
export default function SwitchLab({ onAddEvent }) {
  const [switchState, setSwitchState] = useState(null);
  const [activeVlan, setActiveVlan] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedSwitch, setSelectedSwitch] = useState(null);
  const [showMacLearning, setShowMacLearning] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await getSwitchLabState();
        setSwitchState(data);
        if (data.switches?.length > 0) setSelectedSwitch(data.switches[0].id);
      } catch (e) {
        console.error('Failed to load switch lab:', e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!switchState) {
    return (
      <div className="p-6 rounded-xl bg-[#0a0a1a] border border-red-500/30">
        <p className="text-sm text-red-400 font-mono">Failed to load switch lab data.</p>
      </div>
    );
  }

  const { switches, vlans, mac_tables, broadcast_domains, captured_frames } = switchState;

  const filteredMacTables = activeVlan === 'all'
    ? mac_tables
    : Object.fromEntries(
        Object.entries(mac_tables).map(([swId, entries]) => [
          swId,
          entries.filter((e) => e.vlan_id === parseInt(activeVlan)),
        ])
      );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h2 className="text-sm font-semibold text-gray-200 mb-2">🔗 Switch Lab: MAC Learning & VLANs</h2>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          Switches learn MAC addresses by examining the source MAC of incoming frames. When a frame
          arrives on a port, the switch records the MAC-to-port mapping in its MAC table. If the
          destination is unknown, the frame is flooded to all ports (except the incoming port).
          VLANs segment broadcast domains — frames in VLAN 10 only reach ports in VLAN 10.
        </p>
      </div>

      {/* VLAN Filter */}
      <div className="flex items-center gap-2 p-3 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <span className="text-[10px] text-gray-600 font-mono">VLAN Filter:</span>
        <button onClick={() => setActiveVlan('all')}
          className={`px-3 py-1.5 rounded-lg text-[10px] font-mono transition-all ${
            activeVlan === 'all' ? 'bg-indigo-600/20 text-indigo-300' : 'text-gray-600 hover:text-gray-400'
          }`}>All VLANs</button>
        {vlans?.map((vlan) => (
          <button key={vlan.vlan_id} onClick={() => setActiveVlan(String(vlan.vlan_id))}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-mono transition-all ${
              activeVlan === String(vlan.vlan_id) ? 'bg-indigo-600/20 text-indigo-300' : 'text-gray-600 hover:text-gray-400'
            }`}
            style={{ borderLeftColor: vlan.color, borderLeftWidth: 2 }}>
            VLAN {vlan.vlan_id}: {vlan.name}
          </button>
        ))}
      </div>

      {/* Switch Visualizations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {switches?.map((sw) => (
          <motion.div key={sw.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            onClick={() => setSelectedSwitch(sw.id)}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              selectedSwitch === sw.id
                ? 'bg-indigo-500/10 border-indigo-500/40'
                : 'bg-[#0a0a1a] border-[#1a1a4e]/60 hover:border-[#1a1a4e]'
            }`}>
            <h3 className="text-xs font-semibold text-gray-300 mb-2">{sw.name}</h3>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {sw.interfaces?.map((iface) => {
                const macEntry = (filteredMacTables[sw.id] || []).find(
                  (e) => e.interface === iface.name
                );
                const hasMac = !!macEntry;
                const vlanEntry = vlans?.find((v) => v.vlan_id === (macEntry?.vlan_id || 1));
                return (
                  <div key={iface.id || iface.name}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-[9px] font-mono transition-all ${
                      hasMac ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                      'bg-gray-900/50 text-gray-600 border border-[#1a1a4e]/40'
                    }`}
                    title={`${iface.name}: ${hasMac ? macEntry.mac_address : 'No MAC learned'}`}>
                    {iface.name?.split('/').pop()}
                  </div>
                );
              })}
            </div>
            {/* MAC Table Summary */}
            <div className="p-2 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <p className="text-[9px] text-gray-600 font-mono">
                Learned: {(filteredMacTables[sw.id] || []).length} MACs
              </p>
              {(filteredMacTables[sw.id] || []).slice(0, 3).map((entry, i) => (
                <p key={i} className="text-[8px] text-gray-500 font-mono truncate"
                  style={{ color: vlans?.find((v) => v.vlan_id === entry.vlan_id)?.color }}>
                  {entry.mac_address} → {entry.interface} (VLAN {entry.vlan_id})
                </p>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* MAC Table Detail */}
      {selectedSwitch && (
        <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
          <h3 className="text-xs font-semibold text-gray-300 mb-3 flex items-center gap-2">
            📋 MAC Address Table
            <span className="text-[9px] text-gray-600 font-mono">
              — {switches?.find((s) => s.id === selectedSwitch)?.name}
            </span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-[10px] font-mono">
              <thead>
                <tr className="text-gray-600 border-b border-[#1a1a4e]/40">
                  <th className="text-left py-2 pr-4">MAC Address</th>
                  <th className="text-left py-2 pr-4">Interface</th>
                  <th className="text-left py-2 pr-4">VLAN</th>
                  <th className="text-left py-2">Age</th>
                </tr>
              </thead>
              <tbody>
                {(filteredMacTables[selectedSwitch] || []).length === 0 ? (
                  <tr><td colSpan={4} className="py-4 text-center text-gray-700">No MAC entries</td></tr>
                ) : (
                  (filteredMacTables[selectedSwitch] || []).map((entry, i) => (
                    <tr key={i} className="border-b border-[#1a1a4e]/20 hover:bg-gray-900/30">
                      <td className="py-2 pr-4 text-gray-300">{entry.mac_address}</td>
                      <td className="py-2 pr-4 text-gray-400">{entry.interface}</td>
                      <td className="py-2 pr-4">
                        <span className="px-2 py-0.5 rounded text-[8px]"
                          style={{
                            backgroundColor: (vlans?.find((v) => v.vlan_id === entry.vlan_id)?.color || '#6366f1') + '20',
                            color: vlans?.find((v) => v.vlan_id === entry.vlan_id)?.color || '#6366f1',
                          }}>
                          VLAN {entry.vlan_id}
                        </span>
                      </td>
                      <td className="py-2 text-gray-500">{entry.age_seconds}s</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Broadcast Domains */}
      <div className="p-4 rounded-xl bg-[#0a0a1a] border border-[#1a1a4e]/60">
        <h3 className="text-xs font-semibold text-gray-300 mb-3">📡 Broadcast Domains</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {broadcast_domains?.map((domain, i) => (
            <div key={i} className="p-3 rounded-lg bg-[#060612] border border-[#1a1a4e]/40">
              <p className="text-[10px] text-gray-400 font-mono mb-2">Domain {i + 1}</p>
              <div className="flex flex-wrap gap-1">
                {domain.map((port, j) => (
                  <span key={j} className="px-2 py-0.5 rounded text-[8px] bg-indigo-500/10 text-indigo-400 font-mono">
                    {port}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
          <p className="text-[10px] text-amber-400 font-mono">
            💡 Each VLAN creates a separate broadcast domain. ARP requests and DHCP discovers
            only reach devices within the same VLAN. Inter-VLAN communication requires a router.
          </p>
        </div>
      </div>

      {/* MAC Learning Animation */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent border border-[#1a1a4e]/60">
        <h3 className="text-xs font-semibold text-gray-300 mb-2">
          💡 How MAC Learning Works
        </h3>
        <p className="text-[10px] font-mono text-gray-500 leading-relaxed">
          When a frame arrives on a switch port, the switch examines the source MAC address and
          records it in its MAC address table along with the port number. Future frames destined
          for that MAC are forwarded only to that specific port instead of being flooded to all ports.
          MAC entries age out after a configurable period (default 300 seconds) to allow for topology
          changes. Static MAC entries can be configured manually for security or QoS purposes.
        </p>
      </div>
    </div>
  );
}
